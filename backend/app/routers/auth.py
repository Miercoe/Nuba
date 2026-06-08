from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session

from ..auth import (
    create_access_token,
    get_current_user,
    get_user_by_email,
    hash_password,
    verify_password,
)
from ..database import get_session
from ..models import Role, User
from ..schemas import LoginIn, PartnerRegisterIn, TokenOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _token_response(user: User) -> TokenOut:
    return TokenOut(
        access_token=create_access_token(user),
        role=user.role,
        name=user.name,
        email=user.email,
        vip_tier=user.vip_tier,
    )


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, session: Session = Depends(get_session)) -> TokenOut:
    user = get_user_by_email(session, data.email)
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _token_response(user)


@router.post("/partner/register", response_model=TokenOut)
def register_partner(data: PartnerRegisterIn, session: Session = Depends(get_session)) -> TokenOut:
    if get_user_by_email(session, data.email):
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    user = User(
        email=data.email.lower(),
        hashed_password=hash_password(data.password),
        name=data.name,
        company=data.company,
        role=Role.partner,
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return _token_response(user)


@router.get("/me", response_model=TokenOut)
def me(user: User = Depends(get_current_user)) -> TokenOut:
    return _token_response(user)
