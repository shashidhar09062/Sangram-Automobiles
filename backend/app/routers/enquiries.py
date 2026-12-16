import hashlib
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Enquiry, Product
from ..rate_limit import client_ip, limiter
from ..schemas import EnquiryIn

router = APIRouter(prefix="/api/v1", tags=["enquiries"])


def _ip_hash(ip: str) -> str:
    return hashlib.sha256(f"{ip}:{settings.ip_hash_secret}".encode()).hexdigest()[:32]


@router.post("/enquiries", status_code=status.HTTP_201_CREATED)
def create_enquiry(
    payload: EnquiryIn,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict:
    ip = client_ip(request)
    limiter.check(
        f"enquiry:{ip}",
        settings.enquiry_rate_limit,
        settings.enquiry_rate_window_seconds,
    )

    # Honeypot: silently reject bots that fill the hidden field.
    if payload.website.strip():
        raise HTTPException(status_code=400, detail="Invalid submission")

    product: Product | None = None
    if payload.product_slug:
        product = db.scalar(
            select(Product).where(
                Product.slug == payload.product_slug, Product.is_active.is_(True)
            )
        )
        if not product:
            raise HTTPException(status_code=400, detail="Selected product is unavailable")

    product_name = product.name_en if product else (payload.product_name or "General enquiry")

    # Duplicate submission protection: same phone + product + message in a short window.
    cutoff = datetime.now(timezone.utc) - timedelta(seconds=settings.duplicate_window_seconds)
    duplicate = db.scalar(
        select(Enquiry)
        .where(
            Enquiry.phone == payload.phone,
            Enquiry.product_name == product_name,
            Enquiry.message == payload.message,
            Enquiry.created_at >= cutoff,
        )
        .order_by(Enquiry.id.desc())
        .limit(1)
    )
    if duplicate:
        response.status_code = status.HTTP_200_OK
        return {
            "id": duplicate.id,
            "reference": duplicate.reference,
            "duplicate": True,
            "created_at": duplicate.created_at.isoformat(),
        }

    enquiry = Enquiry(
        reference=f"pending-{uuid.uuid4().hex}",
        name=payload.name,
        phone=payload.phone,
        email=str(payload.email) if payload.email else "",
        state=payload.state,
        city=payload.city,
        product_id=product.id if product else None,
        product_name=product_name,
        quantity=payload.quantity,
        message=payload.message,
        status="new",
        source="website",
        ip_hash=_ip_hash(ip),
    )
    db.add(enquiry)
    db.flush()
    enquiry.reference = f"SA-{enquiry.created_at.year}-{enquiry.id:05d}"
    db.commit()
    db.refresh(enquiry)
    return {
        "id": enquiry.id,
        "reference": enquiry.reference,
        "duplicate": False,
        "created_at": enquiry.created_at.isoformat(),
    }
