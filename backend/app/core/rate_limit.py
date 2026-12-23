"""Simple in-memory limit on failed logins. It resets when the server restarts."""
import time

MAX_FAILURES = 5
WINDOW_SECONDS = 300

_failures: dict[str, list[float]] = {}


def is_blocked(key: str) -> bool:
    now = time.monotonic()
    recent = [t for t in _failures.get(key, []) if now - t < WINDOW_SECONDS]
    _failures[key] = recent
    return len(recent) >= MAX_FAILURES


def record_failure(key: str) -> None:
    _failures.setdefault(key, []).append(time.monotonic())


def clear(key: str) -> None:
    _failures.pop(key, None)
