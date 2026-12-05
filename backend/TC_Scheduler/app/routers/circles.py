from fastapi import APIRouter, Depends, Header, status, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.services.circle.operations import create_circle, run_turn, run_due_circles, get_circle, list_circles, resume_circle
from app.services.circle.serializers import to_circle_out
from app.schemas.circle import CircleCreateRequest, CircleOut, CircleRunResult, CircleStartData, RunDueResult

router = APIRouter(prefix="/internal/v1/circles", tags=["internal"])


@router.post("", response_model=CircleOut, status_code=status.HTTP_201_CREATED)
def create(
    body: CircleCreateRequest,
    db: Session = Depends(get_db),
    member_ids_header: str | None = Header(None, alias="X-Circle-Member-Ids"),
) -> CircleOut:
    data = body.data
    if isinstance(data, CircleStartData):
        member_ids = [int(value) for value in (member_ids_header or "").split(",") if value]
        data = [{member_id: name} for member_id, name in zip(member_ids, data.members)]

    return create_circle(
        db,
        circle_id=body.circle_id,
        name=body.name,
        data=data,
        amount_minor=body.amount,
        cycle_time_days=body.cycle_time,
    )


@router.get("", response_model=list[CircleOut])
def list_all(db: Session = Depends(get_db)) -> list[CircleOut]:
    return [to_circle_out(circle) for circle in list_circles(db)]


@router.get("/{circle_id}", response_model=CircleOut)
def get_one(circle_id: int, db: Session = Depends(get_db)) -> CircleOut:
    circle = get_circle(db, circle_id)
    if circle is None:
        raise HTTPException(404, "Circle not found")
    return to_circle_out(circle)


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
    return to_circle_out(circle)


@router.post("/run-due", response_model=RunDueResult)
def run_due(db: Session = Depends(get_db)) -> RunDueResult:
    results = run_due_circles(db)
    return RunDueResult(
        processed=len(results),
        circles=results,
    )
