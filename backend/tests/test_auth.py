USER = {"username": "sara", "email": "sara@example.com", "password": "password123"}


def test_duplicate_email_with_different_case_is_rejected(client):
    assert client.post("/api/auth/register", json=USER).status_code == 201
    second = {**USER, "username": "sara2", "email": "SARA@example.com"}
    assert client.post("/api/auth/register", json=second).status_code == 409


def test_saved_scan_time_includes_timezone(client):
    client.post("/api/auth/register", json=USER)
    login = client.post("/api/auth/login", json={"email": USER["email"], "password": USER["password"]})
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    scan = {"scan_type": "url", "input_data": "https://example.com", "risk_score": 5,
            "risk_level": "Low", "result_json": "{}"}
    client.post("/api/scans/", json=scan, headers=headers)
    created = client.get("/api/scans/", headers=headers).json()[0]["created_at"]
    assert created.endswith(("Z", "+00:00"))
