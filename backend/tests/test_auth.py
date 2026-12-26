def test_register_success(client):
    res = client.post("/api/auth/register", json={"username": "newuser", "email": "new@test.com", "password": "password123"})
    assert res.status_code == 200
    assert "access_token" in res.json()

def test_register_duplicate_email(client):
    client.post("/api/auth/register", json={"username": "user1", "email": "dup@test.com", "password": "password123"})
    res = client.post("/api/auth/register", json={"username": "user2", "email": "dup@test.com", "password": "password123"})
    assert res.status_code == 400

def test_register_duplicate_username(client):
    res = client.post("/api/auth/register", json={"username": "user1", "email": "dup2@test.com", "password": "password123"})
    assert res.status_code == 400

def test_login_success(client):
    res = client.post("/api/auth/login", data={"username": "new@test.com", "password": "password123"})
    assert res.status_code == 200

def test_login_wrong_password(client):
    res = client.post("/api/auth/login", data={"username": "new@test.com", "password": "wrong"})
    assert res.status_code == 400

def test_get_me_authenticated(client, auth_headers):
    res = client.get("/api/auth/me", headers=auth_headers)
    assert res.status_code == 200

def test_get_me_unauthenticated(client):
    res = client.get("/api/auth/me")
    assert res.status_code == 401
