from datetime import datetime, timedelta, timezone
from urllib.parse import quote

import httpx
from fastapi import APIRouter, Depends, Header, status, HTTPException
from sqlalchemy.orm import Session
from app.config import settings
from app.db.database import get_db
from app.services.circle.operations import create_circle, run_turn, run_due_circles, get_circle, list_circles, resume_circle
from app.schemas.circle import CircleCreateRequest, CircleOut, CircleRunResult, CircleStartData, RunDueResult

router = APIRouter(prefix="/internal/v1/circles", tags=["internal"])


@router.post("", response_model=CircleOut, status_code=status.HTTP_201_CREATED)
def create(
    body: CircleCreateRequest,
    db: Session = Depends(get_db),
    member_ids_header: str | None = Header(None, alias="X-Circle-Member-Ids"),
) -> CircleOut:
    data = body.data
    started_at = body.started_at
    if isinstance(data, CircleStartData):
        prefix = f"circle:{body.circle_id}:start:"
        key = body.idempotency_key or ""
        timestamp = key.removeprefix(prefix)
        if not key.startswith(prefix) or not timestamp.isascii() or not timestamp.isdecimal():
            raise HTTPException(422, "The start key must include the circle ID and click timestamp")
        try:
            started_at = datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(milliseconds=int(timestamp))
        except (ValueError, OverflowError):
            raise HTTPException(422, "Invalid start timestamp") from None
        if member_ids_header is None:
            member_ids = resolve_member_ids(data.members)
        else:
            try:
                member_ids = [int(value) for value in member_ids_header.split(",")]
            except ValueError:
                raise HTTPException(422, "Invalid member IDs") from None
        if len(member_ids) != len(data.members) or len(set(member_ids)) != len(member_ids) or any(i < 1 for i in member_ids):
            raise HTTPException(422, "Member IDs must match the ordered roster")
        data = [{member_id: name} for member_id, name in zip(member_ids, data.members)]

    return create_circle(
        db,
        circle_id=body.circle_id,
        data=data,
        amount_minor=body.amount,
        cycle_time_days=body.cycle_time,
        idempotency_key=body.idempotency_key,
        started_at=started_at,
    )


def resolve_member_ids(names: list[str]) -> list[int]:
    member_ids = []
    try:
        with httpx.Client(base_url=settings.AUTH_BASE_URL, timeout=5.0) as client:
            for name in names:
                response = client.get(f"/auth/users/{quote(name, safe='')}")
                if response.status_code == 404:
                    raise HTTPException(422, f"Unknown member: {name}")
                response.raise_for_status()
                member_ids.append(int(response.json()["id"]))
    except (httpx.HTTPError, KeyError, TypeError, ValueError):
        raise HTTPException(502, "Could not resolve the member roster") from None
    return member_ids


@router.get("", response_model=list[CircleOut])
def list_all(db: Session = Depends(get_db)) -> list[CircleOut]:
    return list_circles(db)


@router.get("/{circle_id}", response_model=CircleOut)
def get_one(circle_id: int, db: Session = Depends(get_db)) -> CircleOut:
    circle = get_circle(db, circle_id)
    if circle is None:
        raise HTTPException(404, "Circle not found")
    return circle


@router.post("/{circle_id}/run", response_model=CircleRunResult)
def run_one(circle_id: int, db: Session = Depends(get_db)) -> CircleRunResult:
    circle = get_circle(db, circle_id)
    if circle is None:
        raise HTTPException(404, "Circle not found")
    id_to_username = dict(zip(circle.member_ids, circle.member_usernames or []))
    result = run_turn(db, circle, id_to_username=id_to_username)
    db.commit()
    return result


@router.post("/{circle_id}/resume", response_model=CircleOut)
def resume_one(circle_id: int, db: Session = Depends(get_db)) -> CircleOut:
    circle = resume_circle(db, circle_id)
    if circle is None:
        raise HTTPException(404, "Circle not found")
    return CircleOut.model_validate(circle)


@router.post("/run-due", response_model=RunDueResult)
def run_due(db: Session = Depends(get_db)) -> RunDueResult:
    results = run_due_circles(db)
    return RunDueResult(
        processed=len(results),
        circles=results,
    )
