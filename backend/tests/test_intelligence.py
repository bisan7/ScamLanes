from app.core.security import hash_password
from app.models import User, Report


def register_user(client, username, email):
    response = client.post(
        "/api/auth/register",
        json={
            "username": username,
            "email": email,
            "password": "SecurePassword123!",
        },
    )
    assert response.status_code == 201
    return response.json()


def login_user(client, email):
    response = client.post(
        "/api/auth/login",
        json={
            "email": email,
            "password": "SecurePassword123!",
        },
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_user_can_register_and_login(client):
    register_user(client, "testuser", "user@example.com")

    token = login_user(client, "user@example.com")

    response = client.get(
        "/api/auth/me",
        headers=auth_headers(token),
    )

    assert response.status_code == 200
    assert response.json()["email"] == "user@example.com"
    assert response.json()["role"] == "user"
    assert "hashed_password" not in response.json()


def test_user_can_submit_and_view_own_report(client):
    register_user(client, "reportuser", "report@example.com")
    token = login_user(client, "report@example.com")

    headers = auth_headers(token)

    create_response = client.post(
        "/api/reports/",
        headers=headers,
        json={
            "report_type": "url",
            "content": "https://suspicious-example.com/login",
            "description": "Suspicious login page",
        },
    )

    assert create_response.status_code == 201
    assert create_response.json()["status"] == "Pending"

    reports_response = client.get(
        "/api/reports/my",
        headers=headers,
    )

    assert reports_response.status_code == 200
    assert len(reports_response.json()) == 1
    assert reports_response.json()[0]["content"] == (
        "https://suspicious-example.com/login"
    )


def test_user_cannot_access_admin_reports(client):
    register_user(client, "normaluser", "normal@example.com")
    token = login_user(client, "normal@example.com")

    response = client.get(
        "/api/reports/",
        headers=auth_headers(token),
    )

    assert response.status_code == 403


def test_user_cannot_review_reports(client):
    register_user(client, "reviewuser", "review@example.com")
    token = login_user(client, "review@example.com")

    response = client.patch(
        "/api/reports/1/review",
        headers=auth_headers(token),
        json={
            "status": "Confirmed",
            "admin_note": "Reviewed",
        },
    )

    assert response.status_code == 403


def test_reports_require_authentication(client):
    response = client.get("/api/reports/my")

    assert response.status_code == 401


def create_test_report(db_session, user_id, content, report_status):
    report = Report(
        user_id=user_id,
        report_type="url",
        content=content,
        description="Suspicious login verification page",
        status=report_status,
    )
    db_session.add(report)
    db_session.commit()
    db_session.refresh(report)
    return report


def test_user_only_sees_confirmed_matches(client, db_session):
    register_user(client, "matchuser", "match@example.com")
    token = login_user(client, "match@example.com")
    headers = auth_headers(token)

    user = db_session.query(User).filter_by(
        email="match@example.com"
    ).first()

    target = create_test_report(
        db_session,
        user.id,
        "https://shared-domain.example/login",
        "Pending",
    )

    create_test_report(
        db_session,
        user.id,
        "https://shared-domain.example/verify",
        "Confirmed",
    )

    create_test_report(
        db_session,
        user.id,
        "https://shared-domain.example/security",
        "Pending",
    )

    create_test_report(
        db_session,
        user.id,
        "https://shared-domain.example/account",
        "Rejected",
    )

    response = client.get(
        f"/api/intelligence/matches/{target.id}",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_matches"] == 1
    assert data["matches"][0]["status"] == "Confirmed"


def test_admin_can_see_all_match_statuses(client, db_session):
    register_user(client, "owneruser", "owner@example.com")

    owner = db_session.query(User).filter_by(
        email="owner@example.com"
    ).first()

    target = create_test_report(
        db_session,
        owner.id,
        "https://admin-match.example/login",
        "Pending",
    )

    create_test_report(
        db_session,
        owner.id,
        "https://admin-match.example/verify",
        "Confirmed",
    )

    create_test_report(
        db_session,
        owner.id,
        "https://admin-match.example/security",
        "Pending",
    )

    create_test_report(
        db_session,
        owner.id,
        "https://admin-match.example/account",
        "Rejected",
    )

    admin = User(
        username="testadmin",
        email="admin@example.com",
        hashed_password=hash_password("SecurePassword123!"),
        role="admin",
        is_active=True,
    )

    db_session.add(admin)
    db_session.commit()

    admin_token = login_user(client, "admin@example.com")

    response = client.get(
        f"/api/intelligence/matches/{target.id}",
        headers=auth_headers(admin_token),
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_matches"] == 3

    statuses = {
        match["status"]
        for match in data["matches"]
    }

    assert statuses == {"Confirmed", "Pending", "Rejected"}


def test_intelligence_returns_404_for_missing_report(client):
    register_user(client, "missinguser", "missing@example.com")
    token = login_user(client, "missing@example.com")

    response = client.get(
        "/api/intelligence/matches/999999",
        headers=auth_headers(token),
    )

    assert response.status_code == 404


def test_user_cannot_analyze_another_users_report(client, db_session):
    register_user(client, "firstuser", "first@example.com")
    register_user(client, "seconduser", "second@example.com")

    first_user = db_session.query(User).filter_by(
        email="first@example.com"
    ).first()

    target = create_test_report(
        db_session,
        first_user.id,
        "https://private-match.example/login",
        "Confirmed",
    )

    second_token = login_user(client, "second@example.com")

    response = client.get(
        f"/api/intelligence/matches/{target.id}",
        headers=auth_headers(second_token),
    )

    assert response.status_code == 403
