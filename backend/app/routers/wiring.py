from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.routers.planner import user_id
from app.services.wiring_service import build_wiring

router = APIRouter(prefix="/api/wiring", tags=["wiring"])


class Room(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    cost: float = Field(ge=0)


class WiringIn(BaseModel):
    rooms: list[Room] = Field(max_length=50)
    solar_on: bool
    peak_hours: bool
    solar_cost: float = Field(ge=0)
    grid_cost: float = Field(ge=0)
    peak_cost: float = Field(ge=0)


@router.post("")
def wiring(data: WiringIn, uid: int = Depends(user_id)):
    try:
        return build_wiring(**data.model_dump())
    except ValueError as problem:
        raise HTTPException(400, str(problem))