from .models import Category, Enquiry, EnquiryNote, GalleryImage, Product, ProductImage


def loc(en: str, mr: str, kn: str) -> dict[str, str]:
    """Localised value with graceful fallback to English."""
    return {"en": en, "mr": mr or en, "kn": kn or en}


def category_to_dict(c: Category) -> dict:
    return {
        "id": c.id,
        "slug": c.slug,
        "name": loc(c.name_en, c.name_mr, c.name_kn),
        "sort_order": c.sort_order,
        "is_active": c.is_active,
    }


def image_to_dict(i: ProductImage) -> dict:
    return {
        "id": i.id,
        "url": i.url,
        "alt": loc(i.alt_en, i.alt_mr, i.alt_kn),
        "sort_order": i.sort_order,
        "is_primary": i.is_primary,
    }


def spec_to_dict(s: dict) -> dict:
    return {
        "label": loc(
            s.get("label_en", ""), s.get("label_mr", ""), s.get("label_kn", "")
        ),
        "value": loc(
            s.get("value_en", ""), s.get("value_mr", ""), s.get("value_kn", "")
        ),
    }


def product_to_dict(p: Product, include_inactive_category: bool = False) -> dict:
    images = sorted(p.images, key=lambda i: (not i.is_primary, i.sort_order, i.id))
    return {
        "id": p.id,
        "slug": p.slug,
        "category_id": p.category_id,
        "category": category_to_dict(p.category) if p.category else None,
        "name": loc(p.name_en, p.name_mr, p.name_kn),
        "short_description": loc(
            p.short_description_en, p.short_description_mr, p.short_description_kn
        ),
        "description": loc(p.description_en, p.description_mr, p.description_kn),
        "applications": loc(p.applications_en, p.applications_mr, p.applications_kn),
        "customization": loc(p.customization_en, p.customization_mr, p.customization_kn),
        "specs": [spec_to_dict(s) for s in (p.specs or [])],
        "quotation_only": p.quotation_only,
        "featured": p.featured,
        "is_active": p.is_active,
        "sort_order": p.sort_order,
        "images": [image_to_dict(i) for i in images],
        "primary_image": images[0].url if images else None,
        "created_at": p.created_at.isoformat() if p.created_at else None,
        "updated_at": p.updated_at.isoformat() if p.updated_at else None,
    }


def gallery_to_dict(g: GalleryImage) -> dict:
    return {
        "id": g.id,
        "url": g.url,
        "alt": loc(g.alt_en, g.alt_mr, g.alt_kn),
        "category": g.category,
        "is_active": g.is_active,
        "sort_order": g.sort_order,
        "created_at": g.created_at.isoformat() if g.created_at else None,
    }


def note_to_dict(n: EnquiryNote) -> dict:
    return {
        "id": n.id,
        "kind": n.kind,
        "note": n.note,
        "created_at": n.created_at.isoformat() if n.created_at else None,
    }


def enquiry_to_dict(e: Enquiry, include_notes: bool = False) -> dict:
    data = {
        "id": e.id,
        "reference": e.reference,
        "name": e.name,
        "phone": e.phone,
        "email": e.email,
        "state": e.state,
        "city": e.city,
        "product_id": e.product_id,
        "product_name": e.product_name,
        "quantity": e.quantity,
        "message": e.message,
        "status": e.status,
        "source": e.source,
        "created_at": e.created_at.isoformat() if e.created_at else None,
        "updated_at": e.updated_at.isoformat() if e.updated_at else None,
    }
    if include_notes:
        data["notes"] = [note_to_dict(n) for n in e.notes]
    return data
