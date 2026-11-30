#!/usr/bin/env python3
import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "src/data/specimens.json").read_text())
records = data["records"]
thumbs = root / "public/thumbs"
out = root / "public/orb-atlas.webp"
meta_out = root / "src/data/orb.json"

# balanced sample across categories and origins
buckets = {}
for r in records:
    buckets.setdefault((r["category"], r["origin"]), []).append(r)
selected = []
target = 280
cats = sorted({r["category"] for r in records})
per_cat = target / len(cats)
for cat in cats:
    pool = [r for r in records if r["category"] == cat]
    # take roughly half crafted, half source, then fill
    crafted = [r for r in pool if r["origin"] == "crafted"]
    source = [r for r in pool if r["origin"] == "source"]
    take = max(6, int(round(per_cat)))
    half = take // 2
    def step(pool, n):
        if not pool or n <= 0: return []
        stride = max(1, len(pool) // n)
        return pool[::stride][:n]
    selected += step(crafted, half)
    selected += step(source, take - half)
# dedupe and trim / fill
seen = set()
uniq = []
for r in selected:
    if r["id"] not in seen:
        seen.add(r["id"]); uniq.append(r)
if len(uniq) < target:
    for r in records:
        if r["id"] not in seen:
            seen.add(r["id"]); uniq.append(r)
        if len(uniq) >= target: break
uniq = uniq[:target]
uniq.sort(key=lambda r: (r["category"], r["no"]))

COLS, ROWS = 16, 25
CW, CH = 256, 160
PAD = 4
W, H = COLS * CW, ROWS * CH
atlas = Image.new("RGB", (W, H), (8, 8, 7))
draw = ImageDraw.Draw(atlas)
font_title = ImageFont.truetype("/System/Library/Fonts/Supplemental/Songti.ttc", 15, index=1)
font_no = ImageFont.truetype("/System/Library/Fonts/SFNSMono.ttf", 9)
font_tag = ImageFont.truetype("/System/Library/Fonts/SFNSMono.ttf", 8)

MATERIAL_COLORS = {
    "paper": ((242, 234, 219), (18, 17, 15), (31, 51, 255)),
    "signal": ((31, 51, 255), (244, 239, 228), (244, 239, 228)),
    "noir": ((10, 10, 9), (244, 239, 228), (31, 51, 255)),
    "glass": ((13, 16, 23), (244, 239, 228), (207, 224, 255)),
    "oxide": ((231, 219, 199), (58, 31, 22), (180, 71, 42)),
    "mint": ((223, 234, 221), (18, 32, 23), (31, 122, 77)),
    "chrome": ((216, 214, 208), (18, 17, 15), (31, 51, 255)),
    "clay": ((227, 197, 180), (58, 33, 24), (163, 63, 42)),
    "grid": ((244, 239, 228), (18, 17, 15), (31, 51, 255)),
    "dither": ((239, 235, 224), (18, 17, 15), (18, 17, 15)),
    "bloom": ((7, 7, 10), (244, 239, 228), (127, 155, 255)),
    "tape": ((216, 199, 168), (27, 23, 16), (31, 51, 255)),
    "reactbits": ((18, 10, 8), (255, 220, 200), (255, 74, 28)),
    "cult-ui": ((246, 242, 235), (20, 20, 20), (120, 120, 120)),
    "smoothui": ((238, 244, 255), (20, 30, 60), (43, 108, 255)),
    "magicui": ((245, 240, 255), (30, 20, 50), (124, 58, 237)),
    "kokonut": ((236, 250, 247), (10, 40, 36), (15, 118, 110)),
    "motion-primitives": ((245, 245, 243), (18, 18, 18), (80, 80, 80)),
    "motif": ((250, 244, 232), (45, 30, 12), (180, 83, 9)),
}

def cover(im, w, h):
    im = im.convert("RGB")
    scale = max(w / im.width, h / im.height)
    nw, nh = int(im.width * scale + 0.5), int(im.height * scale + 0.5)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left, top = (nw - w) // 2, (nh - h) // 2
    return im.crop((left, top, left + w, top + h))

def placeholder(rec, w, h):
    key = rec.get("material") or rec.get("library") or "paper"
    bg, fg, accent = MATERIAL_COLORS.get(key, MATERIAL_COLORS["paper"])
    im = Image.new("RGB", (w, h), bg)
    d = ImageDraw.Draw(im)
    # a quiet grid / measure marks so placeholders still read as specimens
    for x in range(16, w, 32):
        d.line([(x, 0), (x, h)], fill=(*fg, 18) if False else tuple(int(c * 0.9 + bg[i] * 0.1) for i, c in enumerate(fg)), width=1)
    for y in range(16, h, 32):
        d.line([(0, y), (w, y)], fill=tuple(int(c * 0.9 + bg[i] * 0.1) for i, c in enumerate(fg)), width=1)
    d.rectangle([10, 10, w - 10, h - 10], outline=accent, width=2)
    return im

for idx, rec in enumerate(uniq):
    col, row = idx % COLS, idx // COLS
    x0, y0 = col * CW, row * CH
    cell = Image.new("RGB", (CW, CH), (8, 8, 7))
    d = ImageDraw.Draw(cell)
    thumb_path = thumbs / (rec["id"] + ".webp")
    if thumb_path.exists():
        try:
            thumb = Image.open(thumb_path)
            art = cover(thumb, CW - PAD * 2, CH - PAD * 2 - 18)
        except Exception:
            art = placeholder(rec, CW - PAD * 2, CH - PAD * 2 - 18)
    else:
        art = placeholder(rec, CW - PAD * 2, CH - PAD * 2 - 18)
    cell.paste(art, (PAD, PAD))
    # label strip
    strip_y = CH - PAD - 18
    d.rectangle([PAD, strip_y, CW - PAD, CH - PAD], fill=(8, 8, 7))
    title = rec["title"]
    if len(title) > 18:
        title = title[:17] + "…"
    d.text((PAD + 6, strip_y + 4), title, font=font_title, fill=(244, 239, 228))
    d.text((PAD + 6, PAD + 5), f'{rec["no"]:04d}', font=font_no, fill=(244, 239, 228))
    tag = rec.get("originLabel", "CRAFTED")
    tw = d.textlength(tag, font=font_tag)
    d.text((CW - PAD - 10 - tw, PAD + 6), tag, font=font_tag, fill=(180, 180, 170))
    d.rectangle([x0, y0, x0 + CW - 1, y0 + CH - 1], outline=(40, 40, 37), width=1)
    atlas.paste(cell, (x0, y0))

atlas.save(out, "WEBP", quality=80, method=6)
cells = []
for idx, rec in enumerate(uniq):
    col, row = idx % COLS, idx // COLS
    cells.append({
        "i": idx,
        "id": rec["id"],
        "no": rec["no"],
        "title": rec["title"],
        "category": rec["category"],
        "origin": rec["origin"],
        "u": col / COLS,
        "v": 1 - (row + 1) / ROWS,
        "du": 1 / COLS,
        "dv": 1 / ROWS,
    })
meta_out.write_text(json.dumps({"atlas": "/orb-atlas.webp", "cols": COLS, "rows": ROWS, "cells": cells}, ensure_ascii=False, indent=2) + "\n")
print("orb cards", len(cells), "atlas", out.stat().st_size, "bytes")
