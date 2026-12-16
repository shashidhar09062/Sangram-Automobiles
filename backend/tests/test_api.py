import io

from PIL import Image

from app.config import settings
from app.rate_limit import limiter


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
def test_enquiry_persists_and_blocks_duplicates(client, sample_enquiry):
    r = client.post("/api/v1/enquiries", json=sample_enquiry)
    assert r.status_code == 201
    data = r.json()
    assert data["reference"].startswith("SA-")
    assert data["duplicate"] is False

    dup = client.post("/api/v1/enquiries", json=sample_enquiry)
    assert dup.status_code == 200
    assert dup.json()["duplicate"] is True
    assert dup.json()["reference"] == data["reference"]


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