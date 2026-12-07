"""Internal user administration endpoints (service-to-service)."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.user import UserDeletedOut
from app.services.circle.users import mark_user_deleted

router = APIRouter(prefix="/internal/v1/users", tags=["internal"])


@router.post("/{user_id}/delete", response_model=UserDeletedOut)
def delete_user(user_id: int, db: Session = Depends(get_db)) -> UserDeletedOut:
    """Mark a user deleted and anonymise their name in every circle roster."""
    user = mark_user_deleted(db, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user
