from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Role(str, Enum):
    admin = "admin"
    client = "client"
    partner = "partner"


class RequestStatus(str, Enum):
    new = "New"
    reviewing = "Reviewing"
    approved = "Approved"
    rejected = "Rejected"
    waiting_list = "Waiting List"
    confirmed = "Confirmed"
    completed = "Completed"


class VipTier(str, Enum):
    standard = "Standard"
    vip = "VIP"
    ultra_vip = "Ultra VIP"


class InventoryStatus(str, Enum):
    submitted = "Submitted"
    approved = "Approved"
    rejected = "Rejected"


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    name: str = ""
    role: Role = Role.client
    vip_tier: VipTier = VipTier.standard
    company: str = ""  # for partners
    created_at: datetime = Field(default_factory=utcnow)


class AccessRequest(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    full_name: str
    email: str = Field(index=True)
    phone: str = ""
    destination: str = ""
    date_from: str = ""
    date_to: str = ""
    guests: int = 1
    budget_range: str = ""
    services: str = ""  # comma-separated
    notes: str = ""
    attachment: str = ""  # stored filename

    status: RequestStatus = Field(default=RequestStatus.new, index=True)
    vip_tier: VipTier = VipTier.standard
    assigned_to: str = ""
    contacted: bool = False

    client_user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class InternalNote(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="accessrequest.id", index=True)
    author: str = ""
    body: str = ""
    created_at: datetime = Field(default_factory=utcnow)


class Message(SQLModel, table=True):
    """Chat between a client and NUBA, tied to an access request."""

    id: Optional[int] = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="accessrequest.id", index=True)
    sender_role: Role = Role.client
    sender_name: str = ""
    body: str = ""
    created_at: datetime = Field(default_factory=utcnow)


class Proposal(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="accessrequest.id", index=True)
    title: str = ""
    summary: str = ""
    price: str = ""
    status: str = "Sent"  # Sent / Confirmed / Declined
    created_at: datetime = Field(default_factory=utcnow)


class Document(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="accessrequest.id", index=True)
    filename: str = ""
    stored_name: str = ""
    uploaded_by: str = ""
    created_at: datetime = Field(default_factory=utcnow)


class Inventory(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    partner_id: int = Field(foreign_key="user.id", index=True)
    kind: str = "Villa"  # Villa / Yacht / Event / Experience
    title: str = ""
    destination: str = ""
    description: str = ""
    price: str = ""
    status: InventoryStatus = InventoryStatus.submitted
    created_at: datetime = Field(default_factory=utcnow)


class Lead(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    partner_id: int = Field(foreign_key="user.id", index=True)
    request_id: Optional[int] = Field(default=None, foreign_key="accessrequest.id")
    title: str = ""
    destination: str = ""
    status: str = "Open"  # Open / Won / Lost
    commission: str = ""
    created_at: datetime = Field(default_factory=utcnow)


class EmailLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    to_email: str = ""
    subject: str = ""
    template: str = ""
    body: str = ""
    delivered: bool = False
    created_at: datetime = Field(default_factory=utcnow)
