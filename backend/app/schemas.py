import re
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

ALLOWED_STATES = {
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
    "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh",
    "Lakshadweep", "Puducherry",
}

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
PHONE_RE = re.compile(r"^\+?[0-9][0-9\s\-]{8,18}$")
SAFE_URL_RE = re.compile(r"^(/images/[A-Za-z0-9_\-./]+|/uploads/[A-Za-z0-9_\-./]+|https://[^\s\"'<>]+)$")


class EnquiryIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=10, max_length=20)
    email: EmailStr | None = None
    state: str = Field(min_length=2, max_length=80)
    city: str = Field(min_length=2, max_length=100)
    product_slug: str | None = Field(default=None, max_length=140)
    product_name: str | None = Field(default=None, max_length=160)
    quantity: int | None = Field(default=None, ge=1, le=10000)
    message: str = Field(min_length=5, max_length=1500)
    # Honeypot: real users never fill this hidden field.
    website: str = Field(default="", max_length=200)

    @field_validator("email", mode="before")
    @classmethod
    def empty_email(cls, v: Any) -> Any:
        if v is None or (isinstance(v, str) and not v.strip()):
            return None
        return v

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        v = v.strip()
        if not PHONE_RE.match(v):
            raise ValueError("Enter a valid phone number")
        digits = re.sub(r"\D", "", v)
        if not (10 <= len(digits) <= 13):
            raise ValueError("Enter a valid phone number")
        return v

    @field_validator("state")
    @classmethod
    def validate_state(cls, v: str) -> str:
        if v not in ALLOWED_STATES:
            raise ValueError("Select a valid state")
        return v

    @field_validator("name", "city")
    @classmethod
    def reject_control_chars(cls, v: str) -> str:
        if any(ord(ch) < 32 for ch in v):
            raise ValueError("Invalid characters")
        return v