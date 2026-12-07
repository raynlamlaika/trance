
from app.models.circle import Circle
from app.schemas.circle import CircleOut, MyCircleOut


def _current_turn_name(circle: Circle) -> str | None:
    names = circle.member_usernames or []
    turn = circle.current_turn
    if 0 <= turn < len(names):
        return names[turn]
    return None


def to_circle_out(circle: Circle) -> CircleOut:
    return CircleOut(
        id=circle.id,
        name=circle.circle_name,
        member_ids=circle.member_ids,
        member_usernames=circle.member_usernames,
        amount_minor=circle.amount_minor,
        cycle_time_days=circle.cycle_time_days,
        current_turn=circle.current_turn,
        current_turn_name=_current_turn_name(circle),
        status=circle.status,
        created_at=circle.created_at,
        completed_at=circle.completed_at,
    )


def to_my_circle_out(circle: Circle) -> MyCircleOut:
    return MyCircleOut(
        id=circle.id,
        name=circle.circle_name,
        member_ids=circle.member_ids,
        member_usernames=circle.member_usernames,
        amount_minor=circle.amount_minor,
        cycle_time_days=circle.cycle_time_days,
        current_turn=circle.current_turn,
        current_turn_name=_current_turn_name(circle),
        status=circle.status,
        created_at=circle.created_at,
        last_turn_at=circle.last_turn_at,
        completed_at=circle.completed_at,
        pause_reason=circle.pause_reason,
    )
