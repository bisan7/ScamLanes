
import re
from urllib.parse import urlsplit

from sqlalchemy.orm import Session

from app.models import Report


STOP_WORDS = {
    "the", "and", "for", "with", "this", "that", "from",
    "you", "your", "are", "was", "have", "has", "will",
    "to", "of", "in", "on", "is", "a", "an", "it"
}


def normalize_url(value: str):
    try:
        value = value.strip()

        if not value:
            return None

        if not value.startswith(("http://", "https://")):
            value = "https://" + value

        parsed = urlsplit(value)
        hostname = (parsed.hostname or "").lower()

        if not hostname:
            return None

        port = parsed.port

        if port and not (
            (parsed.scheme == "http" and port == 80)
            or (parsed.scheme == "https" and port == 443)
        ):
            hostname = f"{hostname}:{port}"

        path = parsed.path.rstrip("/")
        query = f"?{parsed.query}" if parsed.query else ""

        return f"{parsed.scheme.lower()}://{hostname}{path}{query}"

    except ValueError:
        return None


def extract_domains(value: str):
    urls = re.findall(
        r"(?:https?://)?(?:www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:/[^\s]*)?",
        value or "",
        re.IGNORECASE,
    )

    domains = set()

    for url in urls:
        try:
            if not url.startswith(("http://", "https://")):
                url = "https://" + url

            parsed = urlsplit(url)
            hostname = (parsed.hostname or "").lower()

            if hostname.startswith("www."):
                hostname = hostname[4:]

            if hostname:
                domains.add(hostname)

        except ValueError:
            continue

    return domains


def get_tokens(value: str):
    words = re.findall(
        r"\b[a-zA-Z]{3,}\b",
        (value or "").lower()
    )

    return {
        word for word in words
        if word not in STOP_WORDS
    }


def compare_reports(target: Report, existing: Report):
    reasons = []
    score = 0

    target_urls = extract_domains(target.content)
    existing_urls = extract_domains(existing.content)

    target_normalized = normalize_url(target.content)
    existing_normalized = normalize_url(existing.content)

    # Exact URL match
    if (
        target_normalized
        and existing_normalized
        and target_normalized == existing_normalized
    ):
        reasons.append("Exact URL match")
        score = max(score, 100)

    # Same domain match
    if target_urls.intersection(existing_urls):
        if "Exact URL match" not in reasons:
            reasons.append("Same domain match")

        score = max(score, 80)

    # Similar suspicious phrases
    target_text = f"{target.content} {target.description or ''}"
    existing_text = f"{existing.content} {existing.description or ''}"

    target_tokens = get_tokens(target_text)
    existing_tokens = get_tokens(existing_text)

    shared_tokens = target_tokens.intersection(existing_tokens)

    if len(shared_tokens) >= 3:
        union = target_tokens.union(existing_tokens)

        similarity = (
            len(shared_tokens) / len(union)
            if union else 0
        )

        if similarity >= 0.35:
            reasons.append("Similar suspicious phrases")
            score = max(score, round(similarity * 100))

    if not reasons:
        return None

    return {
        "report_id": existing.id,
        "report_type": existing.report_type,
        "status": existing.status,
        "content": existing.content,
        "similarity_score": score,
        "similarity_reasons": reasons,
    }


def find_similar_reports(
    report_id: int,
    db: Session,
    include_unconfirmed: bool = False,
):
    target = (
        db.query(Report)
        .filter(Report.id == report_id)
        .first()
    )

    if not target:
        return None

    query = db.query(Report).filter(
        Report.id != report_id
    )

    if not include_unconfirmed:
        query = query.filter(
            Report.status == "Confirmed"
        )

    existing_reports = query.all()

    matches = []

    for existing in existing_reports:
        match = compare_reports(target, existing)

        if match:
            matches.append(match)

    matches.sort(
        key=lambda item: item["similarity_score"],
        reverse=True,
    )

    return matches
