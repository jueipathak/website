# Re-encodes portfolio images to WebP (max 1400px) and the hero image.
# Usage: python -I tools/optimize_images.py .
import glob, os, sys
from PIL import Image
root = sys.argv[1]
MAX = 1400
total_before = total_after = 0
for p in glob.glob(os.path.join(root, "assets/img/portfolio/**/*.webp"), recursive=True):
    total_before += os.path.getsize(p)
    im = Image.open(p)
    im.load()
    if max(im.size) > MAX:
        im.thumbnail((MAX, MAX), Image.LANCZOS)
    im = im.convert("RGB")
    im.save(p, "WEBP", quality=80, method=6)
    total_after += os.path.getsize(p)
print(f"portfolio: {total_before//1024} KB -> {total_after//1024} KB")
hero = os.path.join(root, "assets/img/hero-bg.webp")
im = Image.open(hero); im.load()
im.thumbnail((1280, 1280), Image.LANCZOS)
im.convert("RGB").save(hero, "WEBP", quality=70, method=6)
print("hero", os.path.getsize(hero)//1024, "KB")
