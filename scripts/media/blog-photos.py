"""Blog guide photos: python3 scripts/media/blog-photos.py [preview.jpg]   (needs Pillow, numpy)
Every picture is 1600x1000. "p" = clean product photo, whole product kept inside the area that every frame on the
site shows (header, card, phone card, article). "c" = real photo cropped to 16:10 around (x, y). Tone and crop only.
Also writes image/alt lines into the English and Hindi guides."""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
PICS = ROOT.parents[1] / "HM pictures"
LIB = PICS / "Product Photos/Clean Product Photos"
WEB = PICS / "Website Ready Photos (Godown and Shop, Mar 2026)"
OUT = ROOT / "public/blog"
W, H = 1600, 1000

def find(name):
    if name.startswith("@"):
        return ROOT / "public" / name[1:]
    hits = [p for d in (LIB, WEB, PICS) for p in d.rglob("*") if p.name.startswith(name) and p.suffix.lower() in (".jpg", ".png", ".webp", ".jpeg")]
    if not hits:
        raise SystemExit(f"not found: {name}")
    return hits[0]

def product(im, lead):
    im = im.convert("RGBA")
    flat = Image.new("RGBA", im.size, "white"); flat.alpha_composite(im)
    a = np.asarray(flat.convert("RGB")).astype("float32")
    a = np.clip(a * 255 / 246, 0, 255)                       # near-white paper becomes pure white
    ink = (a.min(axis=2) < 236)
    ys = np.where(ink.sum(1) > 2)[0]; xs = np.where(ink.sum(0) > 2)[0]
    im = Image.fromarray(a.astype("uint8")).crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
    bw, bh = (1080, 770) if lead else (1360, 880)
    s = min(bw / im.width, bh / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    y, x = np.mgrid[0:H, 0:W].astype("float32")
    g = 1 - 0.07 * np.clip(np.hypot((x - W / 2) / W, (y - H * .45) / H) / .7, 0, 1) ** 2
    bg = np.stack([g * 246, g * 247, g * 248], 2)
    m = np.ones((H, W, 3), "float32"); x0, y0 = (W - im.width) // 2, (H - im.height) // 2 + (45 if lead else 0)  # lead sits lower: the header's dots cover its top edge
    m[y0:y0 + im.height, x0:x0 + im.width] = np.asarray(im) / 255
    return Image.fromarray(np.clip(bg * m, 0, 255).astype("uint8"))

def photo(im, fx, fy, zoom):
    im = im.convert("RGB"); w, h = im.size
    cw = min(w, h * 1.6) / zoom; ch = cw / 1.6
    x = min(max(fx * w - cw / 2, 0), w - cw); y = min(max(fy * h - ch / 2, 0), h - ch)
    im = im.crop((round(x), round(y), round(x + cw), round(y + ch)))
    tw = 1600 if cw > 1000 else 1200
    im = im.resize((tw, round(tw / 1.6)), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(1.2, 45, 2)) if cw < 1200 else im

def main():
    guides = json.loads((Path(__file__).with_suffix(".json")).read_text("utf-8"))
    made = []
    for slug, pics in guides.items():
        rows = {"en": [], "hi": []}
        for n, (key, kind, src, en, hi, *rest) in enumerate(pics, 1):
            if kind != "keep":
                im = Image.open(find(src))
                im = product(im, n == 1) if kind == "p" else photo(im, *(rest[0] if rest else (.5, .5, 1)))
                im.save(OUT / f"{key}.webp", quality=84, method=6)
            made.append((slug, n, OUT / f"{key}.webp"))
            f = "image" if n == 1 else f"image{n}"
            rows["en"] += [f'{f}: "/blog/{key}.webp"', f'{f}Alt: "{en}"']; rows["hi"].append(f'{f}Alt: "{hi}"')
        for lang, d in (("en", "posts"), ("hi", "posts-hi")):
            p = ROOT / f"content/blog/{d}/{slug}.md"; _, fm, body = p.read_text("utf-8").split("---\n", 2)
            keep = [l for l in fm.splitlines() if not re.match(r"image[23]?(Alt)?:|imagePosition:", l)]
            if len(pics) < 3: keep = [l for l in keep if not l.startswith("image3At")]
            at = next((i + 1 for i, l in enumerate(keep) if l.startswith("category")), len(keep))
            p.write_text("---\n" + "\n".join(keep[:at] + rows[lang] + keep[at:]) + "\n---\n" + body, "utf-8")
    if len(sys.argv) > 1:
        from PIL import ImageDraw
        s = Image.new("RGB", (6 * 330, (len(made) + 5) // 6 * 228), "white"); d = ImageDraw.Draw(s)
        for i, (slug, n, p) in enumerate(made):
            t = Image.open(p).convert("RGB").resize((326, 204)); s.paste(t, (i % 6 * 330, i // 6 * 228)); d.text((i % 6 * 330 + 2, i // 6 * 228 + 207), f"{slug[:40]} {n}", fill="black")
        s.save(sys.argv[1], quality=90)
    print(len(made), "photos,", len(guides), "guides")

main()
