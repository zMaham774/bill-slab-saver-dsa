from fastapi import APIRouter, Depends, HTTPException, Request

from app.core import config
from app.routers.auth import get_auth
from app.schemas import ApplianceIn, LimitIn, TurnOnRequests
from app.services.planner_service import PlannerError, PlannerService

router = APIRouter(prefix="/api/planner", tags=["planner"])


def get_planner(request: Request) -> PlannerService:
    return request.app.state.planner


def user_id(request: Request) -> int:
    user = get_auth(request).current_user(request.cookies.get(config.SESSION_COOKIE))
    if not user:
        raise HTTPException(401, "You are not logged in. Refresh the page and log in again.")
    return user["id"]


def _run(action, *args):
    try:
        return action(*args)
    except PlannerError as problem:
        raise HTTPException(400, str(problem))


@router.get("")
def read(uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return planner.state(uid)


@router.put("/limit")
def set_limit(data: LimitIn, uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.set_limit, uid, data.monthly_units)


@router.post("/appliances", status_code=201)
def add(data: ApplianceIn, uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.add, uid, data.model_dump())


@router.put("/appliances/{appliance_id}")
def update(appliance_id: int, data: ApplianceIn, uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.update, uid, appliance_id, data.model_dump())


@router.delete("/appliances/{appliance_id}")
def remove(appliance_id: int, uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.remove, uid, appliance_id)


@router.post("/undo")
def undo(uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.undo, uid)


@router.post("/requests")
def check_requests(data: TurnOnRequests, uid: int = Depends(user_id), planner: PlannerService = Depends(get_planner)):
    return _run(planner.check_requests, uid, [item.model_dump() for item in data.requests])
