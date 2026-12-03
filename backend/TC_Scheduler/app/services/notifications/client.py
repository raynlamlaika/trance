import logging
from typing import List, Dict, Any

import httpx
from app.config import settings

logger = logging.getLogger(__name__)

NOTIFY_ENDPOINT = "/api/internal/notify"

_client = httpx.Client(base_url=settings.NOTIFY_BASE_URL, timeout=5.0)


def _send(payload: Dict[str, Any]) -> bool:
    try:
        resp = _client.post(NOTIFY_ENDPOINT, json=payload)
        if resp.status_code >= 400:
            logger.warning(
                "Notification rejected by %s for %s: %d %s",
                NOTIFY_ENDPOINT, payload.get("user_id"),
                resp.status_code, resp.text,
            )
            return False
        logger.info(
            "Notification sent to %s (%s -> %d)",
            payload.get("user_id"), NOTIFY_ENDPOINT, resp.status_code,
        )
        return True
    except httpx.RequestError as exc:
        logger.warning("Notification request failed for %s: %s", payload.get("user_id"), exc)
        return False
    except Exception as exc:
        logger.warning("Unexpected error sending notification for %s: %s", payload.get("user_id"), exc)
        return False


def notify_user(payload: Dict[str, Any]) -> bool:

    return _send(payload)


def notify_users(payloads: List[Dict[str, Any]]) -> List[bool]:

    return [_send(payload) for payload in payloads]
