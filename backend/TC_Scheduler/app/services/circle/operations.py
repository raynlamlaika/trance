from datetime import datetime, timedelta
from decimal import Decimal
import logging

import httpx
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.models.circle import Circle, CircleStatus
from app.models.user import User, UserStatus
from app.schemas.circle import CircleOut, CircleRunResult
from app.services.circle.payloads import (
    _collector_payload,
    _payer_payload,
    _pause_payload,
    _resume_payload,
)
from app.services.circle.serializers import to_circle_out
from app.services.circle.users import _index_circle_members
from app.services.notifications.client import enqueue_notifications, flush_notifications

logger = logging.getLogger(__name__)

DUPLICATE_IDEMPOTENCY_DETAIL = (
    "Duplicate idempotency key: this request was already processed"
)


class CirclePaused(Exception):
    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


def gen_idempotency_key(id, round_number, turn, at_ms):
    return f"circle:{id}:round:{round_number}:turn:{turn}:{at_ms}"


def _created_at_ms(circle: Circle) -> int:
    """Stable millisecond timestamp derived from the circle's creation time."""
    created_at = circle.created_at or circle.last_turn_at or datetime.utcnow()
    delta = created_at - datetime(1970, 1, 1)
    return delta.days * 86_400_000 + delta.seconds * 1000 + delta.microseconds // 1000


def _parse_roster(data: list[dict]) -> tuple[list[int], list[str]]:
    """Validate the ordered roster and return ``(member_ids, member_usernames)``."""
    if not 2 <= len(data) <= 20:
        raise HTTPException(422, "A circle needs between 2 and 20 members")

    member_ids: list[int] = []
    member_usernames: list[str] = []
    for entry in data:
        if not isinstance(entry, dict) or len(entry) != 1:
            raise HTTPException(422, "Each data entry must be a single-key dict: {user_id: username}")

        raw_id, raw_name = next(iter(entry.items()))
        try:
            user_id = int(raw_id)
        except (TypeError, ValueError):
            raise HTTPException(422, f"User id must be numeric: {raw_id!r}") from None

        if user_id < 1:
            raise HTTPException(422, f"User id must be positive: {user_id}")

        if not isinstance(raw_name, str) or not raw_name.strip():
            raise HTTPException(422, f"Username must be a non-empty string for user {user_id}")

        member_ids.append(user_id)
        member_usernames.append(raw_name.strip())

    if len(set(member_ids)) != len(member_ids):
        raise HTTPException(422, "Members must be distinct")
    return member_ids, member_usernames


def _lock_circle_stmt(circle_id: int, skip_locked: bool = False):
    stmt = select(Circle).where(Circle.id == circle_id)
    if skip_locked:
        stmt = stmt.with_for_update(skip_locked=True)
    else:
        stmt = stmt.with_for_update()
    return stmt.execution_options(populate_existing=True)


def _lock_circle(db: Session, circle_id: int, skip_locked: bool = False) -> Circle | None:
    return db.execute(_lock_circle_stmt(circle_id, skip_locked)).scalar_one_or_none()


def _due_at(circle: Circle) -> datetime | None:
    if not circle.created_at:
        return None
    if (circle.current_round or 1) == 1 and circle.current_turn == 0:
        return circle.created_at
    base = circle.last_turn_at or circle.created_at
    return base + timedelta(days=circle.cycle_time_days)


def _is_due(circle: Circle, now: datetime) -> bool:
    due_at = _due_at(circle)
    return bool(due_at and now >= due_at)


def create_circle(db: Session, circle_id: int, name: str, data: list[dict], amount_minor: Decimal,
                  cycle_time_days: int, creator_id: int, creator_name: str, rounds: int) -> CircleOut:

    name = name.strip()
    if not name or len(name) > 255:
        raise HTTPException(422, "Circle name must be between 1 and 255 characters")

    creator_name = creator_name.strip()
    if not creator_name or len(creator_name) > 255:
        raise HTTPException(422, "Creator name must be between 1 and 255 characters")
    if rounds < 1:
        raise HTTPException(422, "Rounds must be at least 1")

    member_ids, member_usernames = _parse_roster(data)

    def confirm_existing(existing: Circle) -> CircleOut:
        # A retry after a lost response must never reset a running rotation.
        # Usernames can change, but the ordered member IDs define the payout order.
        if (existing.creator_id != creator_id or existing.circle_name != name
                or existing.member_ids != member_ids or existing.amount_minor != amount_minor
                or existing.cycle_time_days != cycle_time_days or existing.rounds != rounds):
            raise HTTPException(409, "Circle already has a different schedule")
        return to_circle_out(existing)

    existing = db.get(Circle, circle_id)
    if existing is not None:
        return confirm_existing(existing)

    start = datetime.utcnow()
    circle = Circle(
        id=circle_id,
        circle_name=name,
        creator_id=creator_id,
        creator_name=creator_name,
        member_ids=member_ids,
        member_usernames=member_usernames,
        amount_minor=amount_minor,
        cycle_time_days=cycle_time_days,
        rounds=rounds,
        current_turn=0,
        current_round=1,
        status=CircleStatus.ACTIVE,
        created_at=start,
        last_turn_at=start,
    )
    db.add(circle)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        # A concurrent start may have committed since the initial lookup.
        existing = db.get(Circle, circle_id)
        if existing is None:
            raise
        return confirm_existing(existing)
    db.refresh(circle)

    _index_circle_members(db, circle.id, member_ids, member_usernames)

    db.commit()
    db.refresh(circle)
    logger.info(
        "Circle created: circle_id=%s members=%d amount_minor=%s cycle_time_days=%s",
        circle.id, len(member_ids), circle.amount_minor, circle.cycle_time_days,
    )
    return to_circle_out(circle)


def run_turn(db: Session, circle: Circle, id_to_username: dict[int, str] | None = None) -> CircleRunResult:
    """Process the current turn. The caller must hold a row lock on ``circle``."""
    if circle.status != CircleStatus.ACTIVE:
        raise HTTPException(409, f"Circle is {circle.status}")

    members = list(circle.member_ids)
    if not members:
        raise HTTPException(409, "Circle has no members")

    if circle.current_turn >= len(members):
        raise HTTPException(409, "Circle round is already complete")

    rounds = circle.rounds or 1
    round_number = circle.current_round or 1
    turn_number = circle.current_turn
    collector_id = members[turn_number]
    payers = [m for m in members if m != collector_id]
    now = datetime.utcnow()

    logger.info(
        "Running turn: circle_id=%s round=%s turn=%s collector=%s payers=%d amount_minor=%s",
        circle.id, round_number, turn_number, collector_id, len(payers), circle.amount_minor,
    )

    try:
        _transfer_to_pool_svc(
            from_user_id=payers,
            to_user_id=collector_id,
            amount_minor=circle.amount_minor,
            idempotency_key=gen_idempotency_key(
                id=circle.id,
                round_number=round_number,
                turn=turn_number,
                at_ms=_created_at_ms(circle),
            ),
        )
    except HTTPException as exc:
        if exc.status_code < 500:
            detail = str(exc.detail)[:300]
            reason = (
                f"pool_svc transfer failed (round {round_number}, "
                f"turn {turn_number}): {detail}"
            )
            _pause_circle(db, circle, reason, id_to_username=id_to_username)
            raise CirclePaused(reason) from exc

        logger.error(
            "Turn failed (upstream/server error): circle_id=%s round=%s turn=%s status=%s detail=%s",
            circle.id, round_number, turn_number, exc.status_code, exc.detail,
        )
        raise
    except Exception as exc:
        logger.exception(
            "Unexpected error running turn: circle_id=%s round=%s turn=%s",
            circle.id, round_number, turn_number,
        )
        raise HTTPException(500, "Circle turn failed") from exc

    payloads = [
        _payer_payload(
            p, circle.id, circle.amount_minor,
            turn_number, collector_id, rounds, round_number,
            id_to_username=id_to_username,
        )
        for p in payers
    ]
    payloads.append(_collector_payload(
        collector_id, circle.id, circle.amount_minor,
        turn_number, len(payers), rounds, round_number,
        id_to_username=id_to_username,
    ))
    enqueue_notifications(db, payloads)

    circle.last_turn_at = now
    circle.current_turn += 1
    if circle.current_turn >= len(members):
        if round_number >= rounds:
            circle.status = CircleStatus.COMPLETED
            circle.completed_at = now
        else:
            circle.current_round = round_number + 1
            circle.current_turn = 0

    db.flush()

    logger.info(
        "Turn completed: circle_id=%s round=%s turn=%s collector=%s payers=%d completed=%s",
        circle.id, round_number, turn_number, collector_id, len(payers),
        circle.status == CircleStatus.COMPLETED,
    )

    return CircleRunResult(
        circle_id=circle.id,
        round=round_number,
        turn=turn_number,
        collector_id=collector_id,
        payers=payers,
        amount=circle.amount_minor,
        completed=(circle.status == CircleStatus.COMPLETED),
    )


def _pause_circle(db: Session, circle: Circle, reason: str,
                  id_to_username: dict[int, str] | None = None) -> None:
    """Pause a circle and enqueue notifications for all members."""
    now = datetime.utcnow()
    circle.status = CircleStatus.PAUSED
    circle.pause_reason = reason
    circle.paused_at = now
    db.flush()

    logger.warning("Circle paused: circle_id=%s reason=%s", circle.id, reason)

    payloads = [
        _pause_payload(mid, circle.id, reason, id_to_username=id_to_username)
        for mid in circle.member_ids
    ]
    enqueue_notifications(db, payloads)


def resume_user_circle(db: Session, circle_id: int, user_id: int) -> Circle | None:
    """Resume a paused circle for its creator without running a turn."""
    user = db.get(User, user_id)
    if user is None or user.status != UserStatus.ACTIVE:
        return None

    circle = _lock_circle(db, circle_id)
    if circle is None:
        return None
    if circle.creator_id != user_id:
        raise HTTPException(403, "Only the circle creator can resume this circle")
    if circle.status != CircleStatus.PAUSED:
        logger.warning(
            "User resume rejected: circle_id=%s user_id=%s status=%s",
            circle_id, user_id, circle.status,
        )
        raise HTTPException(409, "Circle is not paused")

    circle.status = CircleStatus.ACTIVE
    circle.pause_reason = None
    circle.paused_at = None
    circle.resumed_at = datetime.utcnow()

    id_to_username = dict(zip(circle.member_ids, circle.member_usernames or []))
    enqueue_notifications(
        db,
        [
            _resume_payload(mid, circle.id, id_to_username=id_to_username)
            for mid in circle.member_ids
        ],
    )

    db.commit()
    db.refresh(circle)
    flush_notifications()
    logger.info("Circle resumed by user: circle_id=%s user_id=%s", circle_id, user_id)
    return circle


def _json_detail(resp: httpx.Response) -> str | None:
    try:
        body = resp.json()
    except ValueError:
        return None
    if isinstance(body, dict) and isinstance(body.get("detail"), str):
        return body["detail"]
    return None


def _transfer_to_pool_svc(from_user_id: list[int], to_user_id: int, amount_minor: Decimal,
                          idempotency_key: str):

    url = f"{settings.POOL_SVC_URL.rstrip('/')}/internal/v1/transfer"
    payload = {
        "from_user_id": from_user_id,
        "to_user_id": to_user_id,
        "amount_minor": str(amount_minor),
        "idempotency_key": idempotency_key,
    }
    try:
        logger.debug(
            "Calling pool_svc transfer: from_user_id=%s to_user_id=%s amount_minor=%s idempotency_key=%s",
            from_user_id, to_user_id, amount_minor, idempotency_key,
        )
        with httpx.Client(timeout=10.0) as client:
            resp = client.post(url, json=payload)
            detail = _json_detail(resp)
            if resp.status_code == 409 and detail == DUPLICATE_IDEMPOTENCY_DETAIL:
                return
            if resp.status_code >= 400:
                logger.warning(
                    "pool_svc transfer rejected: status=%s body=%s",
                    resp.status_code, resp.text,
                )
                message = "pool_svc transfer failed"
                if detail:
                    message = f"{message}: {detail[:300]}"
                raise HTTPException(resp.status_code, message)
            if not 200 <= resp.status_code < 300:
                logger.warning(
                    "pool_svc transfer returned unexpected status=%s body=%s",
                    resp.status_code, resp.text,
                )
                raise HTTPException(502, "pool_svc transfer returned an unexpected status")
    except httpx.RequestError as exc:
        logger.error("pool_svc unreachable at %s: %s", url, exc)
        raise HTTPException(503, "pool_svc unreachable") from exc


def run_due_circles(db: Session):
    """Run all active circles whose next turn is due."""
    results = []
    candidate_ids = [
        row[0]
        for row in db.query(Circle.id).filter(
            Circle.status == CircleStatus.ACTIVE,
        ).all()
    ]

    for circle_id in candidate_ids:
        try:
            circle = _lock_circle(db, circle_id, skip_locked=True)
            if circle is None:
                db.rollback()
                continue

            now = datetime.utcnow()
            if circle.status != CircleStatus.ACTIVE or not _is_due(circle, now):
                db.rollback()
                continue

            id_to_username = dict(zip(circle.member_ids, circle.member_usernames or []))
            result = run_turn(db, circle, id_to_username=id_to_username)
            db.commit()
            flush_notifications()
            results.append(result)
        except CirclePaused as exc:
            db.commit()
            flush_notifications()
            logger.info("Skipping paused circle: circle_id=%s detail=%s", circle_id, exc.detail)
        except HTTPException as exc:
            db.rollback()
            logger.error(
                "Skipping circle after HTTP error: circle_id=%s status=%s detail=%s",
                circle_id, exc.status_code, exc.detail,
            )
        except Exception:
            db.rollback()
            logger.exception("Skipping circle after unexpected error: circle_id=%s", circle_id)

    logger.info("run_due_circles: processed=%d", len(results))
    return results
