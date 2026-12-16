#!/usr/bin/env python3
"""Copy selected original photographs into organised, optimised WebP assets.
Originals in public/images/<old folders> are never modified or deleted."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS = ROOT / "public" / "images"
IMG = ROOT / "frontend" / "public" / "images"

MAP = {
    # Tractor trolley (5 real photos)
    "products/tractor-trolley/primary.webp":   "trailers/WhatsApp Image 2026-12-15 at 11.13.34 PM.jpeg",
    "products/tractor-trolley/side.webp":      "trailers/WhatsApp Image 2026-12-15 at 11.13.41 PM (1).jpeg",
    "products/tractor-trolley/angle.webp":     "tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.33 PM (2).jpeg",
    "products/tractor-trolley/side-alt.webp":  "tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.41 PM (2).jpeg",
    "products/tractor-trolley/workshop.webp":  "tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.38 PM.jpeg",
    # Tractor front dozer (2 colours)
    "products/tractor-front-dozer/primary.webp": "tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (1).jpeg",
    "products/tractor-front-dozer/red-variant.webp": "tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (2).jpeg",
    # Land leveler / rear blade
    "products/land-leveler/primary.webp":  "trailers/WhatsApp Image 2026-12-15 at 11.13.42 PM.jpeg",
    "products/land-leveler/rear-view.webp": "tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.33 PM (3).jpeg",
    # Cultivator
    "products/tractor-cultivator/primary.webp": "cultivators/WhatsApp Image 2026-12-15 at 11.13.32 PM (1).jpeg",
    "products/tractor-cultivator/closeup.webp": "cultivators/WhatsApp Image 2026-12-15 at 11.13.31 PM (1).jpeg",
    "products/tractor-cultivator/wrapped.webp": "cultivators/WhatsApp Image 2026-12-15 at 11.13.38 PM (1).jpeg",
    # Hero (best real machinery photograph: green tractor + dozer on field edge)
    "hero/hero-dozer.webp": "tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (1).jpeg",
    # Feature banners from real product photography
    "banners/trolley-feature.webp": "trailers/WhatsApp Image 2026-12-15 at 11.13.34 PM.jpeg",
    "banners/dozer-feature.webp": "tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (2).jpeg",
}

def main():
    for dest, src in MAP.items():
        src_path = ORIGINALS / src
        dest_path = IMG / dest
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src_path).convert("RGB")
        max_w = 2000
        if im.width > max_w:
            ratio = max_w / im.width
            im = im.resize((max_w, int(im.height * ratio)), Image.LANCZOS)
        im.save(dest_path, "WEBP", quality=86, method=6)
        print(f"{dest}  <-  {src_path.name}  ({im.width}x{im.height}, {dest_path.stat().st_size//1024}KB)")

if __name__ == "__main__":
    main()
