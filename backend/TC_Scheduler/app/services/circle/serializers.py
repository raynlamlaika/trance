
from app.models.circle import Circle, CircleStatus
from app.schemas.circle import CircleOut, MyCircleOut


def _current_turn_name(circle: Circle) -> str | None:
    names = circle.member_usernames or []
    if not names or circle.status == CircleStatus.COMPLETED:
        return None
    if circle.current_turn >= len(names):
        return None
    return names[circle.current_turn]


def to_circle_out(circle: Circle) -> CircleOut:
    return CircleOut(
        id=circle.id,
        name=circle.circle_name,
        creator_id=circle.creator_id,
        creator_name=circle.creator_name,
        member_ids=circle.member_ids,
        member_usernames=circle.member_usernames,
        amount_minor=circle.amount_minor,
        cycle_time_days=circle.cycle_time_days,
        rounds=circle.rounds,
        current_turn=circle.current_turn,
        current_round=circle.current_round or 1,
        current_turn_name=_current_turn_name(circle),
        status=circle.status,
        created_at=circle.created_at,
        completed_at=circle.completed_at,
        suspend_reason=circle.suspended_reason,
    )


def to_my_circle_out(circle: Circle) -> MyCircleOut:
    return MyCircleOut(
        id=circle.id,
        name=circle.circle_name,
        creator_id=circle.creator_id,
        creator_name=circle.creator_name,
        member_ids=circle.member_ids,
        member_usernames=circle.member_usernames,
        amount_minor=circle.amount_minor,
        cycle_time_days=circle.cycle_time_days,
        rounds=circle.rounds,
        current_turn=circle.current_turn,
        current_round=circle.current_round or 1,
        current_turn_name=_current_turn_name(circle),
        status=circle.status,
        created_at=circle.created_at,
        last_turn_at=circle.last_turn_at,
        completed_at=circle.completed_at,
        pause_reason=circle.pause_reason,
        suspend_reason=circle.suspended_reason,
    )
