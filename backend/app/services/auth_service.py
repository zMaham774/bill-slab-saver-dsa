from app.core import config, security
from app.repositories import session_repository
from app.repositories.user_repository import UserRepository


class InvalidCredentials(Exception):
    pass


class AuthService:
    def __init__(self, users: UserRepository):
        self.users = users

    def sign_up(self, name, email, password):
        return self.users.create(name, email, security.hash_password(password))

    def log_in(self, email, password):
        user = self.users.find_by_email(email)
        if not user or not security.verify_password(password, user["password_hash"]):
            raise InvalidCredentials
        return user

    def start_session(self, user_id):
        token = security.new_token()
        session_repository.add(security.hash_token(token), user_id, config.SESSION_SECONDS)
        return token

    def current_user(self, token):
        return session_repository.find_user(security.hash_token(token)) if token else None

    def end_session(self, token):
        if token:
            session_repository.remove(security.hash_token(token))
