"""User index and membership queries.

Membership is indexed in ``users`` / ``circle_members`` when a circle is
received, so the user-facing API never has to scan ``circles.member_ids``.
"""

import logging
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.circle import Circle, CircleStatus
from app.models.user import CircleMember, User, UserStatus
from app.services.circle.payloads import _NOTIFY_USERNAME, _suspend_payload
from app.services.notifications.client import enqueue_notifications, flush_notifications

logger = logging.getLogger(__name__)

DELETED_USERNAME_PREFIX = "MicroLendUser_"
SUSPENDED_REASON = "A member of this circle was deleted."


def deleted_username(user_id: int) -> str:
    return f"{DELETED_USERNAME_PREFIX}{user_id}"


def _index_circle_members(db: Session, circle_id: int, member_ids: list[int],
                          member_usernames: list[str]) -> None:
    """Upsert the users and their circle membership for a circle.

    Idempotent: re-running it never creates duplicate users or membership rows.
    Deleted users keep their ``DELETED`` status and placeholder name.
    """
    id_to_name = dict(zip(member_ids, member_usernames))
    for user_id in member_ids:
        name = id_to_name.get(user_id) or _NOTIFY_USERNAME(user_id)
        user = db.get(User, user_id)
        if user is None:
            db.add(User(user_id=user_id, user_name=name, status=UserStatus.ACTIVE))
        elif user.status != UserStatus.DELETED:
            user.user_name = name

        membership = (
            db.query(CircleMember)
            .filter(CircleMember.circle_id == circle_id, CircleMember.user_id == user_id)
            .one_or_none()
        )
        if membership is None:
            db.add(CircleMember(circle_id=circle_id, user_id=user_id))
    db.flush()



def mark_user_deleted(db: Session, user_id: int) -> User | None:
    """Mark a user as deleted, anonymise their name, and suspend active circles.

    Membership rows are kept so the running circle roster stays valid; access is
    blocked by the ``DELETED`` status in ``list_user_circles``/``get_user_circle``.
    Circles that are not completed are suspended so the scheduler stops running
    turns for a roster containing a deleted (and therefore frozen) wallet.
    """
    user = db.get(User, user_id)
    if user is None:
        return None
    if user.status == UserStatus.DELETED:
        return user

    user.status = UserStatus.DELETED
    user.user_name = deleted_username(user_id)

    circle_ids = [
        row.circle_id
        for row in db.query(CircleMember).filter(CircleMember.user_id == user_id).all()
    ]
    payloads: list[dict] = []
    now = datetime.utcnow()
    if circle_ids:
        for circle in db.query(Circle).filter(Circle.id.in_(circle_ids)).all():
            ids = list(circle.member_ids or [])
            if user_id not in ids:
                continue
            index = ids.index(user_id)
            names = list(circle.member_usernames or [])
            while len(names) < len(ids):
                names.append(_NOTIFY_USERNAME(ids[len(names)]))
            names[index] = deleted_username(user_id)
            circle.member_usernames = names

            if circle.status == CircleStatus.COMPLETED:
                continue

            circle.status = CircleStatus.SUSPENDED
            circle.suspended_at = now
            circle.suspended_reason = SUSPENDED_REASON
            circle.paused_at = None
            circle.pause_reason = None

            id_to_username = dict(zip(ids, names))
            payloads.extend(
                _suspend_payload(
                    member_id, circle.id, SUSPENDED_REASON,
                    id_to_username=id_to_username,
                )
                for member_id in ids
                if member_id != user_id
            )

    if payloads:
        enqueue_notifications(db, payloads)
    db.commit()
    db.refresh(user)
    if payloads:
        flush_notifications()
    logger.info("User marked deleted: user_id=%s circles=%d", user_id, len(circle_ids))
    return user


def list_user_circles(db: Session, user_id: int) -> list[Circle]:
    """Return circles the user belongs to, newest first.

    Deleted users are treated as having no circles. Membership is resolved via
    the ``circle_members`` index rather than scanning ``circles.member_ids``.
    """
    user = db.get(User, user_id)
    if user is None or user.status != UserStatus.ACTIVE:
        return []
    return (
        db.query(Circle)
        .join(CircleMember, CircleMember.circle_id == Circle.id)
        .filter(CircleMember.user_id == user_id)
        .order_by(Circle.created_at.desc())
        .all()
    )


def get_user_circle(db: Session, circle_id: int, user_id: int) -> Circle | None:
    """Return a circle only if the (active) user is one of its members."""
    user = db.get(User, user_id)
    if user is None or user.status != UserStatus.ACTIVE:
        return None
    membership = (
        db.query(CircleMember)
        .filter(CircleMember.circle_id == circle_id, CircleMember.user_id == user_id)
        .one_or_none()
    )
    if membership is None:
        return None
    return db.get(Circle, circle_id)
