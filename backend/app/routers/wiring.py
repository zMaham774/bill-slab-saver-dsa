from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.repositories import wiring_repository
from app.routers.planner import user_id
from app.services.wiring_service import build_wiring

router = APIRouter(prefix="/api/wiring", tags=["wiring"])


class Room(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    length: float = Field(ge=0)


class Link(BaseModel):
    # "from" is a reserved word in Python, so we use an alias.
    start: str = Field(alias="from")
    end: str = Field(alias="to")
    length: float = Field(ge=0)


class WiringIn(BaseModel):
    rooms: list[Room] = Field(max_length=50)
    solar_on: bool
    peak_hours: bool
    solar_length: float = Field(ge=0)
    grid_length: float = Field(ge=0)
    solar_rate: float = Field(ge=0)
    grid_rate: float = Field(ge=0)
    peak_rate: float = Field(ge=0)
    links: list[Link] = Field(default=[], max_length=200)


class SavedForm(BaseModel):
    """The Solar page's boxes, stored exactly as the page holds them."""
    rooms: list[dict] = Field(max_length=50)
    links: list[dict] = Field(max_length=200)
    form: dict


@router.post("")
def wiring(data: WiringIn, uid: int = Depends(user_id)):
    try:
        return build_wiring(**data.model_dump(by_alias=True))
    except ValueError as problem:
        raise HTTPException(400, str(problem))


@router.get("/saved")
def read_saved(uid: int = Depends(user_id)):
    return wiring_repository.load(uid)


@router.put("/saved")
def save(data: SavedForm, uid: int = Depends(user_id)):
    wiring_repository.save(uid, data.model_dump())
    return {"saved": True}