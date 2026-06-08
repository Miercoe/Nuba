import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlmodel import Session, select

from ..config import settings
from ..database import get_session
from ..emails import send_email
from ..models import AccessRequest, RequestStatus
from ..schemas import AccessRequestIn

router = APIRouter(prefix="/api/requests", tags=["requests"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


def _at_capacity(session: Session) -> bool:
    pending = session.exec(
        select(AccessRequest).where(
            AccessRequest.status.in_([RequestStatus.new, RequestStatus.reviewing])  # type: ignore[attr-defined]
        )
    ).all()
    return len(pending) >= settings.request_capacity


@router.post("", status_code=201)
async def create_request(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    destination: str = Form(""),
    date_from: str = Form(""),
    date_to: str = Form(""),
    guests: int = Form(1),
    budget_range: str = Form(""),
    services: str = Form(""),
    notes: str = Form(""),
    attachment: UploadFile | None = File(None),
    session: Session = Depends(get_session),
) -> dict:
    stored_name = ""
    if attachment is not None and attachment.filename:
        stored_name = f"{uuid.uuid4().hex}_{attachment.filename}"
        (UPLOAD_DIR / stored_name).write_bytes(await attachment.read())

    waitlisted = _at_capacity(session)
    req = AccessRequest(
        full_name=full_name,
        email=email.lower(),
        phone=phone,
        destination=destination,
        date_from=date_from,
        date_to=date_to,
        guests=guests,
        budget_range=budget_range,
        services=services,
        notes=notes,
        attachment=stored_name,
        status=RequestStatus.waiting_list if waitlisted else RequestStatus.new,
    )
    session.add(req)
    session.commit()
    session.refresh(req)

    send_email(
        session,
        req.email,
        "waitlist" if waitlisted else "application_received",
        {"name": req.full_name},
    )
    return {"id": req.id, "status": req.status, "waitlisted": waitlisted}


@router.post("/json", status_code=201)
def create_request_json(data: AccessRequestIn, session: Session = Depends(get_session)) -> dict:
    waitlisted = _at_capacity(session)
    req = AccessRequest(
        full_name=data.full_name,
        email=data.email.lower(),
        phone=data.phone,
        destination=data.destination,
        date_from=data.date_from,
        date_to=data.date_to,
        guests=data.guests,
        budget_range=data.budget_range,
        services=", ".join(data.services),
        notes=data.notes,
        status=RequestStatus.waiting_list if waitlisted else RequestStatus.new,
    )
    session.add(req)
    session.commit()
    session.refresh(req)
    send_email(
        session,
        req.email,
        "waitlist" if waitlisted else "application_received",
        {"name": req.full_name},
    )
    return {"id": req.id, "status": req.status, "waitlisted": waitlisted}
