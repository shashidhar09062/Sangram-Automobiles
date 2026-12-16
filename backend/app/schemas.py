import re
from typing import Any, Literal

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


class SpecIn(BaseModel):
    label_en: str = Field(min_length=1, max_length=120)
    label_mr: str = Field(default="", max_length=160)
    label_kn: str = Field(default="", max_length=160)
    value_en: str = Field(min_length=1, max_length=300)
    value_mr: str = Field(default="", max_length=400)
    value_kn: str = Field(default="", max_length=400)


class ProductBase(BaseModel):
    slug: str = Field(min_length=2, max_length=140)
    category_id: int
    name_en: str = Field(min_length=1, max_length=160)
    name_mr: str = Field(default="", max_length=160)
    name_kn: str = Field(default="", max_length=160)
    short_description_en: str = Field(min_length=1, max_length=500)
    short_description_mr: str = Field(default="", max_length=700)
    short_description_kn: str = Field(default="", max_length=700)
    description_en: str = Field(min_length=1, max_length=6000)
    description_mr: str = Field(default="", max_length=8000)
    description_kn: str = Field(default="", max_length=8000)
    applications_en: str = Field(default="", max_length=2000)
    applications_mr: str = Field(default="", max_length=2500)
    applications_kn: str = Field(default="", max_length=2500)
    customization_en: str = Field(default="", max_length=1000)
    customization_mr: str = Field(default="", max_length=1500)
    customization_kn: str = Field(default="", max_length=1500)
    specs: list[SpecIn] = Field(default_factory=list, max_length=30)
    quotation_only: bool = True
    featured: bool = False
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0, le=9999)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str) -> str:
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Slug may contain lowercase letters, numbers and hyphens only")
        return v


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    slug: str | None = Field(default=None, min_length=2, max_length=140)
    category_id: int | None = None
    name_en: str | None = Field(default=None, min_length=1, max_length=160)
    name_mr: str | None = Field(default=None, max_length=160)
    name_kn: str | None = Field(default=None, max_length=160)
    short_description_en: str | None = Field(default=None, min_length=1, max_length=500)
    short_description_mr: str | None = Field(default=None, max_length=700)
    short_description_kn: str | None = Field(default=None, max_length=700)
    description_en: str | None = Field(default=None, min_length=1, max_length=6000)
    description_mr: str | None = Field(default=None, max_length=8000)
    description_kn: str | None = Field(default=None, max_length=8000)
    applications_en: str | None = Field(default=None, max_length=2000)
    applications_mr: str | None = Field(default=None, max_length=2500)
    applications_kn: str | None = Field(default=None, max_length=2500)
    customization_en: str | None = Field(default=None, max_length=1000)
    customization_mr: str | None = Field(default=None, max_length=1500)
    customization_kn: str | None = Field(default=None, max_length=1500)
    specs: list[SpecIn] | None = None
    quotation_only: bool | None = None
    featured: bool | None = None
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0, le=9999)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Slug may contain lowercase letters, numbers and hyphens only")
        return v


class ProductImageIn(BaseModel):
    url: str = Field(min_length=1, max_length=500)
    alt_en: str = Field(default="", max_length=300)
    alt_mr: str = Field(default="", max_length=300)
    alt_kn: str = Field(default="", max_length=300)
    sort_order: int = Field(default=0, ge=0, le=9999)
    is_primary: bool = False

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        v = v.strip()
        if not SAFE_URL_RE.match(v) or ".." in v:
            raise ValueError("Image URL must be a site path (/images/..., /uploads/...) or https URL")
        return v


class ProductImageUpdate(BaseModel):
    alt_en: str | None = Field(default=None, max_length=300)
    alt_mr: str | None = Field(default=None, max_length=300)
    alt_kn: str | None = Field(default=None, max_length=300)
    sort_order: int | None = Field(default=None, ge=0, le=9999)
    is_primary: bool | None = None


class CategoryIn(BaseModel):
    slug: str = Field(min_length=2, max_length=120)
    name_en: str = Field(min_length=1, max_length=160)
    name_mr: str = Field(default="", max_length=160)
    name_kn: str = Field(default="", max_length=160)
    sort_order: int = Field(default=0, ge=0, le=999)
    is_active: bool = True

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str) -> str:
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Slug may contain lowercase letters, numbers and hyphens only")
        return v


class CategoryUpdate(BaseModel):
    slug: str | None = Field(default=None, min_length=2, max_length=120)
    name_en: str | None = Field(default=None, min_length=1, max_length=160)
    name_mr: str | None = Field(default=None, max_length=160)
    name_kn: str | None = Field(default=None, max_length=160)
    sort_order: int | None = Field(default=None, ge=0, le=999)
    is_active: bool | None = None


class GalleryIn(BaseModel):
    url: str = Field(min_length=1, max_length=500)
    alt_en: str = Field(default="", max_length=300)
    alt_mr: str = Field(default="", max_length=300)
    alt_kn: str = Field(default="", max_length=300)
    category: str = Field(default="products", min_length=2, max_length=60)
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0, le=9999)

    @field_validator("url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        v = v.strip()
        if not SAFE_URL_RE.match(v) or ".." in v:
            raise ValueError("Image URL must be a site path (/images/..., /uploads/...) or https URL")
        return v

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str) -> str:
        v = v.strip().lower()
        if not SLUG_RE.match(v):
            raise ValueError("Category may contain lowercase letters, numbers and hyphens only")
        return v


class GalleryUpdate(BaseModel):
    url: str | None = Field(default=None, min_length=1, max_length=500)
    alt_en: str | None = Field(default=None, max_length=300)
    alt_mr: str | None = Field(default=None, max_length=300)
    alt_kn: str | None = Field(default=None, max_length=300)
    category: str | None = Field(default=None, min_length=2, max_length=60)
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0, le=9999)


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


class EnquiryUpdate(BaseModel):
    status: Literal["new", "contacted", "quoted", "closed"] | None = None
    note: str | None = Field(default=None, max_length=1000)


class NoteIn(BaseModel):
    note: str = Field(min_length=1, max_length=1000)
    kind: Literal["note", "status"] = "note"


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
