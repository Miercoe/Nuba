from typing import Optional

from pydantic import BaseModel

from .models import RequestStatus, Role, VipTier


# ---- Auth ----
class LoginIn(BaseModel):
    email: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Role
    name: str
    email: str
    vip_tier: VipTier


class PartnerRegisterIn(BaseModel):
    name: str
    email: str
    password: str
    company: str = ""


# ---- Access requests ----
class AccessRequestIn(BaseModel):
    full_name: str
    email: str
    phone: str = ""
    destination: str = ""
    date_from: str = ""
    date_to: str = ""
    guests: int = 1
    budget_range: str = ""
    services: list[str] = []
    notes: str = ""


class RequestUpdateIn(BaseModel):
    status: Optional[RequestStatus] = None
    vip_tier: Optional[VipTier] = None
    assigned_to: Optional[str] = None
    contacted: Optional[bool] = None


class NoteIn(BaseModel):
    body: str


class MessageIn(BaseModel):
    body: str


class ProposalIn(BaseModel):
    request_id: int
    title: str
    summary: str = ""
    price: str = ""


class InventoryIn(BaseModel):
    kind: str
    title: str
    destination: str = ""
    description: str = ""
    price: str = ""
