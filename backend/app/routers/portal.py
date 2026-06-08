import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlmodel import Session, select

from ..auth import require_role
from ..database import get_session
from ..emails import send_email
from ..models import (
    AccessRequest,
    Document,
    Message,
    Proposal,
    RequestStatus,
    Role,
    User,
)
from ..schemas import MessageIn

router = APIRouter(prefix="/api/portal", tags=["portal"], dependencies=[Depends(require_role(Role.client))])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


def _client_requests(session: Session, user: User) -> list[AccessRequest]:
    return session.exec(
        select(AccessRequest).where(
            (AccessRequest.client_user_id == user.id) | (AccessRequest.email == user.email)
        )
    ).all()


def _owned_or_404(session: Session, user: User, request_id: int) -> AccessRequest:
    req = session.get(AccessRequest, request_id)
    if not req or (req.client_user_id != user.id and req.email != user.email):
        raise HTTPException(status_code=404, detail="Request not found")
    return req


@router.get("/overview")
def overview(
    session: Session = Depends(get_session), user: User = Depends(require_role(Role.client))
) -> dict:
    reqs = _client_requests(session, user)
    return {
        "user": {"name": user.name, "email": user.email, "vip_tier": user.vip_tier},
        "requests": reqs,
    }


@router.get("/requests/{request_id}")
def request_detail(
    request_id: int,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.client)),
) -> dict:
    req = _owned_or_404(session, user, request_id)
    messages = session.exec(
        select(Message).where(Message.request_id == request_id).order_by(Message.created_at)  # type: ignore[attr-defined]
    ).all()
    proposals = session.exec(select(Proposal).where(Proposal.request_id == request_id)).all()
    documents = session.exec(select(Document).where(Document.request_id == request_id)).all()
    return {"request": req, "messages": messages, "proposals": proposals, "documents": documents}


@router.post("/requests/{request_id}/messages")
def send_message(
    request_id: int,
    data: MessageIn,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.client)),
) -> Message:
    _owned_or_404(session, user, request_id)
    msg = Message(
        request_id=request_id, sender_role=Role.client, sender_name=user.name, body=data.body
    )
    session.add(msg)
    session.commit()
    session.refresh(msg)
    return msg


@router.post("/requests/{request_id}/documents")
async def upload_document(
    request_id: int,
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.client)),
) -> Document:
    _owned_or_404(session, user, request_id)
    stored = f"{uuid.uuid4().hex}_{file.filename}"
    (UPLOAD_DIR / stored).write_bytes(await file.read())
    doc = Document(
        request_id=request_id,
        filename=file.filename or stored,
        stored_name=stored,
        uploaded_by=user.name or user.email,
    )
    session.add(doc)
    session.commit()
    session.refresh(doc)
    return doc


@router.get("/documents/{doc_id}")
def download_document(
    doc_id: int,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.client)),
) -> FileResponse:
    doc = session.get(Document, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    _owned_or_404(session, user, doc.request_id)
    return FileResponse(UPLOAD_DIR / doc.stored_name, filename=doc.filename)


@router.post("/proposals/{proposal_id}/confirm")
def confirm_proposal(
    proposal_id: int,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.client)),
) -> Proposal:
    proposal = session.get(Proposal, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    req = _owned_or_404(session, user, proposal.request_id)
    proposal.status = "Confirmed"
    req.status = RequestStatus.confirmed
    session.add(proposal)
    session.add(req)
    session.commit()
    session.refresh(proposal)
    send_email(session, req.email, "experience_confirmed", {"name": req.full_name})
    return proposal
