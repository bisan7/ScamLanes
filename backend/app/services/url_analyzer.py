"""Static URL analysis. The URL is only parsed as text: it is never opened, fetched or resolved."""
import ipaddress
import re
from urllib.parse import urlsplit

from app.utils.risk import NO_INDICATORS, clamp_score, level_from_score, recommendations_for

MAX_URL_LENGTH = 2048
BASE_SCORE = 5

SUSPICIOUS_TLDS = {"xyz", "top", "click", "work", "tk", "gq", "ml", "cf", "ga", "icu", "buzz", "loan",
                   "cyou", "sbs", "cfd", "rest", "cam", "monster", "quest"}
SENSITIVE_KEYWORDS = ("login", "signin", "verify", "secure", "update", "account", "bank", "wallet", "password")
SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "is.gd", "ow.ly", "rebrand.ly", "buff.ly"}

# Well-known names that scammers often imitate.
BRANDS = ("paypal", "google", "apple", "microsoft", "amazon", "facebook", "instagram", "netflix",
          "whatsapp", "dhl", "fedex", "usps", "binance", "coinbase", "metamask", "roblox", "telegram", "garanti", "ziraat", "akbank", "isbank")
OFFICIAL_SUFFIXES = {"com", "net", "org", "io", "com.tr", "co.uk", "tr"}
LOOKALIKE_CHARS = str.maketrans({"0": "o", "1": "l", "3": "e", "5": "s"})

# Anyone can publish a page on these, so the host name says little about the owner.
FREE_HOSTS = (
    "weebly.com", "wixsite.com", "vercel.app", "netlify.app", "pages.dev", "workers.dev", "web.app",
    "firebaseapp.com", "github.io", "blogspot.com", "r2.dev", "webflow.io", "glitch.me",
    "godaddysites.com", "square.site", "000webhostapp.com", "trycloudflare.com", "ngrok-free.app",
)

_LABEL = re.compile(r"^(?!-)[\w-]{1,63}(?<!-)$")
_TLD = re.compile(r"^(?:[^\W\d_]{2,}|xn--[a-z0-9-]+)$", re.IGNORECASE)
_OTHER_SCHEME = re.compile(r"^[a-z][a-z0-9+.-]*:(?!\d)", re.IGNORECASE)  # javascript:, mailto:, ...


class InvalidUrlError(ValueError):
    pass


def _is_ip(host: str) -> bool:
    try:
        ipaddress.ip_address(host)
        return True
    except ValueError:
        return False


def _is_valid_host(host: str) -> bool:
    if _is_ip(host):
        return True
    labels = host.split(".")
    return (len(host) <= 253 and len(labels) >= 2
            and all(_LABEL.match(label) for label in labels) and bool(_TLD.match(labels[-1])))


def _imitates_brand(host: str) -> bool:
    labels = host.lower().split(".")
    size = 3 if len(labels) > 2 and len(labels[-1]) == 2 and labels[-2] in {"com", "co", "org", "net"} else 2
    name, suffix = labels[-size], ".".join(labels[-size + 1:])
    if name in BRANDS and suffix in OFFICIAL_SUFFIXES:
        return False
    tokens = re.split(r"[.-]", host.lower())
    return any(t.translate(LOOKALIKE_CHARS).replace("rn", "m") in BRANDS for t in tokens)


def parse_url(raw: str):
    """Returns (url, scheme_or_None, host, parts). Raises InvalidUrlError."""
    url = (raw or "").strip()
    if not url or len(url) > MAX_URL_LENGTH or re.search(r"\s", url):
        raise InvalidUrlError("empty, too long, or contains spaces")

    if "://" in url:
        scheme = url.split("://", 1)[0].lower()
        if scheme not in ("http", "https"):
            raise InvalidUrlError("unsupported scheme")
        to_parse = url
    else:
        if _OTHER_SCHEME.match(url):
            raise InvalidUrlError("unsupported scheme")
        scheme = None
        to_parse = "http://" + url  # only so urlsplit can parse it; nothing is requested

    try:
        parts = urlsplit(to_parse)
        host = parts.hostname
        _ = parts.port  # validates the port
    except ValueError:
        raise InvalidUrlError("malformed URL")
    if not host or not _is_valid_host(host):
        raise InvalidUrlError("invalid host")
    return url, scheme, host, parts


def analyze_url(raw: str) -> dict:
    url, scheme, host, parts = parse_url(raw)
    score = BASE_SCORE
    indicators: list[str] = []

    def flag(condition: bool, weight: int, label: str):
        nonlocal score
        if condition:
            score += weight
            indicators.append(label)

    is_ip = _is_ip(host)
    searchable = (host + parts.path + parts.query).lower()
    flag(scheme == "http", 20, "Does not use a secure HTTPS connection")
    flag(scheme is None, 10, "No protocol specified, so HTTPS cannot be confirmed")
    flag(is_ip, 30, "Uses an IP address instead of a domain name")
    flag("@" in parts.netloc, 20, 'Contains an "@" symbol that can hide the real destination')
    flag(not is_ip and host.rsplit(".", 1)[-1] in SUSPICIOUS_TLDS, 20,
         "Uses a top-level domain often seen in scams")
    flag(any(k in searchable for k in SENSITIVE_KEYWORDS), 20,
         "Contains sensitive keywords (login, verify, bank...)")
    flag(any(host == s or host.endswith("." + s) for s in SHORTENERS), 15,
         "Uses a link shortener that hides the destination")
    flag(host.replace("xn--", "").count("-") >= 3, 10, "Domain contains many hyphens")
    flag(any(label.startswith("xn--") for label in host.split(".")), 15,
         "Uses an internationalized (punycode) domain that can imitate another site")
    flag(not is_ip and _imitates_brand(host), 40, "Domain appears to imitate a well-known brand")
    flag(any(host.endswith("." + h) for h in FREE_HOSTS), 30,
         "Hosted on a free platform that anyone can publish on")
    flag(len(url) > 75, 10, "Unusually long URL")

    score = clamp_score(score)
    level = level_from_score(score)
    protocol = {"https": "HTTPS", "http": "HTTP"}.get(scheme, "Not specified")
    return {
        "score": score,
        "level": level,
        "indicators": indicators or [NO_INDICATORS],
        "details": [
            {"label": "Protocol", "value": protocol},
            {"label": "Domain", "value": host},
            {"label": "Host type", "value": "IP address" if is_ip else "Domain name"},
            {"label": "URL length", "value": f"{len(url)} characters"},
            {"label": "Domain age", "value": "Not checked"},
            {"label": "Blacklist check", "value": "Not checked"},
        ],
        "recommendations": recommendations_for(level),
    }
