"""Prepare photorealistic guestbook assets.

Raw photographs live in <repo>/.tmp/gen (one-off AI renders, not committed).
This script removes the render watermark, crops the mobile variant, extracts a
transparent pushpin and builds a neutral white paper texture.

Run:  python frontend/scripts/prepare-guestbook-assets.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / ".tmp" / "gen"
OUT = ROOT / "frontend" / "public" / "assets" / "guestbook"
PREVIEW = ROOT / ".tmp" / "gen" / "preview"

DESK_SRC = RAW / "Photorealistic_interior_photog_2026-12-01T07-06-36.png"
MOB_SRC = RAW / "Photorealistic_interior_photog_2026-12-01T07-07-15.png"
PIN_SRC = RAW / "Photorealistic_close_up_produc_2026-12-01T07-07-26.png"
PAPER_SRC = Path(__file__).resolve().parent / "source" / "paper.jpg"


def tone(im: Image.Image, gamma: float = 0.86, gain: float = 1.04, highlight: float = 2.4, start: float = 0.78) -> Image.Image:
    """Lift the render's low exposure so the wall sits close to the page surface.

    The shoulder curve is masked to the highlights: the plaster wall is pushed
    towards the page background while the oak frame and linen keep their depth.
    """
    arr = np.asarray(im.convert("RGB")).astype(np.float32) / 255.0
    arr = np.clip(np.power(np.clip(arr, 0, 1), gamma) * gain, 0, 1)
    lum = arr.mean(axis=2, keepdims=True)
    weight = np.clip((lum - start) / (0.96 - start), 0, 1)
    weight = weight * weight * (3 - 2 * weight)
    shoulder = 1.0 - np.power(1.0 - arr, highlight)
    arr = arr * (1 - weight) + shoulder * weight
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))


def crop_desktop(im: Image.Image) -> Image.Image:
    """Trim the render watermark and re-centre the board on the wall."""
    im = im.convert("RGB")
    w, h = im.size
    box = (int(w * 0.078), int(h * 0.029), int(w * 0.920), int(h * 0.930))
    return im.crop(box)


def crop_mobile(im: Image.Image) -> Image.Image:
    """Keep the board plus a small wall margin; drop the watermark by cropping."""
    im = im.convert("RGB")
    w, h = im.size
    box = (int(w * 0.135), int(h * 0.155), int(w * 0.875), int(h * 0.835))
    crop = im.crop(box)

    # gentle neutralisation: the portrait render came out warmer/darker
    arr = np.asarray(crop).astype(np.float32)
    arr *= np.array([1.05, 1.07, 1.10], dtype=np.float32)
    arr = 255.0 * np.power(np.clip(arr / 255.0, 0, 1), 0.97)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def extract_pin(im: Image.Image) -> Image.Image:
    """Knock out the seamless white backdrop and keep the metal pushpin."""
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape

    corners = np.concatenate([
        rgb[:40, :40].reshape(-1, 3), rgb[:40, -40:].reshape(-1, 3),
        rgb[-40:, :40].reshape(-1, 3), rgb[-40:, -40:].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)

    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    mask = (dist > 38).astype(np.uint8) * 255
    mask_im = Image.fromarray(mask, "L")

    # fill interior holes (specular highlights read as background)
    inv = Image.fromarray(255 - mask, "L")
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        ImageDraw.floodfill(inv, seed, 0, thresh=10)
    holes = np.asarray(inv) > 128
    filled = np.asarray(mask_im).copy()
    filled[holes] = 255

    # keep the largest blob only
    blob = Image.fromarray(filled, "L")
    labels = Image.new("L", blob.size, 0)
    arr = np.asarray(blob)
    best_seed, best_area = None, 0
    for seed in [(w // 2, h // 2), (w // 2, int(h * 0.4)), (w // 2, int(h * 0.6))]:
        probe = blob.copy()
        ImageDraw.floodfill(probe, seed, 128, thresh=0)
        area = int((np.asarray(probe) == 128).sum())
        if area > best_area:
            best_area, best_seed = area, seed
    if best_seed:
        labels = blob.copy()
        ImageDraw.floodfill(labels, best_seed, 128, thresh=0)
        arr = (np.asarray(labels) == 128).astype(np.uint8) * 255

    alpha = Image.fromarray(arr, "L").filter(ImageFilter.MinFilter(3))  # shave 1px
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.1))

    out = im.convert("RGB").copy()
    out.putalpha(alpha)

    bbox = alpha.getbbox()
    if bbox:
        out = out.crop(bbox)

    # place on square canvas with breathing room
    side = int(max(out.size) * 1.12)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(out, ((side - out.size[0]) // 2, (side - out.size[1]) // 2), out)
    return canvas.resize((160, 160), Image.LANCZOS)


def build_paper(src: Path) -> Image.Image:
    """Turn the warm paper photo into a neutral white sheet with fine fibres."""
    im = Image.open(src).convert("RGB")
    gray = np.asarray(im.convert("L")).astype(np.float32)
    gray -= gray.mean()
    tex = np.clip(248.0 + gray * 1.6, 214, 255)
    rgb = np.stack([tex * 1.0, tex * 0.996, tex * 0.985], axis=2)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def preview_transparent(im: Image.Image, checker: int = 12) -> Image.Image:
    w, h = im.size
    bg = Image.new("RGB", (w, h), "#e8e4dc")
    d = ImageDraw.Draw(bg)
    for y in range(0, h, checker):
        for x in range(0, w, checker):
            if (x // checker + y // checker) % 2:
                d.rectangle([x, y, x + checker - 1, y + checker - 1], fill="#cfc9be")
    bg.paste(im, (0, 0), im)
    return bg


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PREVIEW.mkdir(parents=True, exist_ok=True)

    desk = tone(crop_desktop(Image.open(DESK_SRC)))
    desk.save(OUT / "board-desk.webp", "WEBP", quality=84, method=6)
    desk.save(PREVIEW / "board-desk.jpg", "JPEG", quality=90)
    print("board-desk", desk.size, (OUT / "board-desk.webp").stat().st_size // 1024, "KB")

    mob = tone(crop_mobile(Image.open(MOB_SRC)), gamma=0.88, gain=1.0, highlight=1.5, start=0.86)
    mob.save(OUT / "board-mobile.webp", "WEBP", quality=84, method=6)
    mob.save(PREVIEW / "board-mobile.jpg", "JPEG", quality=90)
    print("board-mobile", mob.size, (OUT / "board-mobile.webp").stat().st_size // 1024, "KB")

    pin = extract_pin(Image.open(PIN_SRC))
    pin.save(OUT / "pin-nickel.png", "PNG", optimize=True)
    preview_transparent(pin, 10).save(PREVIEW / "pin-nickel.png")
    print("pin-nickel", pin.size, (OUT / "pin-nickel.png").stat().st_size // 1024, "KB")

    paper = build_paper(PAPER_SRC)
    paper.save(OUT / "paper-white.webp", "WEBP", quality=88, method=6)
    paper.save(PREVIEW / "paper-white.jpg", "JPEG", quality=90)
    print("paper-white", paper.size, (OUT / "paper-white.webp").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
