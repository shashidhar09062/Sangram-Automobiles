"""Create tables and seed verified catalogue data.

Usage (from backend/):  .venv/bin/python -m scripts.seed [--reset-admin-password]
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.seed import seed_admin, seed_database  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset-admin-password", action="store_true")
    args = parser.parse_args()

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db, only_if_empty=False)
        if args.reset_admin_password:
            seed_admin(db, force_password=True)
    print("Database seeded successfully.")


if __name__ == "__main__":
    main()
