"""Internal user administration endpoints (service-to-service)."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.circle.users import mark_user_deleted

router = APIRouter(prefix="/internal/v1/users", tags=["internal"])


@router.post("/{user_id}/delete", status_code=204)
def delete_user(user_id: int, db: Session = Depends(get_db)) -> None:
    mark_user_deleted(db, user_id)
