"""Rule-based message analysis (transparent and explainable)."""
import re
from dataclasses import dataclass

from app.services.url_analyzer import InvalidUrlError, analyze_url
from app.utils.risk import NO_INDICATORS, clamp_score, level_from_score, recommendations_for

BASE_SCORE = 5
URL_SCORE = 15
SUSPICIOUS_URL_SCORE = 20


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

# Arabic and Turkish wording for the same five warning signs.
EXTRA_PATTERNS = {
    "Creates urgency or pressure": (
        r"عاجل|فور[اًَ]+|حالا[ًَ]?|خلال \d+ (?:ساع[ةه]|ساعات|دقيق[ةه]|دقائق|يوم|أيام)|آخر فرصة"
        r"|\b(?:acil|hemen|derhal|son şans)\b|\b\d+ (?:saat|gün|dakika) içinde\b"),
    "Asks you to verify account details": (
        r"(?:تم )?(?:إيقاف|ايقاف|تعليق|حظر|تجميد) حساب\w*"
        r"|(?:تأكيد|تاكيد|تحديث|توثيق) (?:حسابك|بياناتك|هويتك)"
        r"|hesab\w* (?:askıya|bloke|kapatıl|donduruldu)\w*|(?:hesabınızı|kimliğinizi|bilgilerinizi) (?:doğrulayın|onaylayın|güncelleyin)"),
    "Mentions unusual payment methods": (
        r"بطاق[ةه] هدايا|حوال[ةه] مالي[ةه]|بيتكوين|ويسترن يونيون|hediye kart\w*|\bkripto\b"),
    "Promises an unrealistic reward": (
        r"مبروك|ربحت|لقد فزت|جائز[ةه]|يانصيب|\bkazandınız\b|\b(?:ödül|çekiliş|ikramiye)\w*"),
    "Requests sensitive information": (
        r"كلم[ةه] (?:السر|المرور)|الرقم السري|رمز (?:التحقق|التأكيد)|رقم البطاق[ةه]"
        r"|\b(?:şifre|parola)\w*|doğrulama kodu|kart (?:numara|bilgi)\w*"),
}
RULES = [Rule(r.label, _rx(f"{r.pattern.pattern}|{EXTRA_PATTERNS[r.label]}"), r.weight) for r in RULES]

RULES += [
    Rule("Offers something free or says you were chosen",
         _rx(r"\bfree\b|\bwinner\b|\bawarded\b|\bguaranteed\b|\bcash\b|\breward\b|\bbonus\b"
             r"|\b(?:been|specially) selected\b|مجان[اًي]+|\bbedava\b|\bücretsiz\b"), 20),
    Rule("Pushes you to call, text or reply to get something",
         _rx(r"\b(?:call|text|txt|reply|sms)\b[^.!?\n]{0,40}(?:\b(?:claim|win|stop|now)\b|\b\d{5,}\b)"
             r"|\bto claim\b"), 20),
    Rule("Contains a premium or short-code number",
         _rx(r"\b0[89]\d{8,9}\b|\b(?:txt|text|send)\b[^.!?\n]{0,30}\bto \d{4,6}\b"), 20),
    Rule("Mentions a delivery problem or fee",
         _rx(r"\b(?:parcel|package|delivery|shipment)\b[^.!?\n]{0,40}\b(?:held|on hold|failed|fee|pay)\b"
             r"|\bkargo\w*[^.!?\n]{0,40}(?:ücret|bekle)\w*|(?:طردك|شحنتك)[^.!?\n]{0,40}(?:رسوم|دفع|معلق)"), 20),
]

# "Never share your password" is advice, not a request.
ADVICE = _rx(r"\b(?:never|do not|don't|don’t) (?:share|send|give|tell|disclose|reveal)\b|\bnever ask"
             r"|لا (?:تشارك|ترسل|تعط)\w*|paylaşmayın|kimseyle paylaşma")
SENTENCE_END = re.compile(r"[.!?؟\n]+")

URL_REGEX = re.compile(
    r"(?:https?://|www\.)[^\s<>\"']+"
    r"|(?<![A-Za-z0-9@._/-])(?:[A-Za-z0-9-]+\.)+(?:com|net|org|info|xyz|top|click|online|site|icu|tk|ly|io|co|tr)"
    r"(?![A-Za-z0-9@_-]|\.[A-Za-z0-9])(?:/[^\s<>\"']*)?",
    re.IGNORECASE)
TRAILING_PUNCTUATION = ".,;:!?)]}'\""


def extract_urls(text: str) -> list[str]:
    urls = []
    for match in URL_REGEX.findall(text):
        url = match.rstrip(TRAILING_PUNCTUATION)
        if url and url not in urls:
            urls.append(url)
    return urls


def _looks_suspicious(url: str) -> bool:
    try:
        return analyze_url(url)["level"] != "Low"
    except InvalidUrlError:
        return False


def analyze_message(text: str) -> dict:
    score = BASE_SCORE
    indicators: list[str] = []
    phrases: list[str] = []
    seen = set()

    for rule in RULES:
        source = text
        if rule.label == "Requests sensitive information":
            source = ". ".join(s for s in SENTENCE_END.split(text) if not ADVICE.search(s))
        matches = [m.group(0) for m in rule.pattern.finditer(source)]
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
    if any(_looks_suspicious(url) for url in urls):
        score += SUSPICIOUS_URL_SCORE
        indicators.append("The link itself looks suspicious")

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
