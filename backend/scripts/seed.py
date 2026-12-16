"""Create tables and seed verified catalogue data.

Usage (from backend/):  .venv/bin/python -m scripts.seed
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.seed import seed_database  # noqa: E402


def main() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db, only_if_empty=False)
    print("Database seeded successfully.")


if __name__ == "__main__":
    main()