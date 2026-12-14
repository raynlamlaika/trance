from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.services.circle.operations import create_circle
from app.schemas.circle import CircleCreateRequest, CircleOut

router = APIRouter(prefix="/internal/v1/circles", tags=["internal"])


@router.post("", response_model=CircleOut, status_code=status.HTTP_201_CREATED)
def create(
    body: CircleCreateRequest,
    db: Session = Depends(get_db),
) -> CircleOut:
    return create_circle(
        db,
        circle_id=body.circle_id,
        name=body.name,
        creator_id=body.creator_id,
        creator_name=body.creator_name,
        data=body.data,
        amount_minor=body.amount,
        cycle_time_days=body.cycle_time,
        rounds=body.rounds,
    )
