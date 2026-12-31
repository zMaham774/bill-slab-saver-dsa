from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db.database import init_db
from app.repositories.user_repository import UserRepository
from app.routers import alerts, auth, history, planner, wiring
from app.services.auth_service import AuthService
from app.services.planner_service import PlannerService


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    app.state.auth = AuthService(UserRepository())
    app.state.planner = PlannerService()
    yield


app = FastAPI(title="Bill Slab Saver API", lifespan=lifespan)
app.include_router(alerts.router)
app.include_router(auth.router)
app.include_router(planner.router)
app.include_router(wiring.router)
app.include_router(history.router)