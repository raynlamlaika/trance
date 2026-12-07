"""User-facing, JWT-protected circle endpoints.

These are what the frontend uses to render the "running circles" section. Open
circles that have not been handed off yet are served by TrustCircl; this router
only exposes circles the scheduler already knows about.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.circle import MyCircleOut
from app.security import get_current_user
from app.services.circle.serializers import to_my_circle_out
from app.services.circle.users import get_user_circle, list_user_circles

router = APIRouter(prefix="/api/v1/circles", tags=["circles"])


@router.get("/me", response_model=list[MyCircleOut])
def my_circles(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
) -> list[MyCircleOut]:
    return [to_my_circle_out(circle) for circle in list_user_circles(db, user["user_id"])]


@router.get("/{circle_id}", response_model=MyCircleOut)
def my_circle(
    circle_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
) -> MyCircleOut:
    circle = get_user_circle(db, circle_id, user["user_id"])
    if circle is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Circle not found")
    return to_my_circle_out(circle)
