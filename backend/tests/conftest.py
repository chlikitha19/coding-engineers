import pytest
import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, get_db
from app.services.auth_service import hash_password
# Import all models so they register with Base.metadata before create_all
import app.models  # noqa: F401
from app.models.user import User
from app.main import app

TEST_DB_PATH = "./test.db"
SQLALCHEMY_DATABASE_URL = f"sqlite:///{TEST_DB_PATH}"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    """Create all tables once for the entire test session."""
    # Remove stale test DB if present
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    Base.metadata.create_all(bind=engine)
    # Override the DB dependency globally for all tests
    app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)
    app.dependency_overrides.clear()
    try:
      if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    except PermissionError:
      pass


@pytest.fixture(scope="module")
def test_db():
    db = TestingSessionLocal()
    yield db
    db.close()


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="module")
def auth_headers(client):
    user_data = {"username": "testuser", "email": "test@test.com", "password": "password123"}
    client.post("/api/auth/register", json=user_data)
    res = client.post("/api/auth/login", data={"username": "test@test.com", "password": "password123"})
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="module")
def admin_headers(client, test_db):
    user = User(username="adminuser", email="admin@test.com", password_hash=hash_password("admin123"), role="admin")
    test_db.add(user)
    test_db.commit()
    res = client.post("/api/auth/login", data={"username": "admin@test.com", "password": "admin123"})
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
