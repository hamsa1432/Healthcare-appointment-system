import re
from datetime import datetime


def validate_email(email):
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def validate_phone(phone):
    """Validate phone number format (flexible)."""
    cleaned = re.sub(r'[\s\-\(\)]', '', phone)
    return bool(re.match(r'^\+?\d{7,15}$', cleaned))


def validate_date(date_str, fmt='%Y-%m-%d'):
    """Validate date string format."""
    try:
        datetime.strptime(date_str, fmt)
        return True
    except (ValueError, TypeError):
        return False


def validate_time(time_str, fmt='%H:%M'):
    """Validate time string format."""
    try:
        datetime.strptime(time_str, fmt)
        return True
    except (ValueError, TypeError):
        return False


def validate_required_fields(data, fields):
    """Check that all required fields are present and non-empty in data dict.
    Returns list of missing field names.
    """
    missing = []
    for field in fields:
        val = data.get(field)
        if val is None or (isinstance(val, str) and val.strip() == ''):
            missing.append(field)
    return missing


def sanitize_string(value, max_length=None):
    """Basic string sanitization."""
    if not isinstance(value, str):
        return value
    value = value.strip()
    if max_length:
        value = value[:max_length]
    return value
