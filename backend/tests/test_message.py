import pytest

SCAM = ("URGENT: Your bank account is suspended. Verify your account within 24 hours at "
        "http://secure-bank-verify.xyz/login or you will lose access. Reply with your password and OTP.")


def post(client, text):
    return client.post("/api/analyze/message", json={"text": text})


def test_suspicious_message_is_high_risk(client):
    r = post(client, SCAM)
    assert r.status_code == 200
    body = r.json()
    assert body["level"] == "High" and body["score"] >= 70
    assert "Creates urgency or pressure" in body["indicators"]
    assert "Requests sensitive information" in body["indicators"]
    assert body["urls"] == ["http://secure-bank-verify.xyz/login"]
    assert any(p.lower() == "urgent" for p in body["phrases"])
    assert body["recommendations"]


def test_normal_message_is_low_risk(client):
    body = post(client, "Hi, are we still meeting for lunch tomorrow at 1 pm?").json()
    assert body["level"] == "Low" and body["score"] < 35
    assert body["urls"] == [] and body["phrases"] == []


@pytest.mark.parametrize("text,label", [
    ("Act now or lose it", "Creates urgency or pressure"),
    ("Please confirm your password", "Asks you to verify account details"),
    ("Pay with a gift card", "Mentions unusual payment methods"),
    ("You have won a lottery", "Promises an unrealistic reward"),
    ("Send me your OTP", "Requests sensitive information"),
])
def test_each_rule_triggers(client, text, label):
    assert label in post(client, text).json()["indicators"]


def test_url_extraction_strips_trailing_punctuation(client):
    assert post(client, "Go to www.example.com.").json()["urls"] == ["www.example.com"]


def test_words_containing_otp_do_not_trigger(client):
    assert post(client, "We ate hotpot").json()["level"] == "Low"


@pytest.mark.parametrize("payload", [{"text": ""}, {"text": "   "}, {"text": "a" * 5001}, {}, {"text": 123}])
def test_invalid_input_is_rejected(client, payload):
    r = client.post("/api/analyze/message", json=payload)
    assert r.status_code == 422
    assert isinstance(r.json()["detail"], str)


def test_unexpected_errors_do_not_leak_details(client, monkeypatch):
    from app.api import routes

    def boom(_):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr(routes.message_analyzer, "analyze_message", boom)
    r = post(client, "hello")
    assert r.status_code == 500
    assert "secret" not in r.text
