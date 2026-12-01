import socket

import pytest


def post(client, url):
    return client.post("/api/analyze/url", json={"url": url})


def test_http_is_riskier_than_https(client):
    http = post(client, "http://example.com").json()
    https = post(client, "https://example.com").json()
    assert "Does not use a secure HTTPS connection" in http["indicators"]
    assert "Does not use a secure HTTPS connection" not in https["indicators"]
    assert http["score"] > https["score"]


def test_clean_https_url_is_low_but_never_called_safe(client):
    body = post(client, "https://example.com").json()
    assert body["level"] == "Low"
    assert "does not guarantee" in " ".join(body["recommendations"]).lower()


def test_example_from_specification(client):
    body = post(client, "http://secure-login-example.xyz").json()
    assert body["score"] == 65 and body["level"] == "Medium"


def test_ip_address_host(client):
    body = post(client, "http://192.168.1.10/login").json()
    assert "Uses an IP address instead of a domain name" in body["indicators"]
    assert body["level"] == "High"


def test_sensitive_keywords(client):
    body = post(client, "https://my-bank.com/verify/wallet").json()
    assert "Contains sensitive keywords (login, verify, bank...)" in body["indicators"]


def test_at_symbol_shortener_and_length(client):
    assert any("@" in i for i in post(client, "https://paypal.com@evil.top/x").json()["indicators"])
    assert any("shortener" in i for i in post(client, "https://bit.ly/abc").json()["indicators"])
    long_url = "https://example.com/" + "a" * 80
    assert "Unusually long URL" in post(client, long_url).json()["indicators"]


def test_details_structure(client):
    details = post(client, "https://example.com").json()["details"]
    labels = {d["label"]: d["value"] for d in details}
    assert labels["Protocol"] == "HTTPS" and labels["Domain age"] == "Not checked"


@pytest.mark.parametrize("bad", ["", "   ", "not a url", "javascript:alert(1)", "ftp://example.com",
                                 "http://", "http://localhost", "x" * 3000])
def test_invalid_urls_are_rejected(client, bad):
    r = post(client, bad)
    assert r.status_code == 422
    assert isinstance(r.json()["detail"], str)


def test_url_is_never_contacted(client, monkeypatch):
    def no_network(*args, **kwargs):
        raise AssertionError("network access attempted")

    monkeypatch.setattr(socket, "getaddrinfo", no_network)  # DNS lookups
    monkeypatch.setattr(socket, "create_connection", no_network)  # urllib / http.client
    assert post(client, "http://secure-login-example.xyz").status_code == 200
