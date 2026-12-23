def login_headers(client, email="nour@example.com"):
    client.post("/api/auth/register",
                json={"username": email.split("@")[0], "email": email, "password": "password123"})
    r = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_server_ignores_score_sent_by_browser(client):
    forged = {"scan_type": "url", "input_data": "http://paypa1.com/login",
              "risk_score": 0, "risk_level": "Low", "result_json": "{}"}
    saved = client.post("/api/scans/", json=forged, headers=login_headers(client)).json()
    assert saved["risk_level"] == "High" and saved["risk_score"] >= 70


def test_threats_do_not_expose_reporter(client, db_session):
    from app.models import Report

    headers = login_headers(client)
    db_session.add(Report(user_id=1, report_type="url", content="http://bad.xyz", status="Confirmed"))
    db_session.commit()
    threats = client.get("/api/threats/", headers=headers).json()
    assert threats and "user_id" not in threats[0]


def test_repeated_wrong_passwords_are_blocked(client):
    body = {"email": "locked@example.com", "password": "wrong-password"}
    codes = [client.post("/api/auth/login", json=body).status_code for _ in range(6)]
    assert codes == [401] * 5 + [429]
