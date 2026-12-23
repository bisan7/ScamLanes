"""Real QR decoding with OpenCV, followed by static analysis of the decoded content.
Decoded links are never opened."""
import io
import re

import cv2
import numpy as np
from PIL import Image

from app.errors import AnalysisError
from app.services.message_analyzer import analyze_message
from app.services.url_analyzer import InvalidUrlError, analyze_url
from app.utils.risk import NO_INDICATORS, clamp_score, level_from_score, recommendations_for

MAX_FILE_BYTES = 5 * 1024 * 1024
MAX_PIXELS = 25_000_000
ALLOWED_EXTENSIONS = (".png", ".jpg", ".jpeg")
QR_HIDDEN_DESTINATION_SCORE = 10
DANGEROUS_SCHEME_SCORE = 50
DANGEROUS_SCHEMES = {"javascript", "data", "vbscript", "file"}

_URL_LIKE = re.compile(r"^(?:https?://|www\.)\S+$", re.IGNORECASE)
_SCHEME = re.compile(r"^([a-z][a-z0-9+.-]*):", re.IGNORECASE)


def _image_format(data: bytes):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    return None


def _candidates(img):
    yield img
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
    padded = cv2.copyMakeBorder(gray, 40, 40, 40, 40, cv2.BORDER_CONSTANT, value=255)
    yield padded
    yield cv2.resize(padded, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    if max(padded.shape) > 1000:
        yield cv2.resize(padded, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    yield cv2.threshold(padded, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]


def decode_qr(img) -> str | None:
    detector = cv2.QRCodeDetector()
    for candidate in _candidates(img):
        try:
            text, _, _ = detector.detectAndDecode(candidate)
        except cv2.error:
            continue
        if text:
            return text
    return None


def _validate_and_load(data: bytes, filename: str):
    if not data:
        raise AnalysisError(400, "The uploaded file is empty.")
    if len(data) > MAX_FILE_BYTES:
        raise AnalysisError(413, f"The image is too large (maximum {MAX_FILE_BYTES // (1024 * 1024)} MB).")
    if not filename.lower().endswith(ALLOWED_EXTENSIONS) or _image_format(data) is None:
        raise AnalysisError(415, "Unsupported file type. Please upload a PNG or JPG image.")
    try:
        width, height = Image.open(io.BytesIO(data)).size
    except Exception:
        raise AnalysisError(422, "The image could not be read. It may be corrupted.")
    if width * height > MAX_PIXELS:
        raise AnalysisError(413, "The image resolution is too large.")
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise AnalysisError(422, "The image could not be read. It may be corrupted.")
    return img


def _analyze_decoded_url(decoded: str):
    try:
        result = analyze_url(decoded)
    except InvalidUrlError:
        return None
    score = clamp_score(result["score"] + QR_HIDDEN_DESTINATION_SCORE)
    level = level_from_score(score)
    indicators = [i for i in result["indicators"] if i != NO_INDICATORS]
    indicators.append("QR codes hide the destination until scanned, so it needs verification")
    recs = ["Do not open the link until you verify its destination."]
    recs += [r for r in recommendations_for(level) if r not in recs]
    return {"type": "url", "score": score, "level": level, "indicators": indicators,
            "recommendations": recs, "details": result["details"]}


def _analyze_decoded_text(decoded: str):
    scheme_match = _SCHEME.match(decoded)
    scheme = scheme_match.group(1).lower() if scheme_match else None
    msg = analyze_message(decoded)
    score = msg["score"]
    indicators = []
    if scheme in DANGEROUS_SCHEMES:
        score += DANGEROUS_SCHEME_SCORE
        indicators.append(f'Uses a potentially dangerous "{scheme}:" payload')
    elif scheme:
        indicators.append(f'QR code contains a "{scheme}:" payload, not a web link')
    else:
        indicators.append("QR code contains plain text, not a web link")
    indicators += [i for i in msg["indicators"] if i != NO_INDICATORS]
    score = clamp_score(score)
    level = level_from_score(score)
    recs = ["This QR code does not contain a web link. Review the content before acting on it."]
    recs += [r for r in recommendations_for(level) if r not in recs]
    return {"type": "text", "score": score, "level": level, "indicators": indicators,
            "recommendations": recs, "details": []}


def analyze_qr(data: bytes, filename: str) -> dict:
    img = _validate_and_load(data, filename or "")
    decoded = decode_qr(img)
    if not decoded:
        raise AnalysisError(422, "No QR code was detected. Try a clearer, well-lit image of the QR code.")
    return analyze_decoded(decoded)


def analyze_decoded(decoded: str) -> dict:
    decoded = decoded.strip()
    result = _analyze_decoded_url(decoded) if _URL_LIKE.match(decoded) else None
    if result is None:
        result = _analyze_decoded_text(decoded)
    return {"decoded": decoded, **result}
