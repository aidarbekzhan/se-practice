"""Campus equipment late-fee calculator (v1)."""
RATES = {"book": 50, "laptop": 500, "projector": 300}   # KZT per day
CAPS = {"book": 2000, "laptop": 10000, "projector": 6000}
GRACE_DAYS = 1
MAX_DAYS = 365

def validate(data):
    """Return (item_type, days_late) or raise ValueError(code)."""
    if not isinstance(data, dict) or "item_type" not in data or "days_late" not in data \
            or data["item_type"] is None or data["days_late"] is None:
        raise ValueError("missing_input")
    item, days = data["item_type"], data["days_late"]
    if not isinstance(item, str) or item not in RATES:
        raise ValueError("invalid_item_type")
    if not isinstance(days, int) or days < 0 or days > MAX_DAYS:
        raise ValueError("invalid_days")
    return item, days

def calculate(item, days):
    billable = max(0, days - GRACE_DAYS)
    return min(billable * RATES[item], CAPS[item])

def format_result(fee=None, error=None):
    if error:
        return {"status": "error", "code": error}
    return {"status": "ok", "fee": fee, "currency": "KZT"}

def late_fee(data):
    try:
        item, days = validate(data)
    except ValueError as e:
        return format_result(error=str(e))
    return format_result(fee=calculate(item, days))
