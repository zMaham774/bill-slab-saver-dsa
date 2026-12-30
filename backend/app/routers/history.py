from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.repositories import bill_repository
from app.routers.planner import user_id
from app.services.history_service import history_for

router = APIRouter(prefix="/api/history", tags=["history"])

MONTH = r"^\d{4}-(0[1-9]|1[0-2])$"  # for example 2026-11


class BillIn(BaseModel):
    month: str = Field(pattern=MONTH)
    units: int = Field(ge=0, le=100000)
    amount: float = Field(ge=0, le=10_000_000)


@router.get("")
def read(uid: int = Depends(user_id)):
    return history_for(uid)


@router.put("")
def save(data: BillIn, uid: int = Depends(user_id)):
    bill_repository.save(uid, data.month, data.units, data.amount)
    return history_for(uid)


@router.delete("/{month}")
def remove(month: str, uid: int = Depends(user_id)):
    bill_repository.remove(uid, month)
    return history_for(uid)