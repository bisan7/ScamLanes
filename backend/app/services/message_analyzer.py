"""Rule-based message analysis (transparent and explainable)."""
import re
from dataclasses import dataclass

from app.utils.risk import NO_INDICATORS, clamp_score, level_from_score, recommendations_for

BASE_SCORE = 5
URL_SCORE = 15


@dataclass(frozen=True)
class Rule:
    label: str
    pattern: re.Pattern
    weight: int


def _rx(pattern: str) -> re.Pattern:
    return re.compile(pattern, re.IGNORECASE)


RULES = [
    Rule("Creates urgency or pressure",
         _rx(r"\b(?:urgent(?:ly)?|immediately|act now|last chance|within \d+ (?:minutes?|hours?|days?))\b"), 20),
    Rule("Asks you to verify account details",
         _rx(r"\b(?:verify|confirm) your (?:account|identity|password|details)\b"
             r"|\baccount (?:is |has been )?(?:suspended|locked|blocked)\b"
             r"|\bverify (?:now|immediately|here)\b"), 25),
    Rule("Mentions unusual payment methods",
         _rx(r"\b(?:gift cards?|wire transfer|bitcoin|crypto(?:currency)?|western union|moneygram)\b"), 25),
    Rule("Promises an unrealistic reward",
         _rx(r"\byou(?:'ve|\u2019ve| have) won\b|\b(?:prize|lottery|jackpot|free money)\b"
             r"|\bclaim your (?:reward|gift|prize)\b"), 20),
    Rule("Requests sensitive information",
         _rx(r"\b(?:password|otp|one[- ]time (?:code|password)|pin (?:code|number)|card number|cvv|security code)\b"), 20),
]

URL_REGEX = re.compile(r"(?:https?://|www\.)[^\s<>\"']+", re.IGNORECASE)
TRAILING_PUNCTUATION = ".,;:!?)]}'\""


def extract_urls(text: str) -> list[str]:
    urls = []
    for match in URL_REGEX.findall(text):
        url = match.rstrip(TRAILING_PUNCTUATION)
        if url and url not in urls:
            urls.append(url)
    return urls


def analyze_message(text: str) -> dict:
    score = BASE_SCORE
    indicators: list[str] = []
    phrases: list[str] = []
    seen = set()

    for rule in RULES:
        matches = [m.group(0) for m in rule.pattern.finditer(text)]
        if not matches:
            continue
        score += rule.weight
        indicators.append(rule.label)
        for phrase in matches:
            if phrase.lower() not in seen:
                seen.add(phrase.lower())
                phrases.append(phrase)

    urls = extract_urls(text)
    if urls:
        score += URL_SCORE
        indicators.append("Contains a link that should be checked")

    score = clamp_score(score)
    level = level_from_score(score)
    return {
        "score": score,
        "level": level,
        "indicators": indicators or [NO_INDICATORS],
        "phrases": phrases,
        "urls": urls,
        "recommendations": recommendations_for(level),
    }
