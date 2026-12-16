import os
import sys
from pathlib import Path

# Configure the test environment BEFORE importing the application.
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))
TEST_UPLOADS = Path(__file__).resolve().parent / "_uploads"
TEST_UPLOADS.mkdir(exist_ok=True)

os.environ.setdefault(
    "SAGRAM_DATABASE_URL",
    "postgresql+psycopg://sangram:sangram_dev_password@127.0.0.1:55432/sangram_test",
)
os.environ["SAGRAM_ENVIRONMENT"] = "test"
os.environ["SAGRAM_AUTO_SEED"] = "true"
os.environ["SAGRAM_RATE_LIMIT_ENABLED"] = "false"
os.environ["SAGRAM_UPLOAD_DIR"] = str(TEST_UPLOADS)
os.environ["SAGRAM_ADMIN_EMAIL"] = "admin@sangramautomobiles.in"
os.environ["SAGRAM_ADMIN_PASSWORD"] = "SangramAdmin@2026"
os.environ["SAGRAM_COOKIE_SECURE"] = "false"
os.environ["SAGRAM_CORS_ORIGINS"] = "http://localhost:3000"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.rate_limit import limiter  # noqa: E402
from app.seed import seed_database  # noqa: E402

ADMIN_EMAIL = "admin@sangramautomobiles.in"
ADMIN_PASSWORD = "SangramAdmin@2026"


@pytest.fixture(scope="session", autouse=True)
def _prepare_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db, only_if_empty=False)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(autouse=True)
def _clean_state():
    limiter.reset()
    with engine.begin() as conn:
        conn.execute(
            text(
                "TRUNCATE TABLE enquiry_notes, enquiries, product_images, gallery_images, "
                "products, categories, admin_users RESTART IDENTITY CASCADE"
            )
        )
    with SessionLocal() as db:
        seed_database(db, only_if_empty=False)
    yield
    limiter.reset()


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def admin_client(client):
    r = client.post(
        "/api/v1/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    assert r.status_code == 200, r.text
    return client


@pytest.fixture()
def sample_enquiry():
    return {
        "name": "Ramesh Patil",
        "phone": "+91 98765 43210",
        "email": "ramesh@example.com",
        "state": "Maharashtra",
        "city": "Jat",
        "product_slug": "tractor-trolley",
        "quantity": 2,
        "message": "Please share the quotation and delivery details for two trolleys.",
    }
