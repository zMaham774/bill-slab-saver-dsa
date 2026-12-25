from fastapi import APIRouter, Depends, HTTPException, Request, Response

from app.core import config
from app.repositories.user_repository import EmailTaken
from app.schemas import Credentials, SignUp, UserOut
from app.services.auth_service import AuthService, InvalidCredentials

router = APIRouter(prefix="/api/auth", tags=["auth"])


def get_auth(request: Request) -> AuthService:
    return request.app.state.auth


def _set_cookie(response: Response, token: str):
    response.set_cookie(
        config.SESSION_COOKIE, token, max_age=config.SESSION_SECONDS,
        httponly=True, samesite="lax", secure=config.COOKIE_SECURE,
    )


@router.post("/signup", response_model=UserOut, status_code=201)
def sign_up(data: SignUp, response: Response, auth: AuthService = Depends(get_auth)):
    try:
        user = auth.sign_up(data.name, data.email, data.password)
    except EmailTaken:
        raise HTTPException(409, "An account with this email already exists. Log in instead.")
    _set_cookie(response, auth.start_session(user["id"]))
    return user


@router.post("/login", response_model=UserOut)
def log_in(data: Credentials, response: Response, auth: AuthService = Depends(get_auth)):
    try:
        user = auth.log_in(data.email, data.password)
    except InvalidCredentials:
        raise HTTPException(401, "Email or password is incorrect.")
    _set_cookie(response, auth.start_session(user["id"]))
    return user


@router.get("/me", response_model=UserOut)
def me(request: Request, auth: AuthService = Depends(get_auth)):
    user = auth.current_user(request.cookies.get(config.SESSION_COOKIE))
    if not user:
        raise HTTPException(401, "You are not logged in.")
    return user


@router.post("/logout", status_code=204)
def log_out(request: Request, response: Response, auth: AuthService = Depends(get_auth)):
    auth.end_session(request.cookies.get(config.SESSION_COOKIE))
    response.delete_cookie(config.SESSION_COOKIE)
