# Makes a 480px cover (cover.webp) for each book from its first page.
# Usage: python -I tools/make_covers.py .
import glob, os, sys
from PIL import Image
root = sys.argv[1]
for d in sorted(glob.glob(os.path.join(root, "assets/books/*/"))):
    src = os.path.join(d, "p01.webp")
    im = Image.open(src); im.load()
    w = 480
    h = round(im.height * w / im.width)
    out = im.convert("RGB").resize((w, h), Image.LANCZOS)
    out.save(os.path.join(d, "cover.webp"), "WEBP", quality=80, method=6)
    print(os.path.basename(d.rstrip("/\\")), w, h, round(im.width / im.height, 4), os.path.getsize(os.path.join(d, "cover.webp")) // 1024, "KB")
im = Image.open(os.path.join(root, "assets/img/my-profile-img.webp")); print("profile", im.size)
