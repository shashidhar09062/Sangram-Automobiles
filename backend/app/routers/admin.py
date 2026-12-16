import io
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from ..config import settings

try:
    from vercel_blob import put
    VERCEL_BLOB_AVAILABLE = True
except ImportError:
    VERCEL_BLOB_AVAILABLE = False
from ..database import get_db
from ..deps import get_current_admin
from ..models import (
    AdminUser,
    Category,
    Enquiry,
    EnquiryNote,
    GalleryImage,
    Product,
    ProductImage,
)
from ..schemas import (
    CategoryIn,
    CategoryUpdate,
    EnquiryUpdate,
    GalleryIn,
    GalleryUpdate,
    NoteIn,
    ProductCreate,
    ProductImageIn,
    ProductImageUpdate,
    ProductUpdate,
)
from ..serializers import (
    category_to_dict,
    enquiry_to_dict,
    gallery_to_dict,
    product_to_dict,
)

router = APIRouter(
    prefix="/api/v1/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_admin)],
)

ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _specs_to_rows(specs) -> list[dict]:
    return [s.model_dump() for s in specs]


# --------------------------------------------------------------------------- overview
@router.get("/overview")
def overview(db: Session = Depends(get_db), _: AdminUser = Depends(get_current_admin)) -> dict:
    total_products = db.scalar(select(func.count(Product.id))) or 0
    active_products = db.scalar(select(func.count(Product.id)).where(Product.is_active.is_(True))) or 0
    total_enquiries = db.scalar(select(func.count(Enquiry.id))) or 0
    by_status = dict(
        db.execute(select(Enquiry.status, func.count(Enquiry.id)).group_by(Enquiry.status)).all()
    )
    total_gallery = db.scalar(select(func.count(GalleryImage.id))) or 0
    recent = db.scalars(select(Enquiry).order_by(Enquiry.created_at.desc()).limit(6)).all()
    return {
        "total_products": total_products,
        "active_products": active_products,
        "total_enquiries": total_enquiries,
        "pending_enquiries": by_status.get("new", 0),
        "enquiries_by_status": {
            "new": by_status.get("new", 0),
            "contacted": by_status.get("contacted", 0),
            "quoted": by_status.get("quoted", 0),
            "closed": by_status.get("closed", 0),
        },
        "total_gallery": total_gallery,
        "recent_enquiries": [enquiry_to_dict(e) for e in recent],
    }


# --------------------------------------------------------------------------- products
@router.get("/products")
def admin_list_products(db: Session = Depends(get_db)) -> dict:
    products = (
        db.scalars(
            select(Product)
            .options(selectinload(Product.images), selectinload(Product.category))
            .order_by(Product.sort_order, Product.id)
        )
        .unique()
        .all()
    )
    return {"items": [product_to_dict(p) for p in products]}


@router.post("/products", status_code=status.HTTP_201_CREATED)
def admin_create_product(payload: ProductCreate, db: Session = Depends(get_db)) -> dict:
    if not db.get(Category, payload.category_id):
        raise HTTPException(status_code=400, detail="Category not found")
    if db.scalar(select(Product).where(Product.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="A product with this slug already exists")
    data = payload.model_dump(exclude={"specs"})
    product = Product(**data, specs=_specs_to_rows(payload.specs))
    db.add(product)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Product could not be saved (duplicate slug)")
    db.refresh(product)
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .where(Product.id == product.id)
    )
    return {"item": product_to_dict(product)}


@router.patch("/products/{product_id}")
def admin_update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)) -> dict:
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    data = payload.model_dump(exclude_unset=True, exclude={"specs"})
    if "category_id" in data and not db.get(Category, data["category_id"]):
        raise HTTPException(status_code=400, detail="Category not found")
    if "slug" in data and data["slug"] != product.slug:
        if db.scalar(select(Product).where(Product.slug == data["slug"])):
            raise HTTPException(status_code=409, detail="A product with this slug already exists")
    for key, value in data.items():
        if value is not None:
            setattr(product, key, value)
    if payload.specs is not None:
        product.specs = _specs_to_rows(payload.specs)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Product could not be saved")
    db.expire(product)
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .where(Product.id == product_id)
    )
    return {"item": product_to_dict(product)}


@router.delete("/products/{product_id}")
def admin_delete_product(product_id: int, db: Session = Depends(get_db)) -> dict:
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"ok": True}


@router.post("/products/{product_id}/images", status_code=status.HTTP_201_CREATED)
def admin_add_product_image(
    product_id: int, payload: ProductImageIn, db: Session = Depends(get_db)
) -> dict:
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    existing_count = db.scalar(
        select(func.count(ProductImage.id)).where(ProductImage.product_id == product_id)
    ) or 0
    is_primary = payload.is_primary or existing_count == 0
    if is_primary:
        for img in product.images:
            img.is_primary = False
    image = ProductImage(
        product_id=product_id,
        url=payload.url,
        alt_en=payload.alt_en,
        alt_mr=payload.alt_mr,
        alt_kn=payload.alt_kn,
        sort_order=payload.sort_order or existing_count,
        is_primary=is_primary,
    )
    db.add(image)
    db.commit()
    db.refresh(image)
    return {"item": {"id": image.id, "url": image.url, "is_primary": image.is_primary}}


@router.patch("/products/{product_id}/images/{image_id}")
def admin_update_product_image(
    product_id: int, image_id: int, payload: ProductImageUpdate, db: Session = Depends(get_db)
) -> dict:
    image = db.get(ProductImage, image_id)
    if not image or image.product_id != product_id:
        raise HTTPException(status_code=404, detail="Image not found")
    data = payload.model_dump(exclude_unset=True)
    if data.get("is_primary"):
        others = db.scalars(
            select(ProductImage).where(
                ProductImage.product_id == product_id, ProductImage.id != image_id
            )
        ).all()
        for other in others:
            other.is_primary = False
    for key, value in data.items():
        if value is not None:
            setattr(image, key, value)
    db.commit()
    return {"ok": True}


@router.delete("/products/{product_id}/images/{image_id}")
def admin_delete_product_image(product_id: int, image_id: int, db: Session = Depends(get_db)) -> dict:
    image = db.get(ProductImage, image_id)
    if not image or image.product_id != product_id:
        raise HTTPException(status_code=404, detail="Image not found")
    was_primary = image.is_primary
    db.delete(image)
    db.flush()
    if was_primary:
        replacement = db.scalar(
            select(ProductImage)
            .where(ProductImage.product_id == product_id)
            .order_by(ProductImage.sort_order, ProductImage.id)
            .limit(1)
        )
        if replacement:
            replacement.is_primary = True
    db.commit()
    return {"ok": True}


# --------------------------------------------------------------------------- categories
@router.get("/categories")
def admin_list_categories(db: Session = Depends(get_db)) -> dict:
    cats = db.scalars(select(Category).order_by(Category.sort_order, Category.id)).all()
    return {"items": [category_to_dict(c) for c in cats]}


@router.post("/categories", status_code=status.HTTP_201_CREATED)
def admin_create_category(payload: CategoryIn, db: Session = Depends(get_db)) -> dict:
    if db.scalar(select(Category).where(Category.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Category slug already exists")
    cat = Category(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return {"item": category_to_dict(cat)}


@router.patch("/categories/{category_id}")
def admin_update_category(category_id: int, payload: CategoryUpdate, db: Session = Depends(get_db)) -> dict:
    cat = db.get(Category, category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"] != cat.slug:
        if db.scalar(select(Category).where(Category.slug == data["slug"])):
            raise HTTPException(status_code=409, detail="Category slug already exists")
    for key, value in data.items():
        if value is not None:
            setattr(cat, key, value)
    db.commit()
    return {"item": category_to_dict(cat)}


@router.delete("/categories/{category_id}")
def admin_delete_category(category_id: int, db: Session = Depends(get_db)) -> dict:
    cat = db.get(Category, category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    count = db.scalar(select(func.count(Product.id)).where(Product.category_id == category_id)) or 0
    if count:
        raise HTTPException(status_code=409, detail="Move or delete products in this category first")
    db.delete(cat)
    db.commit()
    return {"ok": True}


# --------------------------------------------------------------------------- enquiries
@router.get("/enquiries")
def admin_list_enquiries(
    db: Session = Depends(get_db),
    status_filter: str | None = Query(default=None, alias="status", max_length=20),
    q: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> dict:
    stmt = select(Enquiry)
    count_stmt = select(func.count(Enquiry.id))
    filters = []
    if status_filter:
        filters.append(Enquiry.status == status_filter)
    if q:
        like = f"%{q.strip()}%"
        filters.append(
            or_(
                Enquiry.name.ilike(like),
                Enquiry.phone.ilike(like),
                Enquiry.city.ilike(like),
                Enquiry.reference.ilike(like),
                Enquiry.product_name.ilike(like),
                Enquiry.message.ilike(like),
            )
        )
    for f in filters:
        stmt = stmt.where(f)
        count_stmt = count_stmt.where(f)
    total = db.scalar(count_stmt) or 0
    items = db.scalars(
        stmt.order_by(Enquiry.created_at.desc(), Enquiry.id.desc()).limit(limit).offset(offset)
    ).all()
    return {"items": [enquiry_to_dict(e) for e in items], "total": total}


@router.get("/enquiries/{enquiry_id}")
def admin_get_enquiry(enquiry_id: int, db: Session = Depends(get_db)) -> dict:
    enquiry = db.get(Enquiry, enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return {"item": enquiry_to_dict(enquiry, include_notes=True)}


@router.patch("/enquiries/{enquiry_id}")
def admin_update_enquiry(
    enquiry_id: int, payload: EnquiryUpdate, db: Session = Depends(get_db)
) -> dict:
    enquiry = db.get(Enquiry, enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    if payload.status and payload.status != enquiry.status:
        old = enquiry.status
        enquiry.status = payload.status
        db.add(
            EnquiryNote(
                enquiry_id=enquiry.id,
                kind="status",
                note=f"Status changed from {old} to {payload.status}",
            )
        )
    if payload.note and payload.note.strip():
        db.add(EnquiryNote(enquiry_id=enquiry.id, kind="note", note=payload.note.strip()))
    db.commit()
    db.expire(enquiry)
    enquiry = db.get(Enquiry, enquiry_id)
    return {"item": enquiry_to_dict(enquiry, include_notes=True)}


@router.post("/enquiries/{enquiry_id}/notes", status_code=status.HTTP_201_CREATED)
def admin_add_enquiry_note(enquiry_id: int, payload: NoteIn, db: Session = Depends(get_db)) -> dict:
    enquiry = db.get(Enquiry, enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    note = EnquiryNote(enquiry_id=enquiry_id, kind=payload.kind, note=payload.note.strip())
    db.add(note)
    db.commit()
    db.refresh(note)
    return {"item": {"id": note.id, "kind": note.kind, "note": note.note, "created_at": note.created_at.isoformat()}}


# --------------------------------------------------------------------------- gallery
@router.get("/gallery")
def admin_list_gallery(db: Session = Depends(get_db)) -> dict:
    images = db.scalars(
        select(GalleryImage).order_by(GalleryImage.sort_order, GalleryImage.id)
    ).all()
    return {"items": [gallery_to_dict(g) for g in images]}


@router.post("/gallery", status_code=status.HTTP_201_CREATED)
def admin_create_gallery_image(payload: GalleryIn, db: Session = Depends(get_db)) -> dict:
    image = GalleryImage(**payload.model_dump())
    db.add(image)
    db.commit()
    db.refresh(image)
    return {"item": gallery_to_dict(image)}


@router.patch("/gallery/{image_id}")
def admin_update_gallery_image(
    image_id: int, payload: GalleryUpdate, db: Session = Depends(get_db)
) -> dict:
    image = db.get(GalleryImage, image_id)
    if not image:
        raise HTTPException(status_code=404, detail="Gallery image not found")
    data = payload.model_dump(exclude_unset=True)
    if "url" in data:
        url = data["url"]
        if not url or ".." in url or not (
            url.startswith("/images/") or url.startswith("/uploads/") or url.startswith("https://")
        ):
            raise HTTPException(status_code=422, detail="Invalid image URL")
    for key, value in data.items():
        if value is not None:
            setattr(image, key, value)
    db.commit()
    db.refresh(image)
    return {"item": gallery_to_dict(image)}


@router.delete("/gallery/{image_id}")
def admin_delete_gallery_image(image_id: int, db: Session = Depends(get_db)) -> dict:
    image = db.get(GalleryImage, image_id)
    if not image:
        raise HTTPException(status_code=404, detail="Gallery image not found")
    db.delete(image)
    db.commit()
    return {"ok": True}


# --------------------------------------------------------------------------- uploads
@router.post("/uploads", status_code=status.HTTP_201_CREATED)
async def admin_upload_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
) -> dict:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG and WebP images are allowed")
    data = await file.read(settings.max_upload_bytes + 1)
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="Image is larger than the 5 MB limit")
    if not data:
        raise HTTPException(status_code=400, detail="Empty upload")
    try:
        probe = Image.open(io.BytesIO(data))
        probe.verify()
        img = Image.open(io.BytesIO(data))
        img.load()
    except (UnidentifiedImageError, OSError, SyntaxError):
        raise HTTPException(status_code=400, detail="File is not a valid image")
    if img.format not in ALLOWED_IMAGE_FORMATS:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG and WebP images are allowed")
    width, height = img.size
    if width < 200 or height < 200 or width > 8000 or height > 8000:
        raise HTTPException(status_code=400, detail="Image dimensions must be between 200 and 8000 pixels")

    img = ImageOps.exif_transpose(img).convert("RGB")
    if img.width > 2000:
        ratio = 2000 / img.width
        img = img.resize((2000, int(img.height * ratio)), Image.LANCZOS)

    # Convert to WebP bytes
    webp_buffer = io.BytesIO()
    img.save(webp_buffer, "WEBP", quality=86, method=6)
    webp_data = webp_buffer.getvalue()
    filename = f"{uuid.uuid4().hex}.webp"

    # Use Vercel Blob in production, local filesystem in development
    if settings.use_vercel_blob and VERCEL_BLOB_AVAILABLE:
        blob = put(filename, webp_data, {"access": "public", "token": settings.vercel_blob_token})
        url = blob["url"]
    else:
        upload_dir = Path(settings.upload_dir)
        upload_dir.mkdir(parents=True, exist_ok=True)
        (upload_dir / filename).write_bytes(webp_data)
        url = f"/uploads/{filename}"

    return {
        "url": url,
        "width": img.width,
        "height": img.height,
        "filename": filename,
    }
