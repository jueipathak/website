# Renders each story PDF into WebP page images: assets/books/<slug>/pNN.webp
# Usage: python -I tools/render_books.py <folder-with-PDFs> assets/books [width=760] [quality=78] [slug,slug]
# The PDFs are read only. Keep them outside the repo (they are large).
import fitz, os, sys, io
from PIL import Image

SRC = sys.argv[1]          # folder with the original PDFs (untrusted input, read only)
OUT = sys.argv[2]          # output root
WIDTH = int(sys.argv[3]) if len(sys.argv) > 3 else 760
QUALITY = int(sys.argv[4]) if len(sys.argv) > 4 else 78
ONLY = sys.argv[5].split(",") if len(sys.argv) > 5 else None

BOOKS = [
    ("1 Shailaputri.pdf", "shailaputri", "1. Shailaputri"),
    ("2 Brahmacharini.pdf", "brahmacharini", "2. Brahmacharini"),
    ("3 Chandraghanta.pdf", "chandraghanta", "3. Chandraghanta"),
    ("4 Kushmanda.pdf", "kushmanda", "4. Kushmanda"),
    ("5 Skandamata.pdf", "skandamata", "5. Skandamata"),
    ("6 Katyayini.pdf", "katyayini", "6. Katyayini"),
    ("7 Kalratri.pdf", "kalratri", "7. Kalratri"),
    ("8 Mahagauri.pdf", "mahagauri", "8. Mahagauri"),
    ("9 Siddhidatri.pdf", "siddhidatri", "9. Siddhidatri"),
    ("Junglat-Kay-Challay.pdf", "junglat-kay-challay", "Junglat Kay Challay?"),
]

for fname, slug, title in BOOKS:
    if ONLY and slug not in ONLY:
        continue
    path = os.path.join(SRC, fname)
    doc = fitz.open(path)
    outdir = os.path.join(OUT, slug)
    os.makedirs(outdir, exist_ok=True)
    pages = []
    total = 0
    w_px = h_px = 0
    for i, page in enumerate(doc, start=1):
        scale = WIDTH / page.rect.width
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        w_px, h_px = img.size
        buf = io.BytesIO()
        img.save(buf, "WEBP", quality=QUALITY, method=6)
        name = f"p{i:02d}.webp"
        with open(os.path.join(outdir, name), "wb") as f:
            f.write(buf.getvalue())
        total += len(buf.getvalue())
        pages.append(name)
    print(f"{slug}: {len(pages)} pages, {w_px}x{h_px}, {total//1024} KB")
    doc.close()

