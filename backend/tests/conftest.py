import os

os.environ["DATABASE_URL"] = "postgresql+psycopg://proof:proof@127.0.0.1:5432/proof_test"
os.environ["SECRET_KEY"] = "test-only-secret-key-with-at-least-32-characters"
os.environ["CORS_ORIGINS"] = "http://testserver"

import pytest
from fastapi.testclient import TestClient

from app.db import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def clean_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client
