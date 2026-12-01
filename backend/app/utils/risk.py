"""Shared risk-scoring helpers.

The score counts how many suspicious indicators were found. It is NOT a probability
that the content is malicious, and a low score does NOT prove that content is safe.
"""

MAX_SCORE = 98  # we never show 100: no rule-based system can be that certain
MEDIUM_THRESHOLD = 35
HIGH_THRESHOLD = 70

NO_INDICATORS = "No suspicious indicators detected"

_RECOMMENDATIONS = {
    "High": [
        "Do not click any links or open attachments.",
        "Never share passwords, OTP codes or card details.",
        "Contact the organization using its official website or phone number.",
        "Report and delete the message.",
    ],
    "Medium": [
        "Be cautious: verify the sender through another channel.",
        "Do not click links until you confirm they are legitimate.",
        "Look for spelling errors and unusual sender addresses.",
    ],
    "Low": [
        "No strong warning signs were found, but this does not guarantee the content is safe.",
        "Type official website addresses manually instead of using links.",
        "When in doubt, ask the sender directly.",
    ],
}


def clamp_score(score: int) -> int:
    return max(0, min(int(score), MAX_SCORE))


def level_from_score(score: int) -> str:
    if score >= HIGH_THRESHOLD:
        return "High"
    if score >= MEDIUM_THRESHOLD:
        return "Medium"
    return "Low"


def recommendations_for(level: str) -> list[str]:
    return list(_RECOMMENDATIONS[level])
