import io

from PIL import Image

from app.config import settings
from app.rate_limit import limiter

from .conftest import ADMIN_EMAIL, ADMIN_PASSWORD


def _png_bytes(size=(320, 240), color=(14, 59, 46)):
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "PNG")
    return buf.getvalue()


# ------------------------------------------------------------------ public catalogue
def test_health_and_security_headers(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert r.headers["X-Content-Type-Options"] == "nosniff"
    assert r.headers["X-Frame-Options"] == "DENY"
    assert "Referrer-Policy" in r.headers


def test_public_catalogue(client):
    products = client.get("/api/v1/products").json()["items"]
    assert len(products) == 4
    slugs = {p["slug"] for p in products}
    assert {"tractor-trolley", "tractor-front-dozer", "land-leveler", "tractor-cultivator"} <= slugs

    trolley = client.get("/api/v1/products/tractor-trolley").json()["item"]
    assert trolley["name"]["en"] == "Tractor Trolley"
    assert trolley["name"]["mr"] != ""
    assert trolley["name"]["kn"] != ""
    assert trolley["primary_image"].endswith(".webp")
    assert len(trolley["images"]) == 5
    assert trolley["quotation_only"] is True

    assert client.get("/api/v1/products/does-not-exist").status_code == 404

    cats = client.get("/api/v1/categories").json()["items"]
    assert [c["slug"] for c in cats] == ["trolleys-trailers", "dozers-levelers", "cultivators"]

    filtered = client.get("/api/v1/products", params={"category": "cultivators"}).json()["items"]
    assert [p["slug"] for p in filtered] == ["tractor-cultivator"]

    search = client.get("/api/v1/products", params={"q": "dozer"}).json()["items"]
    assert any(p["slug"] == "tractor-front-dozer" for p in search)

    gallery = client.get("/api/v1/gallery").json()["items"]
    assert len(gallery) == 12
    assert all(g["url"].startswith("/images/products/") for g in gallery)


# ------------------------------------------------------------------ enquiries
def test_enquiry_persists_and_blocks_duplicates(client, admin_client, sample_enquiry):
    r = client.post("/api/v1/enquiries", json=sample_enquiry)
    assert r.status_code == 201
    data = r.json()
    assert data["reference"].startswith("SA-")
    assert data["duplicate"] is False

    dup = client.post("/api/v1/enquiries", json=sample_enquiry)
    assert dup.status_code == 200
    assert dup.json()["duplicate"] is True
    assert dup.json()["reference"] == data["reference"]

    listings = admin_client.get("/api/v1/admin/enquiries").json()
    assert listings["total"] == 1
    item = listings["items"][0]
    assert item["name"] == "Ramesh Patil"
    assert item["product_name"] == "Tractor Trolley"
    assert item["status"] == "new"


def test_enquiry_validation(client, sample_enquiry):
    bad = dict(sample_enquiry, phone="123")
    assert client.post("/api/v1/enquiries", json=bad).status_code == 422

    bad = dict(sample_enquiry, state="Mars")
    assert client.post("/api/v1/enquiries", json=bad).status_code == 422

    bad = dict(sample_enquiry, email="not-an-email")
    assert client.post("/api/v1/enquiries", json=bad).status_code == 422

    bad = dict(sample_enquiry, message="hi")
    assert client.post("/api/v1/enquiries", json=bad).status_code == 422

    bad = dict(sample_enquiry, product_slug="ghost-product")
    assert client.post("/api/v1/enquiries", json=bad).status_code == 400

    honey = dict(sample_enquiry, website="http://spam.example")
    assert client.post("/api/v1/enquiries", json=honey).status_code == 400

    # optional email may be omitted / blank
    no_email = dict(sample_enquiry)
    no_email.pop("email")
    r = client.post("/api/v1/enquiries", json=no_email)
    assert r.status_code == 201


def test_enquiry_rate_limit(client, sample_enquiry, monkeypatch):
    monkeypatch.setattr(settings, "rate_limit_enabled", True)
    monkeypatch.setattr(settings, "enquiry_rate_limit", 3)
    limiter.reset()
    statuses = []
    for i in range(4):
        payload = dict(sample_enquiry, message=f"Quotation request number {i} for trolley")
        statuses.append(client.post("/api/v1/enquiries", json=payload).status_code)
    assert statuses[:3] == [201, 201, 201]
    assert statuses[3] == 429


# ------------------------------------------------------------------ admin auth
def test_admin_routes_require_auth(client):
    assert client.get("/api/v1/admin/overview").status_code == 401
    assert client.get("/api/v1/admin/products").status_code == 401
    assert client.get("/api/v1/admin/enquiries").status_code == 401
    assert client.get("/api/v1/admin/gallery").status_code == 401
    assert client.post("/api/v1/admin/gallery", json={"url": "/images/x.webp"}).status_code == 401


def test_admin_login_logout_and_bad_credentials(client):
    wrong = client.post(
        "/api/v1/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": "WrongPassword123"},
    )
    assert wrong.status_code == 401

    ok = client.post(
        "/api/v1/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    assert ok.status_code == 200
    cookie = ok.headers.get("set-cookie", "")
    assert "HttpOnly" in cookie and "samesite=lax" in cookie.lower()
    assert client.get("/api/v1/admin/auth/me").status_code == 200

    client.post("/api/v1/admin/auth/logout")
    assert client.get("/api/v1/admin/auth/me").status_code == 401


def test_admin_csrf_origin_rejected(admin_client):
    r = admin_client.post(
        "/api/v1/admin/gallery",
        json={"url": "/images/products/tractor-trolley/primary.webp", "alt_en": "x", "category": "trolleys-trailers"},
        headers={"Origin": "https://evil.example"},
    )
    assert r.status_code == 403


# ------------------------------------------------------------------ admin product management
def test_admin_product_lifecycle(admin_client):
    admin_client.post("/api/v1/admin/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    cats = admin_client.get("/api/v1/admin/categories").json()["items"]
    cat_id = cats[0]["id"]

    payload = {
        "slug": "test-implement",
        "category_id": cat_id,
        "name_en": "Test Implement",
        "name_mr": "चाचणी अवजार",
        "name_kn": "ಪರೀಕ್ಷಾ ಉಪಕರಣ",
        "short_description_en": "Short test description.",
        "description_en": "Full test description for admin CRUD verification.",
        "specs": [{"label_en": "Finish", "value_en": "As per order"}],
        "quotation_only": True,
    }
    created = admin_client.post("/api/v1/admin/products", json=payload)
    assert created.status_code == 201, created.text
    product = created.json()["item"]
    pid = product["id"]
    assert product["name"]["mr"] == "चाचणी अवजार"

    # duplicate slug
    assert admin_client.post("/api/v1/admin/products", json=payload).status_code == 409

    # invalid slug
    assert admin_client.post("/api/v1/admin/products", json=dict(payload, slug="Bad Slug!")).status_code == 422

    # update
    upd = admin_client.patch(f"/api/v1/admin/products/{pid}", json={"featured": True, "name_en": "Updated Implement"})
    assert upd.status_code == 200
    assert upd.json()["item"]["featured"] is True
    assert upd.json()["item"]["name"]["en"] == "Updated Implement"

    # images
    img1 = admin_client.post(
        f"/api/v1/admin/products/{pid}/images",
        json={"url": "/images/products/tractor-trolley/primary.webp", "alt_en": "First"},
    )
    assert img1.status_code == 201
    assert img1.json()["item"]["is_primary"] is True
    img2 = admin_client.post(
        f"/api/v1/admin/products/{pid}/images",
        json={"url": "/images/products/tractor-trolley/side.webp", "alt_en": "Second"},
    )
    assert img2.json()["item"]["is_primary"] is False
    set_primary = admin_client.patch(
        f"/api/v1/admin/products/{pid}/images/{img2.json()['item']['id']}", json={"is_primary": True}
    )
    assert set_primary.status_code == 200
    detail = admin_client.get("/api/v1/admin/products").json()["items"]
    updated = next(p for p in detail if p["id"] == pid)
    assert updated["primary_image"].endswith("side.webp")
    assert admin_client.delete(f"/api/v1/admin/products/{pid}/images/{img1.json()['item']['id']}").status_code == 200

    # disabling hides from public catalogue
    admin_client.patch(f"/api/v1/admin/products/{pid}", json={"is_active": False})
    public_slugs = {p["slug"] for p in admin_client.get("/api/v1/products").json()["items"]}
    assert "test-implement" not in public_slugs

    # delete
    assert admin_client.delete(f"/api/v1/admin/products/{pid}").status_code == 200
    assert admin_client.delete(f"/api/v1/admin/products/{pid}").status_code == 404


def test_admin_categories(admin_client):
    assert admin_client.delete("/api/v1/admin/categories/1").status_code == 409  # has products
    created = admin_client.post(
        "/api/v1/admin/categories",
        json={"slug": "spare-parts", "name_en": "Spare Parts", "sort_order": 9},
    )
    assert created.status_code == 201
    cid = created.json()["item"]["id"]
    assert admin_client.post(
        "/api/v1/admin/categories", json={"slug": "spare-parts", "name_en": "Duplicate"}
    ).status_code == 409
    assert admin_client.patch(f"/api/v1/admin/categories/{cid}", json={"name_en": "Parts"}).status_code == 200
    assert admin_client.delete(f"/api/v1/admin/categories/{cid}").status_code == 200


# ------------------------------------------------------------------ admin enquiry management
def test_admin_enquiry_workflow(admin_client, sample_enquiry):
    created = admin_client.post("/api/v1/enquiries", json=sample_enquiry).json()
    eid = created["id"]

    second = admin_client.post(
        "/api/v1/enquiries",
        json=dict(sample_enquiry, name="Suresh", phone="+91 90000 00001", city="Kolhapur", message="Need cultivator quotation please." ),
    ).json()
    assert second["id"] != eid

    listing = admin_client.get("/api/v1/admin/enquiries", params={"status": "new"}).json()
    assert listing["total"] == 2

    search = admin_client.get("/api/v1/admin/enquiries", params={"q": "Kolhapur"}).json()
    assert search["total"] == 1
    assert search["items"][0]["name"] == "Suresh"

    # status change records history + note
    updated = admin_client.patch(
        f"/api/v1/admin/enquiries/{eid}",
        json={"status": "contacted", "note": "Called customer, shared basic details."},
    )
    assert updated.status_code == 200
    item = updated.json()["item"]
    assert item["status"] == "contacted"
    kinds = [n["kind"] for n in item["notes"]]
    assert "status" in kinds and "note" in kinds

    note = admin_client.post(f"/api/v1/admin/enquiries/{eid}/notes", json={"note": "Quotation sent on WhatsApp."})
    assert note.status_code == 201
    fetched = admin_client.get(f"/api/v1/admin/enquiries/{eid}").json()["item"]
    assert len(fetched["notes"]) == 3

    assert admin_client.patch(f"/api/v1/admin/enquiries/{eid}", json={"status": "bogus"}).status_code == 422
    assert admin_client.get("/api/v1/admin/enquiries/999999").status_code == 404

    overview = admin_client.get("/api/v1/admin/overview").json()
    assert overview["total_enquiries"] == 2
    assert overview["enquiries_by_status"]["contacted"] == 1
    assert overview["pending_enquiries"] == 1


# ------------------------------------------------------------------ admin gallery management
def test_admin_gallery_crud(admin_client):
    created = admin_client.post(
        "/api/v1/admin/gallery",
        json={
            "url": "/images/products/tractor-trolley/primary.webp",
            "alt_en": "Gallery test",
            "category": "trolleys-trailers",
            "sort_order": 99,
        },
    )
    assert created.status_code == 201
    gid = created.json()["item"]["id"]

    # unsafe URL rejected
    bad = admin_client.post(
        "/api/v1/admin/gallery",
        json={"url": "javascript:alert(1)", "alt_en": "bad", "category": "trolleys-trailers"},
    )
    assert bad.status_code == 422
    bad = admin_client.post(
        "/api/v1/admin/gallery",
        json={"url": "/images/../../etc/passwd", "alt_en": "bad", "category": "trolleys-trailers"},
    )
    assert bad.status_code == 422

    assert admin_client.patch(f"/api/v1/admin/gallery/{gid}", json={"is_active": False}).status_code == 200
    public_gallery = admin_client.get("/api/v1/gallery").json()["items"]
    assert all(g["id"] != gid for g in public_gallery)
    assert admin_client.delete(f"/api/v1/admin/gallery/{gid}").status_code == 200


# ------------------------------------------------------------------ uploads
def test_admin_upload_validation(admin_client, monkeypatch):
    ok = admin_client.post(
        "/api/v1/admin/uploads",
        files={"file": ("machine.png", _png_bytes(), "image/png")},
    )
    assert ok.status_code == 201, ok.text
    body = ok.json()
    assert body["url"].startswith("/uploads/") and body["url"].endswith(".webp")
    served = admin_client.get(body["url"])
    assert served.status_code == 200 and served.headers["content-type"].startswith("image/")

    # wrong MIME type
    bad_type = admin_client.post(
        "/api/v1/admin/uploads",
        files={"file": ("evil.svg", b"<svg onload=alert(1)></svg>", "image/svg+xml")},
    )
    assert bad_type.status_code == 415

    # disguised file (not a real image)
    fake = admin_client.post(
        "/api/v1/admin/uploads",
        files={"file": ("fake.png", b"definitely not an image", "image/png")},
    )
    assert fake.status_code == 400

    # oversized file
    monkeypatch.setattr(settings, "max_upload_bytes", 100)
    too_big = admin_client.post(
        "/api/v1/admin/uploads",
        files={"file": ("big.png", _png_bytes(), "image/png")},
    )
    assert too_big.status_code == 413

    # unauthenticated upload
    admin_client.post("/api/v1/admin/auth/logout")
    unauth = admin_client.post(
        "/api/v1/admin/uploads",
        files={"file": ("machine.png", _png_bytes(), "image/png")},
    )
    assert unauth.status_code == 401
