

_NOTIFY_USERNAME = lambda user_id: f"user_{user_id}"  # fallback


def _get_username(user_id: int, id_to_username: dict[int, str] | None = None) -> str:
    if id_to_username:
        return id_to_username.get(user_id, _NOTIFY_USERNAME(user_id))
    return _NOTIFY_USERNAME(user_id)


def _payer_payload(user_id: int, circle_id: int, amount_major: int,
                   turn: int, collector_id: int, rounds: int, round_number: int,
                   id_to_username: dict[int, str] | None = None) -> dict:
    username = _get_username(user_id, id_to_username)
    return {
        "targetedUserId": str(user_id),
        "username": username,
        "type": "CIRCLE_PAYMENT",
        "title": "Circle Payment",
        "round": round_number,
        "rounds": rounds,
        "body": f"{username} paid {amount_major} MLC to circle {circle_id} "
                f"(round {round_number}/{rounds}, turn {turn}) to collector {collector_id}.",
        "link": "/circles",
    }


def _collector_payload(user_id: int, circle_id: int, amount_major: int,
                       turn: int, payer_count: int, rounds: int, round_number: int,
                       id_to_username: dict[int, str] | None = None) -> dict:
    username = _get_username(user_id, id_to_username)
    total_collected = amount_major * payer_count
    return {
        "targetedUserId": str(user_id),
        "username": username,
        "type": "CIRCLE_COLLECTION",
        "title": "Circle Collection",
        "round": round_number,
        "rounds": rounds,
        "body": f"{username} collected {total_collected} MLC from circle {circle_id} "
                f"(round {round_number}/{rounds}, turn {turn}) from {payer_count} payers.",
        "link": "/circles",
    }


def _resume_payload(user_id: int, circle_id: int,
                    id_to_username: dict[int, str] | None = None) -> dict:
    username = _get_username(user_id, id_to_username)
    return {
        "targetedUserId": str(user_id),
        "username": username,
        "type": "CIRCLE_RESUMED",
        "title": "Circle Resumed",
        "body": f"{username}: Circle {circle_id} has been resumed.",
        "link": "/circles",
    }


def _pause_payload(user_id: int, circle_id: int, reason: str,
                   id_to_username: dict[int, str] | None = None) -> dict:
    username = _get_username(user_id, id_to_username)
    return {
        "targetedUserId": str(user_id),
        "username": username,
        "type": "CIRCLE_PAUSED",
        "title": "Circle Paused",
        "body": f"{username}: Circle {circle_id} is paused: {reason}.",
        "link": "/circles",
    }


def _suspend_payload(user_id: int, circle_id: int, reason: str,
                     id_to_username: dict[int, str] | None = None) -> dict:
    username = _get_username(user_id, id_to_username)
    return {
        "targetedUserId": str(user_id),
        "username": username,
        "type": "CIRCLE_SUSPENDED",
        "title": "Circle Suspended",
        "body": f"{username}: Circle {circle_id} is suspended: {reason}.",
        "link": "/circles",
    }
