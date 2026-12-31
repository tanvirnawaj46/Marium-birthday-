#!/usr/bin/env python3
"""Art for the gift pages (generated here, no stock pictures, no network).
   python3 .claude/tools/strokes.py [outdir]   -> assets/art/stroke1..4.webp (acrylic brush strokes, transparent)
                                                  assets/art/flora1..2.webp  (watercolour floral corners, transparent)
   Seeded, so a re-run gives the same files. Needs numpy + Pillow."""
import sys, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / 'assets' / 'art'
OUT.mkdir(parents=True, exist_ok=True)

def hexrgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)

def noise1(n, cells, rng):
    """smooth 1-D value noise, n samples, `cells` control points"""
    pts = rng.random(cells + 2).astype(np.float32)
    x = np.linspace(0, cells, n)
    i = x.astype(int)
    f = x - i
    f = f * f * (3 - 2 * f)
    return pts[i] * (1 - f) + pts[i + 1] * f

def noise2(w, h, cx, cy, rng):
    """smooth 2-D value noise (h x w) with cx x cy cells"""
    small = (rng.random((cy + 2, cx + 2)) * 255).astype(np.uint8)
    return np.asarray(Image.fromarray(small).resize((w, h), Image.BICUBIC), dtype=np.float32) / 255

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def stroke(color, seed, w=760, h=260, width=132, lift=26, curve=30):
    rng = np.random.default_rng(seed)
    ss = 2
    W, H = w * ss, h * ss
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    x0, x1 = 34 * ss, W - 30 * ss
    t = np.clip((xx - x0) / (x1 - x0), 0, 1)
    # centre line: rising slightly to the right, a soft arc
    cy = H / 2 + lift * ss * (0.5 - t) - curve * ss * np.sin(math.pi * t) * 0.6
    s = (yy - cy) / (width * ss / 2)                       # -1..1 across the stroke
    # irregular edges: the half-width wobbles along the stroke and thins at both ends
    tx = np.clip(((xx - x0) / (x1 - x0) * 399).astype(int), 0, 399)
    edge_hi = 0.93 + 0.14 * noise1(400, 26, rng) + 0.05 * noise1(400, 110, rng)
    edge_lo = 0.93 + 0.14 * noise1(400, 26, rng) + 0.05 * noise1(400, 110, rng)
    half = np.where(s > 0, edge_hi[tx], edge_lo[tx])
    taper = 0.62 + 0.38 * smooth(0.0, 0.10, t) - 0.30 * smooth(0.78, 1.0, t)
    half = half * taper
    cover = 1 - smooth(half - 0.06, half + 0.02, np.abs(s))
    # bristle texture: mostly broad, soft bands (constant along t, gently drifting); fine hairs only hinted
    drift = (noise1(W, 9, rng) - 0.5) * 0.11
    si = np.clip(((s + drift[None, :]) * 0.5 + 0.5) * 899, 0, 899).astype(int)
    br_fine = noise1(900, 110, rng)[si]
    br_mid = noise1(900, 34, rng)[si]
    br_low = noise1(900, 9, rng)[si]
    blot = noise2(W, H, 9, 5, rng)           # slow blotches along the stroke: paint is never even
    height = (0.5 * br_low + 0.36 * br_mid + 0.14 * br_fine) * (0.55 + 0.9 * blot)
    # dry-brush: every bristle column starts and stops at its own point
    start = x0 + (noise1(900, 60, rng)[si] - 0.35) * 40 * ss
    stop = x1 - (noise1(900, 75, rng)[si] ** 1.7) * 210 * ss
    body = smooth(start - 7 * ss, start + 7 * ss, xx) * (1 - smooth(stop - 16 * ss, stop + 16 * ss, xx))
    # skips of bare canvas late in the stroke
    skips = noise1(900, 170, rng)[si] * (0.55 + 0.45 * noise2(W, H, 16, 90, rng))
    skip = 1 - smooth(0.5, 0.6, skips) * smooth(0.52, 0.9, t)
    alpha = cover * body * skip
    alpha *= 0.93 + 0.07 * smooth(0.15, 0.6, br_mid)
    # impasto light from the top-left: a soft highlight on one side of each ridge, shadow on the other
    hb = np.asarray(Image.fromarray(np.clip(height * 180, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2 * ss)), dtype=np.float32) / 180
    gy = np.gradient(hb, axis=0) * ss * width / 5
    gx = np.gradient(hb, axis=1) * ss * 30
    light = np.clip(-gy * 0.42 - gx * 0.2, -1, 1)
    # thick paint lip along the edges and a richer pool where the brush first touched
    lip = smooth(half - 0.26, half - 0.02, np.abs(s))
    load = 1 - smooth(0.0, 0.3, t)
    base = hexrgb(color)
    tone = (br_low - 0.5) * 22 + (br_mid - 0.5) * 9 + (br_fine - 0.5) * 6 + (blot - 0.5) * 20
    rgb = base[None, None, :] + tone[..., None]
    rgb = rgb + np.where(light[..., None] > 0, light[..., None] * (255 - rgb) * 0.55, light[..., None] * rgb * 0.26)
    rgb = rgb * (1 - 0.06 * lip[..., None]) * (1 - 0.07 * load[..., None])
    img = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    return Image.fromarray(img, 'RGBA').resize((w, h), Image.LANCZOS)

# ---------- watercolour florals ----------
def deform(poly, depth, var, rnd):
    for _ in range(depth):
        out = []
        for i in range(len(poly)):
            a, b = poly[i], poly[(i + 1) % len(poly)]
            d = math.hypot(b[0] - a[0], b[1] - a[1])
            m = ((a[0] + b[0]) / 2 + rnd.gauss(0, d * var), (a[1] + b[1]) / 2 + rnd.gauss(0, d * var))
            out += [a, m]
        poly = out
    return poly

def wash(canvas, poly, color, rnd, layers=22, alpha=11, var=0.16):
    """one watercolour shape: many faint, slightly different copies of a ragged polygon"""
    base = deform(poly, 3, var, rnd)
    r, g, b = [int(v) for v in hexrgb(color)]
    xs, ys = [p[0] for p in base], [p[1] for p in base]
    box = (int(min(xs)) - 30, int(min(ys)) - 30, int(max(xs)) + 30, int(max(ys)) + 30)
    size = (box[2] - box[0], box[3] - box[1])
    for _ in range(layers):
        lay = Image.new('RGBA', size, (r, g, b, 0))
        ImageDraw.Draw(lay).polygon([(p[0] - box[0], p[1] - box[1]) for p in deform(base, 2, var * 0.6, rnd)], fill=(r, g, b, alpha))
        canvas.alpha_composite(lay, (max(0, box[0]), max(0, box[1])), (max(0, -box[0]), max(0, -box[1])))

def petal(cx, cy, ang, length, wid):
    pts = []
    for k in range(9):
        u = k / 8
        r = math.sin(math.pi * u) * wid / 2 * (0.75 + 0.45 * u)
        pts.append((u * length, r))
    for k in range(7, 0, -1):
        u = k / 8
        r = math.sin(math.pi * u) * wid / 2 * (0.75 + 0.45 * u)
        pts.append((u * length, -r))
    c, s = math.cos(ang), math.sin(ang)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]

def bloom(img, cx, cy, R, colors, rnd, petals=6, turn=0.0):
    for ring, (col, scale, shift) in enumerate(colors):
        for k in range(petals):
            a = turn + shift + k * 2 * math.pi / petals + rnd.uniform(-0.12, 0.12)
            wash(img, petal(cx, cy, a, R * scale * rnd.uniform(0.9, 1.08), R * scale * rnd.uniform(0.78, 0.95)), col, rnd, layers=20, alpha=12 if ring == 0 else 14, var=0.13)

def gold_bits(img, cx, cy, r, rnd, n=26):
    ss = 3
    lay = Image.new('RGBA', (int(r * 2 * ss) + 40, int(r * 2 * ss) + 40))
    d = ImageDraw.Draw(lay)
    mx = my = lay.width / 2
    for _ in range(n):
        a, q = rnd.uniform(0, 6.28), rnd.uniform(0, 1) ** 0.6 * r * ss
        x, y = mx + math.cos(a) * q, my + math.sin(a) * q
        d.line([(mx, my), (x, y)], fill=(176, 138, 76, 120), width=2)
        rr = rnd.uniform(2.2, 4.4) * ss / 2
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(190, 148, 82, 235))
        d.ellipse([x - rr * 0.45, y - rr * 0.55, x + rr * 0.05, y - rr * 0.05], fill=(255, 238, 196, 220))
    lay = lay.resize((lay.width // ss, lay.height // ss), Image.LANCZOS)
    img.alpha_composite(lay, (max(0, int(cx - lay.width / 2)), max(0, int(cy - lay.height / 2))))

def stem(img, pts, rnd, color=(150, 160, 128, 190), width=4):
    ss = 3
    big = Image.new('RGBA', (img.width * ss, img.height * ss))
    d = ImageDraw.Draw(big)
    line = []
    (x0, y0), (cx, cy), (x1, y1) = pts
    for k in range(41):
        u = k / 40
        line.append((((1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1) * ss, ((1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1) * ss))
    for i in range(40):
        d.line([line[i], line[i + 1]], fill=color, width=max(2, int(width * ss * (1 - i / 55))))
    img.alpha_composite(big.resize(img.size, Image.LANCZOS))

def leaf(img, x, y, ang, L, rnd, color='#a9b89f'):
    wash(img, petal(x, y, ang, L, L * 0.46), color, rnd, layers=24, alpha=12, var=0.09)
    stem(img, [(x, y), (x + math.cos(ang) * L * 0.5 - math.sin(ang) * 6, y + math.sin(ang) * L * 0.5 + math.cos(ang) * 6), (x + math.cos(ang) * L * 0.86, y + math.sin(ang) * L * 0.86)], rnd, (122, 134, 101, 130), 2)

def flora(seed, variant):
    rnd = random.Random(seed)
    img = Image.new('RGBA', (600, 600), (249, 227, 231, 0))
    if variant == 1:
        stem(img, [(0, 40), (190, 90), (330, 290)], rnd)
        stem(img, [(20, 0), (210, 40), (420, 90)], rnd, width=3)
        stem(img, [(0, 70), (70, 240), (90, 430)], rnd, width=3)
        for x, y, a, L in [(150, 80, 1.25, 120), (240, 66, -0.25, 110), (70, 210, 0.55, 118), (86, 330, 2.5, 90), (290, 210, 0.1, 96), (356, 76, 0.9, 80)]:
            leaf(img, x, y, a, L, rnd, '#a9b89f' if rnd.random() < 0.6 else '#c3cbb2')
        bloom(img, 138, 130, 150, [('#e9b9c2', 1.0, 0), ('#c98291', 0.62, 0.5)], rnd, petals=6, turn=0.2)
        gold_bits(img, 138, 130, 34, rnd)
        bloom(img, 322, 272, 86, [('#f2d5dc', 1.0, 0), ('#dfa0ad', 0.58, 0.63)], rnd, petals=5, turn=0.9)
        gold_bits(img, 322, 272, 22, rnd, 18)
        bloom(img, 416, 90, 56, [('#ecc0ca', 1.0, 0)], rnd, petals=5, turn=0.1)
        gold_bits(img, 416, 90, 13, rnd, 10)
        for x, y, r in [(92, 432, 30), (382, 190, 20), (236, 330, 16), (472, 134, 13)]:
            bloom(img, x, y, r, [('#c98291', 1.0, 0)], rnd, petals=4, turn=rnd.random())
    else:
        stem(img, [(0, 20), (160, 120), (210, 330)], rnd, width=3)
        stem(img, [(40, 0), (200, 60), (350, 150)], rnd, width=3)
        for x, y, a, L in [(100, 90, 1.9, 100), (170, 75, -0.1, 92), (180, 200, 2.6, 84), (260, 118, 0.75, 90), (205, 280, 0.9, 70)]:
            leaf(img, x, y, a, L, rnd, '#b4bfa5')
        bloom(img, 92, 96, 100, [('#f2d5dc', 1.0, 0), ('#e3aab6', 0.6, 0.62)], rnd, petals=5, turn=0.4)
        gold_bits(img, 92, 96, 24, rnd, 20)
        bloom(img, 352, 158, 62, [('#e9b9c2', 1.0, 0), ('#c98291', 0.5, 0.6)], rnd, petals=5, turn=1.0)
        gold_bits(img, 352, 158, 14, rnd, 12)
        for x, y, r in [(214, 336, 34), (290, 74, 18), (30, 250, 22), (420, 116, 12)]:
            bloom(img, x, y, r, [('#dfa0ad', 1.0, 0)], rnd, petals=4, turn=rnd.random())
    return img

def save(im, name, q=78):
    p = OUT / name
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=80)
    print(f'{p}  {im.size}  {p.stat().st_size // 1024} KB')

if __name__ == '__main__':
    save(stroke('#d9a0ad', 3), 'stroke1.webp')
    save(stroke('#cdab74', 8, curve=18, lift=-18), 'stroke2.webp')
    save(stroke('#b99bb0', 14, width=120, curve=38), 'stroke3.webp')
    save(stroke('#e2ac96', 21, width=112, lift=30, curve=14), 'stroke4.webp')
    save(flora(5, 1).resize((520, 520), Image.LANCZOS), 'flora1.webp', 80)
    save(flora(11, 2).resize((440, 440), Image.LANCZOS), 'flora2.webp', 80)
