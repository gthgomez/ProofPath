"""One instructor implementation. Check the learner's independent work first."""


def week_label(day):
    year, week, _ = day.isocalendar()
    return f"{year:04d}-W{week:02d}"
