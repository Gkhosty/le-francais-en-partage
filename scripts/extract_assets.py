"""Generate the site's raster assets from the source PDFs.

Usage: python3 -I scripts/extract_assets.py public/docs public/img

Covers come from the booklet "Le français en partage" (embedded rasters) so the
site shows exactly what the mock-up shows; covers drawn as vectors in the
booklet are rendered from the document's own first page, or cropped from the
booklet render when the document file is missing.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BOOKLET = ROOT / "maquette/Le_francais_en_partage_livret_A4-5.pdf"
COVER_WIDTH = 620
REF_DPI = 110  # crop coordinates in documents.json are expressed at this resolution

# p1 mosaic (left to right, row by row), p4 table-of-contents thumbnails, logo, Qualiopi.
MOSAIC_IDS = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26]
MINI_IDS = {
    35: "illettrisme", 36: "alpha", 37: "a11", 38: "a1", 39: "a2", 40: "b1", 41: "b2",
    42: "dilf", 43: "delfa1", 44: "delfa2", 45: "civique", 46: "outils-apprendre",
    47: "outils-former", 48: "numerique", 49: "ia", 50: "ecole",
    51: "travail-a1-1", 52: "travail-a1-2", 53: "travail-a1-3",
    54: "travail-a2-1", 55: "travail-a2-2", 56: "travail-a2-3",
}


def extract_booklet_images(booklet: Path, tmp: Path) -> dict[int, Path]:
    subprocess.run(["pdfimages", "-png", str(booklet), str(tmp / "i")], check=True)
    return {int(p.stem.split("-")[1]): p for p in tmp.glob("i-*.png")}


def with_mask(images: dict[int, Path], idx: int) -> Image.Image:
    """Return image idx, applying the soft mask stored at idx + 1 when present."""
    img = Image.open(images[idx]).convert("RGB")
    mask_path = images.get(idx + 1)
    if mask_path is not None:
        mask = Image.open(mask_path)
        if mask.mode == "L" and mask.size == img.size:
            img = img.convert("RGBA")
            img.putalpha(mask)
    return img


def save_webp(img: Image.Image, dest: Path, width: int | None = None) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if width and img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(dest, "WEBP", quality=84, method=6)


def render_first_page(pdf: Path) -> Image.Image:
    doc = pdfium.PdfDocument(str(pdf))
    page = doc[0]
    scale = COVER_WIDTH / page.get_width()
    return page.render(scale=scale).to_pil().convert("RGB")


def crop_booklet(booklet_doc: pdfium.PdfDocument, page_no: int, box: list[float], erase: list[float] | None) -> Image.Image:
    """Crop a cover drawn in the booklet. `erase` (relative to the crop) hides the booklet's own page badge,
    which the site draws itself, by filling it with the cover colour found just left of it."""
    scale = 4
    img = booklet_doc[page_no - 1].render(scale=scale).to_pil().convert("RGB")
    factor = scale * 72 / REF_DPI
    img = img.crop(tuple(round(v * factor) for v in box))
    if erase:
        x0, y0, x1, y1 = (round(v * factor) for v in erase)
        fill = img.getpixel((max(x0 - 4, 0), (y0 + y1) // 2))
        img.paste(fill, (x0, y0, min(x1, img.width), min(y1, img.height)))
    return img


def main() -> None:
    docs_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    booklet = BOOKLET
    catalog = json.loads((ROOT / "src/data/documents.json").read_text(encoding="utf-8"))
    booklet_doc = pdfium.PdfDocument(str(booklet))

    with tempfile.TemporaryDirectory() as tmp_name:
        images = extract_booklet_images(booklet, Path(tmp_name))

        for doc in catalog:
            cover = doc["cover"]
            dest = out_dir / "covers" / f"{doc['id']}.webp"
            if "booklet" in cover:
                img = Image.open(images[cover["booklet"]]).convert("RGB")
            elif "crop" in cover:
                page_no, *box = cover["crop"]
                img = crop_booklet(booklet_doc, page_no, box, cover.get("erase"))
            else:
                img = render_first_page(docs_dir / doc["file"])
            save_webp(img, dest, COVER_WIDTH)

        for n, idx in enumerate(MOSAIC_IDS, start=1):
            save_webp(Image.open(images[idx]).convert("RGB"), out_dir / "mosaic" / f"m{n:02d}.webp", 400)

        for idx, name in MINI_IDS.items():
            save_webp(Image.open(images[idx]).convert("RGB"), out_dir / "mini" / f"{name}.webp")

        logo = with_mask(images, 1)
        logo.save(out_dir / "logo-emmaus-solidarite.png", optimize=True)
        save_webp(logo, out_dir / "logo-emmaus-solidarite.webp", 900)
        save_webp(with_mask(images, 220), out_dir / "qualiopi.webp")

    print(f"{len(catalog)} covers written to {out_dir}")


if __name__ == "__main__":
    main()
