import logging
from typing import List, Dict, Any

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.db import SessionLocal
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
    db: Session = SessionLocal()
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

    db: Session = SessionLocal()
    try:
        rows = [
            Notification(user_id=p.get("user_id"), payload=p)
            for p in payloads
        ]
        db.add_all(rows)
        db.commit()

        # ids: List[int] = []
        # for r in rows:
        #     db.refresh(r)
        #     ids.append(r.id)
        # return ids
    except Exception as exc:
        db.rollback()
        logger.error("Failed to persist notifications: %s", exc)
        raise
    finally:
        db.close()


def notify_user(payload: Dict[str, Any]) -> bool:
    """
    Persist the notification, then try to flush the queue.
    Returns True iff this specific notification was actually delivered
    (i.e. it was sent and deleted from the DB in this call).
    """
    # try:
    #     notif_id = _persist([payload])[0]
    # except Exception:
    #     return False

    try:
        _persist([payload])
        _send()
    except Exception as exc:
        logger.warning("Flush after persist failed: %s", exc)
        # return False

    # return notif_id in sent_ids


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
        



# def flush_pending() -> int:
#     """
#     Public hook for a background task / cron / startup hook.
#     Attempts to drain the notification table.
#     Returns the number of notifications successfully sent.
#     """
#     try:
#         return len(_send())
#     except Exception as exc:
#         logger.warning("flush_pending failed: %s", exc)
#         return 0