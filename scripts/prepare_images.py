"""Turns the raw brand uploads into optimized web assets.
Usage: python3 scripts/prepare_images.py <uploads_dir> <public_dir>
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw

U, P = sys.argv[1], sys.argv[2]
IMG = os.path.join(P, "images")
os.makedirs(os.path.join(IMG, "products"), exist_ok=True)

def save_webp(im, name, widths, q=80):
    im = im.convert("RGB")
    for w in widths:
        w2 = min(w, im.width)
        h2 = round(im.height * w2 / im.width)
        im.resize((w2, h2), Image.LANCZOS).save(os.path.join(IMG, "products", f"{name}-{w}.webp"), "WEBP", quality=q, method=6)

# High resolution product photos: 480 and 960 widths
photos = {
    "mini-pizza-box": "8b5f3c69-image.png",
    "honey-cake": "eec3f877-image.png",
    "honey-cake-slice": "06d541b5-image.png",
    "mini-sandwich-box": "724f2c1d-image.png",
    "kids-snack-box": "88d2ecc2-image.png",
    "breakfast-box": "63a955c2-image.png",
    "chocolate-box": "eea4d66c-image.png",
    "cinnamon-rolls": "16a73110-image.png",
}
for name, f in photos.items():
    im = Image.open(os.path.join(U, f))
    if name == "cinnamon-rolls":  # very tall photo, crop to 4:5 around the front rolls
        h = round(im.width * 1.25)
        top = im.height - h - 80
        im = im.crop((0, top, im.width, top + h))
    save_webp(im, name, [480, 960])

# Low resolution sources (Instagram highlights, menu collage): one small thumbnail each
def thumb(src, box, name):
    im = Image.open(os.path.join(U, src)).convert("RGB").crop(box)
    im.save(os.path.join(IMG, "products", f"{name}-240.webp"), "WEBP", quality=88)
    im.save(os.path.join(IMG, "products", f"{name}-480.webp"), "WEBP", quality=88)

hl1, hl2, menu = "ad6c9ae8-image.png", "b16d5ad8-image.png", "621dc0ba-image.png"
thumb(hl1, (18, 95, 148, 225), "cookie-pie")
thumb(hl1, (156, 80, 286, 210), "brownies-cake")
thumb(hl1, (303, 108, 392, 205), "cinnabon-extra-nuts")
thumb(hl2, (44, 75, 155, 215), "mango-tiramisu")
thumb(hl2, (300, 95, 409, 175), "donuts")
row1, row2 = (562, 690), (772, 900)
thumb(menu, (22, row1[0], 232, row1[1]), "box-550")
thumb(menu, (256, row1[0], 466, row1[1]), "box-460")
thumb(menu, (490, row1[0], 700, row1[1]), "box-350")
thumb(menu, (22, row2[0], 232, row2[1]), "box-290")
thumb(menu, (256, row2[0], 466, row2[1]), "box-150")
thumb(menu, (490, row2[0], 700, row2[1]), "box-480")

# Logo: remove the white background (color to alpha against white)
def color_to_alpha(im):
    a = np.asarray(im.convert("RGB")).astype(float)
    alpha = np.max((255 - a) / 255, axis=2)
    alpha = np.clip((alpha - 0.04) / 0.96, 0, 1)
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None]) * 255) / safe, 0, 255)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

logo = Image.open(os.path.join(U, "04bf6eb3-image.png"))
full = color_to_alpha(logo.crop((105, 86, 602, 498)))
full.save(os.path.join(IMG, "logo.png"), optimize=True)
full.resize((full.width // 2, full.height // 2), Image.LANCZOS).save(os.path.join(IMG, "logo-sm.png"), optimize=True)
mark = color_to_alpha(logo.crop((280, 142, 440, 310)))
mark.save(os.path.join(IMG, "logo-mark.png"), optimize=True)

# Favicon and app icon: mark on blush circle
def icon(size):
    bg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(bg)
    d.ellipse((0, 0, size - 1, size - 1), fill=(251, 236, 232, 255))
    m = mark.copy()
    s = int(size * 0.72)
    m.thumbnail((s, s), Image.LANCZOS)
    bg.alpha_composite(m, ((size - m.width) // 2, (size - m.height) // 2))
    return bg
icon(512).save(os.path.join(P, "icon-512.png"))
icon(180).save(os.path.join(P, "apple-icon.png"))
icon(64).save(os.path.join(P, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Open Graph image 1200x630: cream panel with logo + honey cake photo
og = Image.new("RGB", (1200, 630), (251, 245, 241))
cake = Image.open(os.path.join(U, "eec3f877-image.png")).convert("RGB")
cw = 600
cake = cake.resize((cw, round(cake.height * cw / cake.width)), Image.LANCZOS)
top = (cake.height - 630) // 2
og.paste(cake.crop((0, top, cw, top + 630)), (600, 0))
lg = full.copy(); lg.thumbnail((470, 470), Image.LANCZOS)
og.paste(lg, ((600 - lg.width) // 2, (630 - lg.height) // 2), lg)
og.save(os.path.join(P, "og.jpg"), "JPEG", quality=86)
print("done")
