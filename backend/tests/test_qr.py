import cv2
import numpy as np


def post(client, data, name="qr.png", ctype="image/png"):
    return client.post("/api/analyze/qr", files={"file": (name, data, ctype)})


def test_valid_qr_with_url_is_really_decoded(client, make_qr):
    r = post(client, make_qr("https://example.com"))
    assert r.status_code == 200
    body = r.json()
    assert body["decoded"] == "https://example.com" and body["type"] == "url"
    assert any("destination" in rec for rec in body["recommendations"])


def test_suspicious_url_qr_scores_higher(client, make_qr):
    good = post(client, make_qr("https://example.com")).json()
    bad = post(client, make_qr("http://secure-login-example.xyz")).json()
    assert bad["score"] > good["score"] and bad["level"] == "High"


def test_jpeg_qr(client, make_qr):
    r = post(client, make_qr("https://example.com", ".jpg"), "qr.jpg", "image/jpeg")
    assert r.status_code == 200 and r.json()["decoded"] == "https://example.com"


def test_plain_text_qr(client, make_qr):
    body = post(client, make_qr("Hello ScamLens")).json()
    assert body["type"] == "text" and body["decoded"] == "Hello ScamLens"
    assert "plain text" in body["indicators"][0]


def test_dangerous_scheme_qr(client, make_qr):
    body = post(client, make_qr("javascript:alert(1)")).json()
    assert body["level"] in ("Medium", "High")
    assert any("dangerous" in i for i in body["indicators"])


def test_image_without_qr(client):
    blank = cv2.imencode(".png", np.full((200, 200, 3), 255, np.uint8))[1].tobytes()
    r = post(client, blank)
    assert r.status_code == 422 and "No QR code" in r.json()["detail"]


def test_unsupported_formats(client):
    assert post(client, b"hello", "notes.txt", "text/plain").status_code == 415
    assert post(client, b"GIF89a" + b"0" * 30, "a.png").status_code == 415  # wrong content, right name


def test_empty_file(client):
    assert post(client, b"").status_code == 400


def test_file_too_large(client):
    assert post(client, b"\x89PNG\r\n\x1a\n" + b"0" * (5 * 1024 * 1024)).status_code == 413


def test_corrupted_image(client):
    assert post(client, b"\x89PNG\r\n\x1a\n" + b"0" * 50).status_code == 422


def test_missing_file_field(client):
    r = client.post("/api/analyze/qr")
    assert r.status_code == 422 and r.json()["detail"] == "Please upload an image file."
