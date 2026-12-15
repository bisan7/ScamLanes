
import os
from pathlib import Path

from dotenv import load_dotenv

from app.core.security import hash_password
from app.database.connection import SessionLocal
from app.database.init_db import init_db
from app.models import User


ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_FILE)


def create_admin():
    username = os.getenv("SCAMLENS_ADMIN_USERNAME")
    email = os.getenv("SCAMLENS_ADMIN_EMAIL")
    password = os.getenv("SCAMLENS_ADMIN_PASSWORD")

    if not username or not email or not password:
        raise RuntimeError("Admin environment variables are missing.")

    if len(password) < 12:
        raise RuntimeError("Admin password must contain at least 12 characters.")

    init_db()
    db = SessionLocal()

    try:
        email = email.lower()

        by_email = db.query(User).filter(User.email == email).first()
        by_username = db.query(User).filter(User.username == username).first()

        if by_email and by_username and by_email.id != by_username.id:
            raise RuntimeError(
                "Admin email and username belong to different accounts."
            )

        admin = by_email or by_username

        if admin:
            if admin.username != username:
                raise RuntimeError(
                    "Admin username conflicts with an existing account."
                )

            admin.email = email
            admin.hashed_password = hash_password(password)
            admin.role = "admin"
            admin.is_active = True
        else:
            admin = User(
                username=username,
                email=email,
                hashed_password=hash_password(password),
                role="admin",
                is_active=True,
            )
            db.add(admin)

        db.commit()
        print("Admin account created or updated successfully.")

    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
