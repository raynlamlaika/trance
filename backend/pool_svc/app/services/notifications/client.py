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
        # print("sennnnt")
        return True
    except httpx.RequestError as exc:
        # print(f"0 =========== errr, {exc}, url lo:  {settings.NOTIFY_BASE_URL}")
        logger.warning("Notification request failed for %s: %s", payload.get("user_id"), exc)
        return False
    except Exception as exc:
        # print(f"1 =========== errr, {exc} , url lo ; {settings.NOTIFY_BASE_URL}")
        logger.warning("Unexpected error sending notification for %s: %s", payload.get("user_id"), exc)
        return False


def notify_user(payload: Dict[str, Any]) -> bool:

    return _send(payload)


def notify_users(payloads: List[Dict[str, Any]]) -> List[bool]:

    return [_send(payload) for payload in payloads]
