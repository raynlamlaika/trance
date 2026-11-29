import logging
from typing import List, Dict, Any

import httpx
from app.config import settings

logger = logging.getLogger(__name__)

NOTIFY_ENDPOINT = "/api/internal/notify"
AUTH_ENDPOINT = "/api/internal/auth"

notify_client = httpx.Client(base_url=settings.NOTIFY_BASE_URL, timeout=5.0)
auth_client = httpx.Client(base_url=settings.AUTH_BASE_URL, timeout=5.0)


def _send(payload: Dict[str, Any], client: httpx.Client = notify_client, endpoint: str = NOTIFY_ENDPOINT) -> bool:
    try:
        response = client.post(endpoint, json=payload)
        response.raise_for_status()
        logger.info(
            "Notification sent to %s (%s -> %s)",
            payload.get("user_id"), endpoint, response.status_code,
        )
        return True
    except httpx.HTTPStatusError as exc:
        logger.warning(
            "Notification rejected by %s for %s: %s %s",
            endpoint, payload.get("user_id"),
            exc.response.status_code, exc.response.text,
        )
        return False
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


def send_add_contribution_role(user_id: int) -> bool:
    # payload = {
    #     "user_id": str(user_id),
    #     "type": "ADD_CONTRIBUTION_ROLE",
    #     "message": "You have been granted the contribution role.",
    # }
    # return _send(payload, client=auth_client, endpoint=AUTH_ENDPOINT)
    return True  # Temporarily bypassing the notification for adding contribution role

def send_delete_contribution_role(user_id: int) -> bool:
    # payload = {
    #     "user_id": str(user_id),
    #     "type": "DELETE_CONTRIBUTION_ROLE",
    #     "message": "You have lost the contribution role.",
    # }
    # return _send(payload, client=auth_client, endpoint=AUTH_ENDPOINT)
    return True  # Temporarily bypassing the notification for deleting contribution role