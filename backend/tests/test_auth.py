def register(client, email="person@example.com", password="correct-horse-battery"):
    return client.post(
        "/api/auth/register",
        json={"email": email, "password": password},
    )


def test_registration_session_logout_and_login(client):
    response = register(client)
    assert response.status_code == 201
    assert response.json()["email"] == "person@example.com"
    assert client.get("/api/auth/me").status_code == 200

    assert client.post("/api/auth/logout").status_code == 204
    assert client.get("/api/auth/me").status_code == 401

    response = client.post(
        "/api/auth/login",
        json={"email": "person@example.com", "password": "correct-horse-battery"},
    )
    assert response.status_code == 200
    assert client.get("/api/auth/me").status_code == 200


def test_duplicate_email_and_invalid_credentials_are_rejected(client):
    assert register(client).status_code == 201
    assert register(client).status_code == 409

    client.post("/api/auth/logout")
    response = client.post(
        "/api/auth/login",
        json={"email": "person@example.com", "password": "wrong-password"},
    )
    assert response.status_code == 401


def test_password_and_email_are_validated(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "short"},
    )
    assert response.status_code == 422
