from app.models.circle import Circle, CircleStatus
from app.schemas.circle import CircleOut, CircleRunResult
from fastapi import HTTPException
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
import httpx
from app.config import settings
from app.services.notifications.client import notify_users

_NOTIFY_USERNAME = lambda user_id: f"user_{user_id}"  # fallback

def gen_idempotency_key(id, turn):
    return f"circle:{id}:turn:{turn}"

def _get_username(user_id: int, id_to_username: dict[int, str] | None = None) -> str:
    if id_to_username:
        return id_to_username.get(user_id, _NOTIFY_USERNAME(user_id))
    return _NOTIFY_USERNAME(user_id)


def _payer_payload(user_id: int, circle_id: int, amount_major: int,
                   turn: int, collector_id: int,
                   id_to_username: dict[int, str] | None = None) -> dict:
    return {
        "user_id": str(user_id),
        "targetUsername": _get_username(user_id, id_to_username),
        "type": "CIRCLE_PAYMENT",
        "message": f"You paid ${amount_major} to circle {circle_id} "
                   f"(turn {turn}) to collector {collector_id}.",
    }


def _collector_payload(user_id: int, circle_id: int, amount_major: int,
                       turn: int, payer_count: int,
                       id_to_username: dict[int, str] | None = None) -> dict:
    return {
        "user_id": str(user_id),
        "targetUsername": _get_username(user_id, id_to_username),
        "type": "CIRCLE_COLLECTION",
        "message": f"You collected ${amount_major} from circle {circle_id} "
                   f"(turn {turn}) from {payer_count} payers.",
    }


def _pause_payload(user_id: int, circle_id: int, reason: str,
                   id_to_username: dict[int, str] | None = None) -> dict:
    return {
        "user_id": str(user_id),
        "targetUsername": _get_username(user_id, id_to_username),
        "type": "CIRCLE_PAUSED",
        "message": f"Circle {circle_id} is paused: {reason}.",
    }


def create_circle(db: Session, circle_id: int, data: list[dict], amount_minor: Decimal,
                  cycle_time_days: int, idempotency_key=None, started_at=None) -> CircleOut:

    # Parse data: [{"3": "bob"}, {"4": "joe"}] -> member_ids + member_usernames
    member_ids: list[int] = []
    member_usernames: list[str] = []
    for entry in data:
        user_id_str, username = next(iter(entry.items()))
        member_ids.append(int(user_id_str))
        member_usernames.append(username)

    id_to_username = dict(zip(member_ids, member_usernames))
    start = started_at.astimezone(timezone.utc).replace(tzinfo=None) if started_at else datetime.utcnow()

    def existing_result(existing):
        if (
            started_at is not None
            and idempotency_key in {
                f"circle:{circle_id}:start",
                f"circle:{circle_id}:start:{round(started_at.timestamp() * 1000)}",
            }
            and existing.created_at == start
            and existing.member_ids == member_ids
            and existing.amount_minor == amount_minor
            and existing.cycle_time_days == cycle_time_days
        ):
            return CircleOut.model_validate(existing)
        raise HTTPException(409, "Circle has already been scheduled")

    existing = db.get(Circle, circle_id)
    if existing is not None:
        return existing_result(existing)

    circle = Circle(
        id=circle_id,
        member_ids=member_ids,
        member_usernames=member_usernames,
        amount_minor=amount_minor,
        cycle_time_days=cycle_time_days,
        current_turn=0,
        status=CircleStatus.ACTIVE,
        created_at=start,
        last_turn_at=start,
    )
    db.add(circle)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        existing = db.get(Circle, circle_id)
        if existing is None:
            raise
        return existing_result(existing)
    db.refresh(circle)

    # Run turn 0 immediately (day 0 per spec)
    try:
        run_turn(db, circle, id_to_username=id_to_username)
    except HTTPException:
        if not started_at or circle.status != CircleStatus.PAUSED:
            raise

    db.commit()
    db.refresh(circle)
    return CircleOut.model_validate(circle)


def run_turn(db: Session, circle: Circle, id_to_username: dict[int, str] | None = None) -> CircleRunResult:
    """Process the current turn: every member except the collector pays `amount` to the collector."""
    if circle.status != CircleStatus.ACTIVE:
        raise HTTPException(409, f"Circle is {circle.status}")

    members = list(circle.member_ids)
    if not members:
        raise HTTPException(409, "Circle has no members")

    collector_id = members[circle.current_turn]
    payers = [m for m in members if m != collector_id]
    # amount_major = circle.amount_minor
    # amount_minor = amount_major * 100
    now = datetime.utcnow()

    try:
        # Send one transfer request to pool_svc with every payer in the list
        _transfer_to_pool_svc(
            from_user_id=payers,
            to_user_id=collector_id,
            amount_minor=circle.amount_minor,
            idempotency_key=gen_idempotency_key(id=circle.id, turn=circle.current_turn)
            
        )
        # idempotency_key=f"circle:{circle.id}:turn:{circle.current_turn}"
    except HTTPException as exc:
        if exc.status_code < 500:
            # pool_svc returned a client error (insufficient balance, frozen wallet, ...)
            # Pause the circle and include pool_svc's message in the pause reason.
            _pause_circle(db, circle, f"pool_svc transfer failed (turn {circle.current_turn}): {exc.detail}",
                          id_to_username=id_to_username)
            db.commit()
        raise
    except Exception as exc:
        _pause_circle(db, circle, f"unexpected error: {exc}", id_to_username=id_to_username)
        db.commit()
        raise HTTPException(500, f"Circle turn failed: {exc}")

    # Success: notify payers and collector
    payloads = [_payer_payload(p, circle.id, circle.amount_minor,
                               circle.current_turn, collector_id, id_to_username=id_to_username) for p in payers]
    payloads.append(_collector_payload(collector_id, circle.id, circle.amount_minor,
                                       circle.current_turn, len(payers), id_to_username=id_to_username))
    notify_users(payloads)

    circle.last_turn_at = now
    circle.current_turn += 1
    if circle.current_turn >= len(members):
        circle.status = CircleStatus.COMPLETED
        circle.completed_at = now

    db.flush()

    return CircleRunResult(
        circle_id=circle.id,
        turn=circle.current_turn - 1,
        collector_id=collector_id,
        payers=payers,
        amount=circle.amount_minor,
        completed=(circle.status == CircleStatus.COMPLETED),
    )


def _pause_circle(db: Session, circle: Circle, reason: str,
                  id_to_username: dict[int, str] | None = None) -> None:
    """Pause a circle and notify all members."""
    now = datetime.utcnow()
    circle.status = CircleStatus.PAUSED
    circle.pause_reason = reason
    circle.paused_at = now
    db.flush()

    payloads = [_pause_payload(mid, circle.id, reason, id_to_username=id_to_username)
                for mid in circle.member_ids]
    notify_users(payloads)


def resume_circle(db: Session, circle_id: int) -> Circle | None:
    """Resume a paused circle: set status to active, clear pause info,
    set last_turn_at/resumed_at to now, then run the due turn immediately."""
    circle = db.get(Circle, circle_id)
    if circle is None :
        return None
    if circle.current_turn == len(circle.member_ids):
        raise HTTPException(409, "Circle is already completed")
    now = datetime.utcnow()
    circle.status = CircleStatus.ACTIVE
    circle.pause_reason = None
    circle.paused_at = None
    circle.resumed_at = now

    id_to_username = dict(zip(circle.member_ids, circle.member_usernames or []))

    db.flush()

    # Run the due turn immediately
    run_turn(db, circle, id_to_username=id_to_username)
    db.commit()
    db.refresh(circle)
    return circle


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
        with httpx.Client(timeout=10.0) as client:
            resp = client.post(url, json=payload)
            if resp.status_code == 409 and resp.json().get("detail") == "Duplicate idempotency key: this request was already processed":
                return
            if resp.status_code >= 400:
                raise HTTPException(resp.status_code, f"pool_svc transfer failed: {resp.text}")
    except httpx.RequestError as exc:
        raise HTTPException(503, f"pool_svc unreachable: {exc}")


def run_due_circles(db: Session):
    """Run all active circles whose next turn is due."""
    now = datetime.utcnow()
    circles = db.query(Circle).filter(
        Circle.status == CircleStatus.ACTIVE,
    ).all()

    results = []
    for circle in circles:
        # Day calc based on last_turn_at if set, otherwise created_at
        base = circle.last_turn_at or circle.created_at
        is_test = settings.IS_TEST.lower() == "true"
        if is_test:
            due_at = base + timedelta(seconds=circle.cycle_time_days)
        else:
            due_at = base + timedelta(days=circle.cycle_time_days)
        if now >= due_at:
            id_to_username = dict(zip(circle.member_ids, circle.member_usernames or []))
            try:
                result = run_turn(db, circle, id_to_username=id_to_username)
                results.append(result)
            except HTTPException as exc:
                if exc.status_code < 500:
                    # Circle was paused inside run_turn (already committed).
                    # Continue with the next circle instead of stopping the loop.
                    continue
                raise

    if results:
        db.commit()

    return results


def get_circle(db: Session, circle_id: int) -> Circle | None:
    return db.get(Circle, circle_id)


def list_circles(db: Session):
    return db.query(Circle).order_by(Circle.created_at.desc()).all()
