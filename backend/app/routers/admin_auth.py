from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import COOKIE_NAME, get_current_admin
from ..models import AdminUser
from ..rate_limit import client_ip, limiter
from ..schemas import LoginIn
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/v1/admin/auth", tags=["admin-auth"])

# Used to equalise timing when the email does not exist.
_DUMMY_HASH = hash_password("dummy-password-not-used-anywhere")


def _user_dict(user: AdminUser) -> dict:
    return {"id": user.id, "email": user.email, "name": user.name}


@router.post("/login")
def login(payload: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)) -> dict:
    ip = client_ip(request)
    limiter.check(f"login:{ip}", settings.login_rate_limit, settings.login_rate_window_seconds)

    user = db.scalar(select(AdminUser).where(AdminUser.email == payload.email.lower()))
    if not user:
        verify_password(payload.password, _DUMMY_HASH)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    if not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(str(user.id))
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
    )
    return {"user": _user_dict(user)}


@router.post("/logout")
def logout(response: Response) -> dict:
    response.delete_cookie(key=COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(user: AdminUser = Depends(get_current_admin)) -> dict:
    return {"user": _user_dict(user)}
