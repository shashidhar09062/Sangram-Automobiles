from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings, get_settings
from .models import (
    AdminUser,
    Category,
    GalleryImage,
    Product,
    ProductImage,
)
from .security import hash_password
from .seed_data import CATEGORIES, GALLERY, PRODUCTS


def seed_admin(db: Session, force_password: bool = False) -> AdminUser:
    existing = db.scalar(select(AdminUser).where(AdminUser.email == settings.admin_email))
    if existing:
        if force_password:
            existing.password_hash = hash_password(settings.admin_password)
            db.commit()
        return existing
    admin = AdminUser(
        email=settings.admin_email,
        name=settings.admin_name,
        password_hash=hash_password(settings.admin_password),
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def seed_database(db: Session, only_if_empty: bool = False) -> None:
    if only_if_empty:
        existing_product = db.scalar(select(Product).limit(1))
        seed_admin(db)
        if existing_product:
            return

    categories: dict[str, Category] = {}
    for data in CATEGORIES:
        cat = db.scalar(select(Category).where(Category.slug == data["slug"]))
        if not cat:
            cat = Category(**data)
            db.add(cat)
            db.flush()
        categories[data["slug"]] = cat

    for data in PRODUCTS:
        product = db.scalar(select(Product).where(Product.slug == data["slug"]))
        if not product:
            images = data["images"]
            payload = {k: v for k, v in data.items() if k not in ("category", "images")}
            product = Product(
                **payload,
                category_id=categories[data["category"]].id,
                quotation_only=True,
                is_active=True,
            )
            db.add(product)
            db.flush()
            for idx, (url, alt, is_primary) in enumerate(images):
                db.add(
                    ProductImage(
                        product_id=product.id,
                        url=url,
                        alt_en=alt,
                        alt_mr="",
                        alt_kn="",
                        sort_order=idx,
                        is_primary=is_primary,
                    )
                )
        else:
            # Keep category link accurate if categories changed
            product.category_id = categories[data["category"]].id

    for url, alt, category, order in GALLERY:
        exists = db.scalar(select(GalleryImage).where(GalleryImage.url == url))
        if not exists:
            db.add(
                GalleryImage(
                    url=url,
                    alt_en=alt,
                    category=category,
                    is_active=True,
                    sort_order=order,
                )
            )

    db.commit()
    # Clear cached settings reference for callers that need fresh values
    get_settings.cache_clear()
