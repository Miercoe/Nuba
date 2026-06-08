from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from ..auth import require_role
from ..database import get_session
from ..models import Inventory, Lead, Role, User
from ..schemas import InventoryIn

router = APIRouter(
    prefix="/api/partner", tags=["partner"], dependencies=[Depends(require_role(Role.partner))]
)


@router.get("/overview")
def overview(
    session: Session = Depends(get_session), user: User = Depends(require_role(Role.partner))
) -> dict:
    inventory = session.exec(
        select(Inventory).where(Inventory.partner_id == user.id).order_by(Inventory.created_at.desc())  # type: ignore[attr-defined]
    ).all()
    leads = session.exec(
        select(Lead).where(Lead.partner_id == user.id).order_by(Lead.created_at.desc())  # type: ignore[attr-defined]
    ).all()
    return {
        "user": {"name": user.name, "company": user.company, "email": user.email},
        "inventory": inventory,
        "leads": leads,
    }


@router.post("/inventory")
def submit_inventory(
    data: InventoryIn,
    session: Session = Depends(get_session),
    user: User = Depends(require_role(Role.partner)),
) -> Inventory:
    inv = Inventory(
        partner_id=user.id,
        kind=data.kind,
        title=data.title,
        destination=data.destination,
        description=data.description,
        price=data.price,
    )
    session.add(inv)
    session.commit()
    session.refresh(inv)
    return inv
