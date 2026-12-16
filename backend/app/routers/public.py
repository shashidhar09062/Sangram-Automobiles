from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Category, GalleryImage, Product
from ..serializers import category_to_dict, gallery_to_dict, product_to_dict

router = APIRouter(prefix="/api/v1", tags=["public"])


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "sangram-automobiles-api"}


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)) -> dict:
    cats = db.scalars(
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.sort_order, Category.id)
    ).all()
    return {"items": [category_to_dict(c) for c in cats]}


@router.get("/products")
def list_products(
    db: Session = Depends(get_db),
    category: str | None = Query(default=None, max_length=120),
    q: str | None = Query(default=None, max_length=120),
    featured: bool | None = Query(default=None),
) -> dict:
    stmt = (
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .join(Category)
        .where(Product.is_active.is_(True), Category.is_active.is_(True))
    )
    if category:
        stmt = stmt.where(Category.slug == category)
    if featured is not None:
        stmt = stmt.where(Product.featured.is_(featured))
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Product.name_en.ilike(like),
                Product.name_mr.ilike(like),
                Product.name_kn.ilike(like),
                Product.short_description_en.ilike(like),
                Product.short_description_mr.ilike(like),
                Product.short_description_kn.ilike(like),
            )
        )
    products = db.scalars(stmt.order_by(Product.sort_order, Product.id)).unique().all()
    return {"items": [product_to_dict(p) for p in products]}


@router.get("/products/{slug}")
def get_product(slug: str, db: Session = Depends(get_db)) -> dict:
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.images), selectinload(Product.category))
        .where(Product.slug == slug, Product.is_active.is_(True))
    )
    if not product or not product.category or not product.category.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"item": product_to_dict(product)}


@router.get("/gallery")
def list_gallery(
    db: Session = Depends(get_db),
    category: str | None = Query(default=None, max_length=80),
) -> dict:
    stmt = select(GalleryImage).where(GalleryImage.is_active.is_(True))
    if category:
        stmt = stmt.where(GalleryImage.category == category)
    images = db.scalars(stmt.order_by(GalleryImage.sort_order, GalleryImage.id)).all()
    return {"items": [gallery_to_dict(g) for g in images]}
