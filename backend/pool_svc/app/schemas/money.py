from decimal import Decimal, InvalidOperation


def to_minor(v):
    """Existing internal behavior: major units -> integer minor units."""
    if v is None:
        return v
    try:
        return int(Decimal(str(v)) * 100)
    except (InvalidOperation, ValueError, TypeError, OverflowError):
        raise ValueError("must be a number!!")


def to_whole_minor(v):
    """User-facing rule: only whole units (no fractional part)."""
    if v is None:
        return v

    if isinstance(v, bool):
        raise ValueError("must be a whole number")

    try:
        value = Decimal(str(v).strip())
    except (InvalidOperation, ValueError, TypeError):
        raise ValueError("must be a whole number")

    if not value.is_finite() or value != value.to_integral_value():
        raise ValueError("must be a whole number")

    return int(value) * 100
