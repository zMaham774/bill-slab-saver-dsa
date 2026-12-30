from fastapi import APIRouter, Depends, HTTPException, Query

from app.routers.planner import user_id
from app.services.alert_service import alerts_for

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.get("")
def read(low: float = Query(0, ge=0), high: float = Query(1_000_000, ge=0),
         uid: int = Depends(user_id)):
    try:
        return alerts_for(uid, low, high)
    except ValueError as problem:
        raise HTTPException(400, str(problem))