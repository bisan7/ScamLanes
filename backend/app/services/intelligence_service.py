
import re
from urllib.parse import urlsplit

from sqlalchemy.orm import Session

from app.models import Report
from app.services.message_analyzer import extract_urls
from app.services.url_analyzer import SHORTENERS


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


# Many unrelated links share these hosts, so the host alone proves nothing.
SHARED_HOSTS = SHORTENERS | {
    "google.com", "docs.google.com", "drive.google.com", "forms.gle", "wa.me", "t.me",
    "facebook.com", "instagram.com", "github.com",
}


def extract_links(value: str):
    """Full links and their hosts. Email addresses are not links."""
    links, domains = set(), set()

    for url in extract_urls(value or ""):
        normalized = normalize_url(url)
        if not normalized:
            continue
        links.add(normalized)
        host = (urlsplit(normalized).hostname or "").removeprefix("www.")
        if host not in SHARED_HOSTS:
            domains.add(host)

    return links, domains


def get_tokens(value: str):
    words = re.findall(r"[^\W\d_]{3,}", (value or "").lower())

    return {word for word in words if word not in STOP_WORDS}


def compare_reports(target: Report, existing: Report):
    reasons = []
    score = 0

    target_links, target_domains = extract_links(target.content)
    existing_links, existing_domains = extract_links(existing.content)

    if target_links & existing_links:
        reasons.append("Exact URL match")
        score = 100
    elif target_domains & existing_domains:
        reasons.append("Same domain match")
        score = 80

    if target.content.strip().lower() == existing.content.strip().lower():
        if not reasons:
            reasons.append("Identical content")
        score = 100

    # Similar suspicious phrases
    target_tokens = get_tokens(f"{target.content} {target.description or ''}")
    existing_tokens = get_tokens(f"{existing.content} {existing.description or ''}")
    shared_tokens = target_tokens & existing_tokens

    if len(shared_tokens) >= 3:
        similarity = len(shared_tokens) / len(target_tokens | existing_tokens)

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
