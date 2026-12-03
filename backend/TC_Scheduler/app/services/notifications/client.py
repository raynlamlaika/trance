import logging
from typing import List, Dict, Any

import httpx
from app.config import settings

logger = logging.getLogger(__name__)

NOTIFY_ENDPOINT = "/api/internal/notify"

_client = httpx.Client(base_url=settings.NOTIFY_BASE_URL, timeout=5.0)


def _send(payload: Dict[str, Any]) -> bool:
    try:
        _client.post(NOTIFY_ENDPOINT, json=payload)
        return True
    except httpx.RequestError as exc:
        logger.warning("Notification request failed for %s: %s", payload.get("user_id"), exc)
        return False
    except Exception as exc:
        logger.warning("Unexpected error sending notification for %s: %s", payload.get("user_id"), exc)
        return False


def notify_user(payload: Dict[str, Any]) -> bool:
    """Send a single notification payload to the notification service."""
    return _send(payload)


def notify_users(payloads: List[Dict[str, Any]]) -> List[bool]:
    """Loop over a list of notification payloads and send each one.

    Returns a list of booleans (True = sent, False = failed) in the same order.
    """
    print("Notif seennnt//!!!!")
    return [_send(payload) for payload in payloads]
