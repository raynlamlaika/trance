# from app.db import transaction
from app.models import Circle, CircleStatus
from app.schemas import CircleOut, CircleRunResult
from fastapi import HTTPException
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import httpx
from app.config import settings


def create_circle(db: Session, member_ids: list[int], amount_minor: int,
                  cycle_time_days: int, idempotency_key=None) -> CircleOut:

    circle = Circle(
        member_ids=member_ids,
        amount_minor=amount_minor,
        cycle_time_days=cycle_time_days,
        current_turn=0,
        status=CircleStatus.ACTIVE,
    )
    db.add(circle)
    db.flush()
    db.refresh(circle)

    # Run turn 0 immediately (day 0 per spec)
    run_turn(db, circle)

    db.commit()
    db.refresh(circle)
    return CircleOut.model_validate(circle)


def run_turn(db: Session, circle: Circle) -> CircleRunResult:
    """Process the current turn: every member except the collector pays `amount` to the collector."""
    if circle.status != CircleStatus.ACTIVE:
        raise HTTPException(409, f"Circle is {circle.status}")

    members = list(circle.member_ids)
    if not members:
        raise HTTPException(409, "Circle has no members")

    collector_id = members[circle.current_turn]
    payers = [m for m in members if m != collector_id]
    amount_minor = circle.amount_minor

    # Send transfer requests to pool_svc for each payer
    for payer_id in payers:
        _transfer_to_pool_svc(
            from_user_id=payer_id,
            to_user_id=collector_id,
            amount_minor=amount_minor,
            idempotency_key=f"circle:{circle.id}:turn:{circle.current_turn}:payer:{payer_id}",
        )

    circle.current_turn += 1
    if circle.current_turn >= len(members):
        circle.status = CircleStatus.COMPLETED
        circle.completed_at = datetime.utcnow()

    return CircleRunResult(
        circle_id=circle.id,
        turn=circle.current_turn - 1,
        collector_id=collector_id,
        payers=payers,
        amount=amount_minor,
        completed=(circle.status == CircleStatus.COMPLETED),
    )

def to_Major(amount: int):
    return amount // 100

def _transfer_to_pool_svc(from_user_id: int, to_user_id: int, amount_minor: int,
                          idempotency_key: str):
    

    url = f"{settings.POOL_SVC_URL.rstrip('/')}/internal/v1/transfer"
    payload = {
        "from_user_id": from_user_id,
        "to_user_id": to_user_id,
        "amount_minor": to_Major(amount_minor),
        "idempotency_key": idempotency_key,
    }
    try:
        with httpx.Client(timeout=10.0) as client:
            resp = client.post(url, json=payload)
            if resp.status_code >= 400:
                raise HTTPException(502, f"pool_svc transfer failed: {resp.text}")
    except httpx.RequestError as exc:
        raise HTTPException(503, f"pool_svc unreachable: {exc}")


def run_due_circles(db: Session):
    """Run all active circles whose next turn is due (daily cron entrypoint)."""
    now = datetime.utcnow()
    circles = db.query(Circle).filter(
        Circle.status == CircleStatus.ACTIVE,
    ).all()

    # print("run caalllled")
    results = []
    for circle in circles:
        # Check if this circle's next turn is due
        due_at = circle.created_at + timedelta(days=circle.current_turn * circle.cycle_time_days)
        # due_at = circle.created_at + timedelta(minutes=circle.current_turn * circle.cycle_time_days)
        if now >= due_at:
            result = run_turn(db, circle)
            results.append(result)

    if results:
        db.commit()

    return results


def get_circle(db: Session, circle_id: str) -> Circle | None:
    return db.get(Circle, circle_id)


def list_circles(db: Session):
    return db.query(Circle).order_by(Circle.created_at.desc()).all()
