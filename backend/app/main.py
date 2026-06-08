from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from .auth import hash_password
from .config import settings
from .database import engine, init_db
from .models import Inventory, Lead, Role, User
from .routers import admin, auth, partner, portal, requests


def seed() -> None:
    with Session(engine) as session:
        admin_user = session.exec(select(User).where(User.email == settings.admin_email.lower())).first()
        if not admin_user:
            session.add(
                User(
                    email=settings.admin_email.lower(),
                    hashed_password=hash_password(settings.admin_password),
                    name=settings.admin_name,
                    role=Role.admin,
                )
            )
            session.commit()

        # Seed a demo partner with inventory + a lead so the partner portal isn't empty.
        partner_user = session.exec(select(User).where(User.email == "partner@nuba.world")).first()
        if not partner_user:
            partner_user = User(
                email="partner@nuba.world",
                hashed_password=hash_password("nuba-partner"),
                name="Costa Estates",
                company="Costa Estates",
                role=Role.partner,
            )
            session.add(partner_user)
            session.commit()
            session.refresh(partner_user)
            session.add_all(
                [
                    Inventory(
                        partner_id=partner_user.id,
                        kind="Villa",
                        title="Villa Sierra Blanca",
                        destination="Marbella",
                        description="Seven-bedroom cliffside estate with private infinity pool and staff.",
                        price="€18,000 / night",
                    ),
                    Inventory(
                        partner_id=partner_user.id,
                        kind="Yacht",
                        title="M/Y Aurora — 50m",
                        destination="Ibiza",
                        description="50m superyacht, crew of 9, available for weekly charter.",
                        price="€280,000 / week",
                    ),
                ]
            )
            session.add(
                Lead(
                    partner_id=partner_user.id,
                    title="Summer villa enquiry — 8 guests",
                    destination="Marbella",
                    status="Open",
                    commission="10%",
                )
            )
            session.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed()
    yield


app = FastAPI(title="NUBA Private Access API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(requests.router)
app.include_router(admin.router)
app.include_router(portal.router)
app.include_router(partner.router)


@app.get("/")
def root() -> dict:
    return {"name": "NUBA Private Access API", "status": "operational"}


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
