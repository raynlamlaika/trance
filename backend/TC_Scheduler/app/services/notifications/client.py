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
    """
    Drain the pending notifications from the DB.

    - Sends notifications in insertion order.
    - On success: deletes the row and keeps going.
    - On first error (HTTP >= 400, network error, or unexpected exception):
      stops and leaves the remaining rows in the table.

    Returns the list of notification IDs that were successfully sent
    (and therefore deleted) in this call.
    """
    db: Session = session()
    sent_ids: List[int] = []
    try:
        pending = (
            db.query(Notification)
            .order_by(Notification.id.asc())
            .all()
        )

        for notif in pending:
            try:
                resp = _client.post(NOTIFY_ENDPOINT, json=notif.payload)
            except httpx.RequestError as exc:
                logger.warning(
                    "Notification request failed for %s (id=%s): %s",
                    notif.user_id, notif.id, exc,
                )
                break
            except Exception as exc:
                logger.warning(
                    "Unexpected error sending notification for %s (id=%s): %s",
                    notif.user_id, notif.id, exc,
                )
                break

            if resp.status_code >= 400:
                logger.warning(
                    "Notification rejected by %s for %s (id=%s): %d %s",
                    NOTIFY_ENDPOINT, notif.user_id, notif.id,
                    resp.status_code, resp.text,
                )
                break

            # Success -> remove from queue
            db.delete(notif)
            db.commit()

            logger.info(
                "Notification sent to %s (id=%s, %s -> %d)",
                notif.user_id, notif.id, NOTIFY_ENDPOINT, resp.status_code,
            )
            sent_ids.append(notif.id)

        return sent_ids
    finally:
        db.close()


def _persist(payloads: List[Dict[str, Any]]) -> List[int]:
    """Insert notifications into the DB and return their IDs (in input order)."""
    if not payloads:
        return []

    db: Session = session()
    try:
        rows = [
            Notification(
                user_id=p.get("user_id") or p.get("targetedUserId"),
                payload=p,
            )
            for p in payloads
        ]
        db.add_all(rows)
        db.commit()
    except Exception as exc:
        db.rollback()
        logger.error("Failed to persist notifications: %s", exc)
        raise
    finally:
        db.close()


def notify_users(payloads: List[Dict[str, Any]]) -> List[bool]:
    """
    Persist all notifications, then attempt to flush the queue.
    Returns a per-payload bool indicating whether that notification
    was successfully delivered in this call.
    """
    if not payloads:
        return []

    try:
        _persist(payloads)
        _send()
    except Exception as exc:
        logger.warning("Flush after bulk persist failed: %s", exc)
