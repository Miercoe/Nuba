import secrets
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..auth import get_user_by_email, hash_password, require_role
from ..config import settings
from ..database import get_session
from ..emails import send_email
from ..models import (
    AccessRequest,
    EmailLog,
    InternalNote,
    Inventory,
    InventoryStatus,
    Lead,
    Message,
    Proposal,
    RequestStatus,
    Role,
    User,
    VipTier,
    utcnow,
)
from ..schemas import NoteIn, ProposalIn, RequestUpdateIn

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_role(Role.admin))])


def _portal_url() -> str:
    origins = settings.cors_list
    base = origins[0] if origins and origins[0] != "*" else ""
    return f"{base}/login"


@router.get("/stats")
def stats(session: Session = Depends(get_session)) -> dict:
    rows = session.exec(select(AccessRequest)).all()
    by_status: dict[str, int] = {}
    for s in RequestStatus:
        by_status[s.value] = 0
    for r in rows:
        by_status[r.status.value] = by_status.get(r.status.value, 0) + 1
    vip = sum(1 for r in rows if r.vip_tier != VipTier.standard)
    return {
        "total": len(rows),
        "by_status": by_status,
        "vip": vip,
        "capacity": settings.request_capacity,
        "partners": len(session.exec(select(User).where(User.role == Role.partner)).all()),
        "inventory": len(session.exec(select(Inventory)).all()),
    }


@router.get("/requests")
def list_requests(
    q: Optional[str] = None,
    status: Optional[str] = None,
    vip: Optional[str] = None,
    session: Session = Depends(get_session),
) -> list[AccessRequest]:
    rows = session.exec(select(AccessRequest).order_by(AccessRequest.created_at.desc())).all()  # type: ignore[attr-defined]
    if q:
        ql = q.lower()
        rows = [
            r
            for r in rows
            if ql in r.full_name.lower()
            or ql in r.email.lower()
            or ql in r.destination.lower()
            or ql in (r.assigned_to or "").lower()
        ]
    if status:
        rows = [r for r in rows if r.status.value == status]
    if vip:
        rows = [r for r in rows if r.vip_tier.value == vip]
    return rows


@router.get("/requests/{request_id}")
def get_request(request_id: int, session: Session = Depends(get_session)) -> dict:
    req = session.get(AccessRequest, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    notes = session.exec(
        select(InternalNote).where(InternalNote.request_id == request_id).order_by(InternalNote.created_at)  # type: ignore[attr-defined]
    ).all()
    messages = session.exec(
        select(Message).where(Message.request_id == request_id).order_by(Message.created_at)  # type: ignore[attr-defined]
    ).all()
    proposals = session.exec(select(Proposal).where(Proposal.request_id == request_id)).all()
    return {"request": req, "notes": notes, "messages": messages, "proposals": proposals}


@router.patch("/requests/{request_id}")
def update_request(
    request_id: int, data: RequestUpdateIn, session: Session = Depends(get_session)
) -> dict:
    req = session.get(AccessRequest, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    previous = req.status
    generated_password: Optional[str] = None

    if data.status is not None:
        req.status = data.status
    if data.vip_tier is not None:
        req.vip_tier = data.vip_tier
    if data.assigned_to is not None:
        req.assigned_to = data.assigned_to
    if data.contacted is not None:
        req.contacted = data.contacted
    req.updated_at = utcnow()

    # On approval, provision a client account + portal access.
    if data.status == RequestStatus.approved and previous != RequestStatus.approved:
        existing = get_user_by_email(session, req.email)
        if not existing:
            generated_password = secrets.token_urlsafe(8)
            client = User(
                email=req.email,
                hashed_password=hash_password(generated_password),
                name=req.full_name,
                role=Role.client,
                vip_tier=req.vip_tier,
            )
            session.add(client)
            session.commit()
            session.refresh(client)
            req.client_user_id = client.id
        else:
            req.client_user_id = existing.id
        send_email(
            session,
            req.email,
            "application_approved",
            {"name": req.full_name, "portal_url": _portal_url()},
        )

    if data.status == RequestStatus.rejected and previous != RequestStatus.rejected:
        send_email(session, req.email, "application_rejected", {"name": req.full_name})
    if data.status == RequestStatus.waiting_list and previous != RequestStatus.waiting_list:
        send_email(session, req.email, "waitlist", {"name": req.full_name})
    if data.status == RequestStatus.confirmed and previous != RequestStatus.confirmed:
        send_email(session, req.email, "experience_confirmed", {"name": req.full_name})

    session.add(req)
    session.commit()
    session.refresh(req)
    return {"request": req, "generated_password": generated_password}


@router.post("/requests/{request_id}/notes")
def add_note(
    request_id: int,
    data: NoteIn,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.admin)),
) -> InternalNote:
    if not session.get(AccessRequest, request_id):
        raise HTTPException(status_code=404, detail="Request not found")
    note = InternalNote(request_id=request_id, author=user.name or user.email, body=data.body)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.post("/requests/{request_id}/messages")
def admin_message(
    request_id: int,
    data: NoteIn,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.admin)),
) -> Message:
    if not session.get(AccessRequest, request_id):
        raise HTTPException(status_code=404, detail="Request not found")
    msg = Message(
        request_id=request_id, sender_role=Role.admin, sender_name=user.name or "NUBA", body=data.body
    )
    session.add(msg)
    session.commit()
    session.refresh(msg)
    return msg


@router.post("/proposals")
def create_proposal(data: ProposalIn, session: Session = Depends(get_session)) -> Proposal:
    req = session.get(AccessRequest, data.request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    proposal = Proposal(
        request_id=data.request_id, title=data.title, summary=data.summary, price=data.price
    )
    session.add(proposal)
    session.commit()
    session.refresh(proposal)
    send_email(
        session,
        req.email,
        "proposal_ready",
        {"name": req.full_name, "proposal_title": data.title, "portal_url": _portal_url()},
    )
    return proposal


@router.get("/emails")
def list_emails(session: Session = Depends(get_session)) -> list[EmailLog]:
    return session.exec(select(EmailLog).order_by(EmailLog.created_at.desc())).all()  # type: ignore[attr-defined]


@router.get("/inventory")
def list_inventory(session: Session = Depends(get_session)) -> list[Inventory]:
    return session.exec(select(Inventory).order_by(Inventory.created_at.desc())).all()  # type: ignore[attr-defined]


@router.patch("/inventory/{inv_id}")
def update_inventory(
    inv_id: int, status: str, session: Session = Depends(get_session)
) -> Inventory:
    inv = session.get(Inventory, inv_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    inv.status = InventoryStatus(status)
    session.add(inv)
    session.commit()
    session.refresh(inv)
    return inv


@router.get("/team")
def team(session: Session = Depends(get_session)) -> list[dict]:
    admins = session.exec(select(User).where(User.role == Role.admin)).all()
    return [{"name": a.name or a.email, "email": a.email} for a in admins]
