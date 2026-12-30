from pydantic import BaseModel, Field, field_validator

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class Credentials(BaseModel):
    email: str = Field(max_length=254, pattern=EMAIL_PATTERN)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def normalise_email(cls, value):
        return value.strip().lower() if isinstance(value, str) else value


class SignUp(Credentials):
    name: str = Field(min_length=2, max_length=60)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value):
        return value.strip() if isinstance(value, str) else value


class UserOut(BaseModel):
    id: int
    name: str
    email: str


class LimitIn(BaseModel):
    monthly_units: int = Field(ge=1, le=10000)


class ApplianceIn(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    watts: int = Field(ge=1, le=10000)
    hours: float = Field(ge=0.5, le=24, multiple_of=0.5)
    importance: int = Field(ge=1, le=5)
    start_hour: int = Field(ge=0, le=23)
    quantity: int = Field(default=1, ge=1, le=50)
    days: str = Field(default="1111111", pattern=r"^[01]{7}$")

    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("days")
    @classmethod
    def need_a_day(cls, value):
        if "1" not in value:
            raise ValueError("Choose at least one day.")
        return value


class TurnOnRequest(BaseModel):
    appliance_id: int
    hours: float = Field(ge=0.5, le=24, multiple_of=0.5)


class TurnOnRequests(BaseModel):
    requests: list[TurnOnRequest] = Field(min_length=1, max_length=20)
