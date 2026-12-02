#!/usr/bin/env python3
"""VOID VAULT — the Pillow painter that renders the four screenshots (1280x720 JPEG).

Painted, never flat: indigo gradient sky, blurred nebula clouds, starfield, grain,
banded shaded planets with halos and crescents, thick luminous orbit rings, a gold
comet trail, a burning-corona black hole, dark diamond rocks, gold shards.
Deterministic (seeded) — re-rendering produces byte-identical files.
"""
import hashlib
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1280, 720
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "screenshots")

# The save state — identical in every shot.
SAVE = dict(
    wave=10, waves=12, wave_name="GOLD RUSH", score="47,320", best="49,850",
    runs=41, lives=6, shards=58, hull=66, banked="12,400", mult=14,
    at_risk="8,400", boss_hp="3/6", timer="0:53",
)
LEDGER = [
    ("SLINGSHOT CHAINS x14", "14,200"),
    ("VAULT BANKED (3 BANKS)", "12,400"),
    ("SHARD HARVEST 58", "8,900"),
    ("GOLD RUSH WAVE BONUS", "6,100"),
    ("BOSS DAMAGE 3/6", "3,720"),
    ("FLARES DODGED 11", "2,000"),
]


def font(size, bold=True):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vgrad(w, h, stops):
    """Vertical gradient through the given [(pos, rgb)] stops."""
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        t = y / max(h - 1, 1)
        for i in range(len(stops) - 1):
            p0, c0 = stops[i]
            p1, c1 = stops[i + 1]
            if p0 <= t <= p1:
                f = (t - p0) / max(p1 - p0, 1e-9)
                col = lerp(c0, c1, f)
                break
        else:
            col = stops[-1][1]
        for x in range(w):
            px[x, y] = col
    return img


def glow_layer(w, h, cx, cy, r, color, peak):
    """A radial glow: a solid disc on its own layer, blurred, then composited."""
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (peak,))
    return layer.filter(ImageFilter.GaussianBlur(r * 0.55))


def paint_sky(rand):
    img = vgrad(W, H, [
        (0.0, (7, 10, 36)), (0.45, (18, 22, 58)),
        (0.8, (29, 20, 64)), (1.0, (18, 14, 46)),
    ])
    # Nebula clouds — big soft ellipses on a blurred layer.
    neb = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(neb)
    for (x, y, rx, ry, col) in [
        (220, 180, 280, 170, (124, 58, 237, 46)),
        (1020, 140, 260, 150, (217, 70, 159, 38)),
        (640, 560, 320, 170, (45, 212, 191, 26)),
        (900, 420, 220, 140, (245, 158, 11, 26)),
    ]:
        d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=col)
    neb = neb.filter(ImageFilter.GaussianBlur(60))
    img = Image.alpha_composite(img.convert("RGBA"), neb)
    # Starfield.
    d = ImageDraw.Draw(img)
    for _ in range(190):
        x, y = rand.random() * W, rand.random() * H
        r = 0.5 + rand.random() * 1.4
        a = int(70 + rand.random() * 165)
        col = (252, 211, 77, a) if rand.random() > 0.85 else (224, 231, 255, a)
        d.ellipse([x - r, y - r, x + r, y + r], fill=col)
    # Grain.
    for _ in range(900):
        x, y = rand.random() * W, rand.random() * H
        a = int(8 + rand.random() * 14)
        col = (255, 255, 255, a) if rand.random() > 0.5 else (0, 0, 0, a)
        d.rectangle([x, y, x + 1.4, y + 1.4], fill=col)
    return img


def paint_planet(img, x, y, r, pal):
    """Banded shaded sphere: halo, radial light, three bands, crescent highlight."""
    img.alpha_composite(glow_layer(W, H, x, y, int(r * 2.1), pal["halo_rgb"], 90))
    # Sphere shading: concentric circles, light (top-left) to dark.
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = 26
    for i in range(steps, 0, -1):
        t = i / steps
        rr = r * t
        # Light offset toward the top-left as the radius shrinks.
        ox = -r * 0.32 * (1 - t)
        oy = -r * 0.36 * (1 - t)
        col = lerp(pal["dark"], pal["light"], (1 - t) ** 0.8)
        d.ellipse([x + ox - rr, y + oy - rr, x + ox + rr, y + oy + rr], fill=col + (255,))
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([x - r, y - r, x + r, y + r], fill=255)
    # Bands, clipped to the disc.
    band = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    for i in range(3):
        by = y - r * 0.5 + i * r * 0.5
        bd.ellipse([x - r * 0.98, by - r * 0.16, x + r * 0.98, by + r * 0.16],
                   fill=pal["band"] + (72,))
    band.putalpha(Image.composite(band.split()[3], Image.new("L", (W, H), 0), mask))
    layer = Image.alpha_composite(layer, band)
    img.alpha_composite(layer, (0, 0))
    # Crescent highlight on the top-left rim.
    d = ImageDraw.Draw(img)
    d.arc([x - r + 2, y - r + 2, x + r - 2, y + r - 2], 160, 300,
          fill=(255, 255, 255, 150), width=3)


def paint_orbit(img, x, y, r, color):
    """A thick luminous orbit ring — never thin or dashed."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([x - (r + 46), y - (r + 46) * 0.42, x + (r + 46), y + (r + 46) * 0.42],
              outline=color + (220,), width=7)
    layer = layer.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.ellipse([x - (r + 46), y - (r + 46) * 0.42, x + (r + 46), y + (r + 46) * 0.42],
              outline=color + (255,), width=4)


def paint_comet(img, cx, cy, rx, ry, angle):
    """Gold trail along the orbit ellipse + a white-hot core."""
    trail = []
    for i in range(26):
        a = angle - (25 - i) * 0.045
        trail.append((cx + math.cos(a) * rx, cy + math.sin(a) * ry))
    for i, (x, y) in enumerate(trail):
        t = i / 25
        r = 2 + t * 5
        img.alpha_composite(glow_layer(W, H, int(x), int(y), int(r + 6), (251, 191, 36), int(90 * t)))
        d = ImageDraw.Draw(img)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(251, 191, 36, int(90 + 165 * t)))
    x = cx + math.cos(angle) * rx
    y = cy + math.sin(angle) * ry
    img.alpha_composite(glow_layer(W, H, int(x), int(y), 32, (253, 230, 138), 200))
    d = ImageDraw.Draw(img)
    d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(255, 251, 235, 255))
    return x, y


def paint_boss(img, x, y, r):
    """The Void King: a black disc with a burning corona."""
    img.alpha_composite(glow_layer(W, H, x, y, int(r * 2.2), (249, 115, 22), 130))
    img.alpha_composite(glow_layer(W, H, x, y, int(r * 1.4), (220, 38, 38), 90))
    d = ImageDraw.Draw(img)
    d.ellipse([x - r, y - r, x + r, y + r], fill=(5, 5, 5, 255))
    d.ellipse([x - r, y - r, x + r, y + r], outline=(251, 191, 36, 230), width=3)


def paint_rocks(img, rand):
    d = ImageDraw.Draw(img)
    for _ in range(14):
        x, y = 60 + rand.random() * (W - 120), 150 + rand.random() * (H - 240)
        r = 9 + rand.random() * 14
        a = rand.random() * math.pi
        pts = [
            (x + r * math.cos(a), y + r * math.sin(a)),
            (x + r * 0.8 * math.cos(a + math.pi / 2), y + r * 0.8 * math.sin(a + math.pi / 2)),
            (x - r * math.cos(a), y - r * math.sin(a)),
            (x - r * 0.8 * math.cos(a + math.pi / 2), y - r * 0.8 * math.sin(a + math.pi / 2)),
        ]
        d.polygon(pts, fill=(30, 27, 46, 255), outline=(226, 232, 240, 130))


def paint_shards(img, rand):
    d = ImageDraw.Draw(img)
    for _ in range(22):
        x, y = 80 + rand.random() * (W - 160), 140 + rand.random() * (H - 220)
        a = rand.random() * math.pi
        pts = [(x, y - 6), (x + 4, y), (x, y + 6), (x - 4, y)]
        img.alpha_composite(glow_layer(W, H, int(x), int(y), 10, (245, 158, 11), 90))
        d = ImageDraw.Draw(img)
        d.polygon(pts, fill=(252, 211, 77, 255))


# ---------------------------------------------------------------- HUD ---

def panel(d, x, y, w, h):
    d.rounded_rectangle([x, y, x + w, y + h], radius=8,
                        fill=(7, 10, 36, 184), outline=(245, 158, 11, 115), width=2)


def text(d, s, x, y, size, color, bold=True, anchor="la"):
    d.text((x, y), s, font=font(size, bold), fill=color + (255,), anchor=anchor)


def paint_hud(img):
    d = ImageDraw.Draw(img, "RGBA")
    s = SAVE
    # Score, top-left.
    panel(d, 16, 14, 300, 86)
    text(d, "SCORE", 30, 26, 15, (165, 180, 252))
    text(d, s["score"], 30, 42, 38, (251, 191, 36))
    text(d, f'BEST {s["best"]}  ·  RUNS {s["runs"]}', 30, 82, 13, (199, 210, 254))
    # Wave + timer, top-right.
    panel(d, W - 316, 14, 300, 86)
    text(d, f'WAVE {s["wave"]} OF {s["waves"]} · {s["wave_name"]}', W - 30, 26, 15,
         (165, 180, 252), anchor="ra")
    text(d, s["timer"], W - 30, 42, 38, (248, 250, 252), anchor="ra")
    text(d, "WAVE ENDS", W - 30, 82, 13, (199, 210, 254), anchor="ra")
    # Boss banner, top-centre.
    panel(d, 380, 14, 520, 86)
    text(d, "THE VOID KING", 640, 26, 15, (252, 165, 165), anchor="ma")
    text(d, f'HP {s["boss_hp"]}', 640, 46, 14, (248, 250, 252), anchor="ma")
    text(d, "[B] BURST 10  ·  [O] LOCK 5  ·  [K] BANK", 640, 68, 13,
         (253, 230, 138), anchor="ma")
    # The vault, bottom-left.
    panel(d, 16, H - 108, 420, 92)
    text(d, "VAULT", 30, H - 100, 15, (165, 180, 252))
    text(d, f'BANKED {s["banked"]}', 30, H - 82, 20, (251, 191, 36))
    for i in range(3):
        d.rectangle([30 + i * 26, H - 36, 30 + i * 26 + 20, H - 26], fill=(245, 158, 11, 255))
    text(d, f'UNBANKED x{s["mult"]}', 250, H - 82, 20, (248, 250, 252))
    text(d, f'{s["at_risk"]} AT RISK', 250, H - 56, 14, (248, 113, 113))
    # Vitals rail, bottom-right.
    panel(d, W - 436, H - 108, 420, 92)
    lives = "●" * s["lives"] + "○" * max(0, 6 - s["lives"])
    text(d, f"LIVES {lives}", W - 420, H - 100, 15, (248, 250, 252))
    text(d, f'HULL {s["hull"]}%', W - 420, H - 82, 22, (74, 222, 128))
    text(d, f'SHARDS {s["shards"]}', W - 220, H - 82, 22, (251, 191, 36))
    text(d, "FLARES · 2 INCOMING · 8s", W - 420, H - 56, 14, (252, 165, 165))


def headline(img, s, y, size, color):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((W / 2, y), s, font=font(size, True), fill=color + (255,), anchor="ma")
    layer = layer.filter(ImageFilter.GaussianBlur(12))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.text((W / 2, y), s, font=font(size, True), fill=color + (255,), anchor="ma")


def subhead(img, s, y, size, color):
    d = ImageDraw.Draw(img)
    d.text((W / 2, y), s, font=font(size, True), fill=color + (255,), anchor="ma")


def dim(img, alpha):
    layer = Image.new("RGBA", (W, H), (4, 6, 20, int(255 * alpha)))
    img.alpha_composite(layer)


# -------------------------------------------------------------- shots ---

PALS = {
    "AURELIA": dict(light=(253, 230, 138), mid=(217, 119, 6), dark=(120, 53, 15),
                    band=(146, 64, 14), halo_rgb=(245, 158, 11)),
    "VESPER": dict(light=(196, 181, 253), mid=(124, 58, 237), dark=(46, 16, 101),
                   band=(76, 29, 149), halo_rgb=(139, 92, 246)),
    "EMBER": dict(light=(254, 202, 202), mid=(234, 88, 12), dark=(127, 29, 29),
                  band=(154, 52, 18), halo_rgb=(234, 88, 12)),
}
PLANETS = [
    ("AURELIA", 300, 300, 74, True, (245, 158, 11)),
    ("VESPER", 980, 250, 62, True, (139, 92, 246)),
    ("EMBER", 700, 540, 56, False, None),
]


def base():
    rand = random.Random(47320)
    img = paint_sky(rand)
    for name, x, y, r, ring, color in PLANETS:
        if ring:
            paint_orbit(img, x, y, r, color)
    for name, x, y, r, ring, color in PLANETS:
        paint_planet(img, x, y, r, PALS[name])
    paint_shards(img, rand)
    paint_rocks(img, rand)
    cx, cy = paint_comet(img, 300, 300, 210, 120, 1.7)
    paint_boss(img, 640, 140, 46)
    return img, (cx, cy)


def shot_cover():
    img, _ = base()
    paint_hud(img)
    headline(img, "BANK OR RIDE? x14", 290, 64, (251, 191, 36))
    subhead(img, "PRESS [K] TO BANK — OR RIDE AND RISK IT ALL", 390, 22, (253, 230, 138))
    return img


def shot_pick():
    img, _ = base()
    paint_hud(img)
    dim(img, 0.55)
    subhead(img, "CHOOSE YOUR EDGE", 150, 34, (251, 191, 36))
    cards = [
        ("BIGGER VAULT", "Bank up to x20", "8 SHARDS"),
        ("FASTER BANK", "Bank in half the time", "6 SHARDS"),
        ("+1 LIFE", "Hull +25, one more chance", "12 SHARDS"),
    ]
    d = ImageDraw.Draw(img, "RGBA")
    for i, (title, desc, cost) in enumerate(cards):
        x = 190 + i * 310
        d.rounded_rectangle([x, 230, x + 280, 470], radius=12,
                            fill=(7, 10, 36, 235), outline=(245, 158, 11, 255), width=2)
        d.text((x + 140, 280), title, font=font(26, True), fill=(251, 191, 36, 255), anchor="ma")
        d.text((x + 140, 330), desc, font=font(19, False), fill=(224, 231, 255, 255), anchor="ma")
        d.text((x + 140, 400), cost, font=font(20, True), fill=(253, 230, 138, 255), anchor="ma")
    subhead(img, "PICK 1 OF 3 — THE VAULT REMEMBERS", 500, 20, (199, 210, 254))
    return img


def shot_gameover():
    img, _ = base()
    dim(img, 0.72)
    headline(img, "GAME OVER — ROCK HIT", 84, 56, (248, 113, 113))
    subhead(img, "FINAL SCORE", 156, 20, (165, 180, 252))
    headline(img, "47,320", 186, 64, (251, 191, 36))
    d = ImageDraw.Draw(img, "RGBA")
    y = 300
    for label, value in LEDGER:
        d.text((380, y), label, font=font(21, False), fill=(224, 231, 255, 255), anchor="la")
        d.text((900, y), value, font=font(21, True), fill=(251, 191, 36, 255), anchor="ra")
        y += 38
    d.text((W / 2, y + 30), "UNBANKED x14 LOST — 8,400", font=font(24, True),
           fill=(248, 113, 113, 255), anchor="ma")
    subhead(img, "PRESS R — INSTANT RESTART", y + 76, 20, (248, 250, 252))
    return img


def shot_vault():
    img, (cx, cy) = base()
    paint_hud(img)
    for i in range(3):
        img.alpha_composite(
            glow_layer(W, H, int(cx), int(cy), 90 + i * 50, (251, 191, 36),
                       int(255 * (0.5 - i * 0.14))))
    headline(img, "BANK! +8,400", 290, 64, (251, 191, 36))
    subhead(img, "x14 → x1 — THE VAULT KEEPS WHAT YOU BANK", 390, 22, (253, 230, 138))
    return img


SHOTS = [
    ("01-cover.jpg", shot_cover),
    ("02-pick.jpg", shot_pick),
    ("03-gameover.jpg", shot_gameover),
    ("04-vault.jpg", shot_vault),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, fn in SHOTS:
        img = fn().convert("RGB")
        path = os.path.join(OUT, name)
        img.save(path, "JPEG", quality=88, optimize=True)
        data = open(path, "rb").read()
        print(f"{name}: {len(data)} B  sha256 {hashlib.sha256(data).hexdigest()[:12]}…"
              f"  {'OK <=256KiB' if len(data) <= 262144 else 'OVER 256KiB!'}")
    print("ledger check:", sum(int(v.replace(",", "")) for _, v in LEDGER), "== 47320 ?")


if __name__ == "__main__":
    main()
