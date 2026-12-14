import logging
from typing import List, Dict, Any

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.db.database import session
from app.models import Notification

logger = logging.getLogger(__name__)

NOTIFY_ENDPOINT = "/api/internal/notify"

_client = httpx.Client(base_url=settings.NOTIFY_BASE_URL, timeout=5.0)


def _send() -> List[int]:

    db: Session = session()
    sent_ids: List[int] = []
    try:
        while True:
            notif = (
                db.query(Notification)
                .order_by(Notification.id.asc())
                .with_for_update(skip_locked=True)
                .first()
            )
            if notif is None:
                break

            try:
                resp = _client.post(NOTIFY_ENDPOINT, json=notif.payload)
            except httpx.RequestError as exc:
                logger.warning(
                    "Notification request failed for %s (id=%s): %s",
                    notif.user_id, notif.id, exc,
                )
                db.rollback()
                break
            except Exception as exc:
                logger.warning(
                    "Unexpected error sending notification for %s (id=%s): %s",
                    notif.user_id, notif.id, exc,
                )
                db.rollback()
                break

            if resp.status_code >= 400:
                logger.warning(
                    "Notification rejected by %s for %s (id=%s): %d %s",
                    NOTIFY_ENDPOINT, notif.user_id, notif.id,
                    resp.status_code, resp.text,
                )
                db.rollback()
                break

            notif_id = notif.id
            notif_user_id = notif.user_id
            db.delete(notif)
            db.commit()

            logger.info(
                "Notification sent to %s (id=%s, %s -> %d)",
                notif_user_id, notif_id, NOTIFY_ENDPOINT, resp.status_code,
            )
            sent_ids.append(notif_id)

        return sent_ids
    finally:
        db.close()


def enqueue_notifications(db: Session, payloads: List[Dict[str, Any]]) -> List[int]:
    """Queue notifications in the caller's transaction."""
    if not payloads:
        return []

    rows = [
        Notification(
            user_id=p.get("user_id") or p.get("targetedUserId"),
            payload=p,
        )
        for p in payloads
    ]
    db.add_all(rows)
    db.flush()
    return [row.id for row in rows]


def flush_notifications() -> List[int]:
    """Send queued notifications. Failures leave rows queued for retry."""
    try:
        return _send()
    except Exception:
        logger.exception("Failed to flush notification queue")
        return []


def notify_users(payloads: List[Dict[str, Any]]) -> List[int]:
    """Persist and immediately flush notifications in a separate session."""
    if not payloads:
        return []

    db: Session = session()
    try:
        enqueue_notifications(db, payloads)
        db.commit()
    except Exception:
        db.rollback()
        logger.exception("Failed to persist notifications")
        raise
    finally:
        db.close()

    return flush_notifications()
