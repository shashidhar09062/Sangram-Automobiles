# Image Inventory

All imagery on the website is **real photography supplied in the project**. No stock photos and no AI-generated images are used. The two attempted AI support-image generations timed out and were not included.

## How assets are handled

- **Originals** live in `public/images/<category>/WhatsApp Image ….jpeg` and are preserved untouched (17 JPEG originals).
- **Served assets** are optimised WebP copies in `frontend/public/images/` (deeply nested product folders, hero and feature banners). `next/image` serves them as AVIF/WebP at responsive widths.
- Generation script: `scripts/organize-assets.py` (reads from root `public/images`, writes only to `frontend/public/images`; never modifies originals).
- WebP settings: max width 2000 px (originals are ≤1600 px), quality 86, method 6.

## Original photographs (17)

| # | Original file (`public/images/…`) | Dimensions | Status |
|---|---|---|---|
| 1 | `trailers/WhatsApp Image 2026-12-15 at 11.13.34 PM.jpeg` | 1600×1200 | Used — trolley primary |
| 2 | `trailers/WhatsApp Image 2026-12-15 at 11.13.41 PM (1).jpeg` | 1600×1200 | Used — trolley side |
| 3 | `trailers/WhatsApp Image 2026-12-15 at 11.13.42 PM.jpeg` | 1600×720 | Used — land leveler primary |
| 4 | `tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.33 PM (2).jpeg` | 1600×1200 | Used — trolley angle |
| 5 | `tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.38 PM.jpeg` | 899×1599 | Used — trolley workshop (portrait, cropped by layout) |
| 6 | `tractor-trolleys/WhatsApp Image 2026-12-15 at 11.13.41 PM (2).jpeg` | 1599×899 | Used — trolley side-alt |
| 7 | `tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (1).jpeg` | 1600×1200 | Used — front dozer primary + hero |
| 8 | `tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.34 PM (2).jpeg` | 1600×720 | Used — red front dozer + feature banner |
| 9 | `tractor-dozers/WhatsApp Image 2026-12-15 at 11.13.33 PM (3).jpeg` | 1600×720 | Used — land leveler rear view |
| 10 | `cultivators/WhatsApp Image 2026-12-15 at 11.13.32 PM (1).jpeg` | 1600×720 | Used — cultivator primary |
| 11 | `cultivators/WhatsApp Image 2026-12-15 at 11.13.31 PM (1).jpeg` | 960×1280 | Used — cultivator close-up |
| 12 | `cultivators/WhatsApp Image 2026-12-15 at 11.13.38 PM (1).jpeg` | 1600×720 | Used — wrapped cultivator |
| 13 | `hero/WhatsApp Image 2026-12-16 at 12.55.45 AM.jpeg` | 927×1600 | **Excluded** — personal portrait; not used anywhere on the site |
| 14 | `banners/WhatsApp Image 2026-12-15 at 11.13.44 PM (1).jpeg` | 1600×1000 | **Excluded** — outdated promo banner (old phone number) |
| 15 | `banners/WhatsApp Image 2026-12-15 at 11.13.44 PM (2).jpeg` | 1600×1000 | **Excluded** — outdated promo banner |
| 16 | `banners/WhatsApp Image 2026-12-15 at 11.13.45 PM (1).jpeg` | 1600×1000 | **Excluded** — outdated promo banner |
| 17 | `banners/WhatsApp Image 2026-12-15 at 11.13.45 PM.jpeg` | 1600×1000 | **Excluded** — outdated promo banner |

The excluded original banners remain in root `public/images/banners/` for archival purposes only; they are **not** copied into `frontend/public`, so they are never served by the website. The old phone number appearing in some original workshop photographs is part of the physical machinery/workshop signage in the photograph and is not used as contact text; all website contact copy uses **+91 86693 71998**.

## Served WebP assets (15 files, 3.7 MB total)

| Served path (`frontend/public/images/…`) | Source original | Dimensions | Size |
|---|---|---|---|
| `products/tractor-trolley/primary.webp` | #1 trailers 11.13.34 PM | 1600×1200 | 225 KB |
| `products/tractor-trolley/side.webp` | #2 trailers 11.13.41 PM (1) | 1600×1200 | 227 KB |
| `products/tractor-trolley/angle.webp` | #4 tractor-trolleys 11.13.33 PM (2) | 1600×1200 | 236 KB |
| `products/tractor-trolley/side-alt.webp` | #6 tractor-trolleys 11.13.41 PM (2) | 1599×899 | 250 KB |
| `products/tractor-trolley/workshop.webp` | #5 tractor-trolleys 11.13.38 PM | 899×1599 | 282 KB |
| `products/tractor-front-dozer/primary.webp` | #7 dozers 11.13.34 PM (1) | 1600×1200 | 332 KB |
| `products/tractor-front-dozer/red-variant.webp` | #8 dozers 11.13.34 PM (2) | 1600×720 | 281 KB |
| `products/land-leveler/primary.webp` | #3 trailers 11.13.42 PM | 1600×720 | 218 KB |
| `products/land-leveler/rear-view.webp` | #9 dozers 11.13.33 PM (3) | 1600×720 | 196 KB |
| `products/tractor-cultivator/primary.webp` | #10 cultivators 11.13.32 PM (1) | 1600×720 | 307 KB |
| `products/tractor-cultivator/closeup.webp` | #11 cultivators 11.13.31 PM (1) | 960×1280 | 184 KB |
| `products/tractor-cultivator/wrapped.webp` | #12 cultivators 11.13.38 PM (1) | 1600×720 | 279 KB |
| `hero/hero-dozer.webp` | #7 dozers 11.13.34 PM (1) | 1600×1200 | 332 KB |
| `banners/trolley-feature.webp` | #1 trailers 11.13.34 PM | 1600×1200 | 225 KB |
| `banners/dozer-feature.webp` | #8 dozers 11.13.34 PM (2) | 1600×720 | 281 KB |

`banners/*.webp` are derived from real product photos, not from the excluded promotional banners. Originals #7 and #1 are intentionally reused for hero/feature placements.

## How images are used

- **Hero (home):** `hero/hero-dozer.webp`.
- **Product catalogue:** 5 trolley images, 2 front dozer, 2 land leveler, 3 cultivator. Exactly the real photos supplied; nothing fabricated.
- **Gallery:** 12 curated real photographs, filterable by the three categories.
- **Manufacturing page:** real workshop/machinery photography.
- **3D viewer fallback:** uses `products/tractor-trolley/primary.webp` when WebGL is unavailable or a rendering error occurs.
- **Alt text:** descriptive English alt text is stored for every seed image; Marathi/Kannada alt text falls back to English until an admin adds translations.

## Uploaded images (runtime)

Admin-uploaded images are stored in the backend upload path (`backend/uploads` locally, `backend_uploads` Docker volume). Uploads are validated with Pillow (JPEG/PNG/WebP only, ≤5 MB, 200–8000 px), EXIF-rotated, resized to max 2000 px width, converted to RGB WebP (quality 86) and given a random UUID filename. They are served under `/uploads/…` through the frontend proxy.
