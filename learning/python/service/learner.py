"""Maintenance ticket 01. Keep this function's public contract unchanged."""


def week_label(day):
    """Given a date, return its ISO week-year and week in YYYY-Www form."""
    return day.strftime("%Y-W%W")
