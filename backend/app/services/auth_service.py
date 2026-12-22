
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models import User
from app.schemas.auth import RegisterRequest


def register_user(payload: RegisterRequest, db: Session) -> User:
    email = str(payload.email).lower()

    existing_user = db.query(User).filter(
        or_(
            User.email == email,
            User.username == payload.username
        )
    ).first()

    if existing_user:
        raise ValueError("Username or email is already registered.")

    user = User(
        username=payload.username,
        email=email,
        hashed_password=hash_password(payload.password),
        role="user",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def authenticate_user(email: str, password: str, db: Session):
    user = db.query(User).filter(
        User.email == email.lower()
    ).first()

    if not user or not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user
