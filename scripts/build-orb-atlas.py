#!/usr/bin/env python3
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "src/data/specimens.json").read_text())
records = data["records"]
thumbs = root / "public/thumbs"
out = root / "public/orb-atlas.webp"
meta_out = root / "src/data/orb.json"

# The sphere should show complete, visually rich work rather than every isolated control.
# Rank by thumbnail weight (a proxy for visual content), and cap repeats from one family.
def thumb_size(r):
    p = thumbs / (r["id"] + ".webp")
    try:
        return p.stat().st_size
    except OSError:
        return 0

def family_key(r):
    return (r.get("library") or "crafted") + ":" + (r.get("familyTitle") or r.get("title") or "")

pools = {}
for r in records:
    if not (thumbs / (r["id"] + ".webp")).exists():
        continue
    pools.setdefault(r["category"], []).append(r)

for pool in pools.values():
    pool.sort(key=lambda r: (thumb_size(r), r.get("origin") == "crafted"), reverse=True)

cats = sorted(pools)
target = 280
per_cat = target / len(cats)
selected = []
seen_ids = set()
family_count = {}

def take_from(pool, quota):
    out = []
    for r in pool:
        if len(out) >= quota:
            break
        if r["id"] in seen_ids:
            continue
        key = family_key(r)
        if family_count.get(key, 0) >= 2:
            continue
        family_count[key] = family_count.get(key, 0) + 1
        seen_ids.add(r["id"])
        out.append(r)
    return out

for cat in cats:
    quota = max(8, int(round(per_cat)))
    selected += take_from(pools[cat], quota)

# fill the remaining slots with the strongest remaining work
if len(selected) < target:
    rest = sorted(records, key=lambda r: thumb_size(r), reverse=True)
    for r in rest:
        if len(selected) >= target:
            break
        if r["id"] in seen_ids or not (thumbs / (r["id"] + ".webp")).exists():
            continue
        key = family_key(r)
        if family_count.get(key, 0) >= 3:
            continue
        family_count[key] = family_count.get(key, 0) + 1
        seen_ids.add(r["id"])
        selected.append(r)
selected = selected[:target]
selected.sort(key=lambda r: (r["category"], r["no"]))

COLS, ROWS = 16, 25
CW, CH = 256, 160
W, H = COLS * CW, ROWS * CH
atlas = Image.new("RGB", (W, H), (8, 8, 7))

def cover(im, w, h):
    im = im.convert("RGB")
    scale = max(w / im.width, h / im.height)
    nw, nh = int(im.width * scale + 0.5), int(im.height * scale + 0.5)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left, top = (nw - w) // 2, (nh - h) // 2
    return im.crop((left, top, left + w, top + h))

MATERIAL_COLORS = {
    "paper": ((242, 234, 219), (18, 17, 15)),
    "signal": ((31, 51, 255), (244, 239, 228)),
    "noir": ((12, 12, 10), (244, 239, 228)),
    "glass": ((13, 16, 23), (244, 239, 228)),
    "oxide": ((231, 219, 199), (58, 31, 22)),
    "mint": ((223, 234, 221), (18, 32, 23)),
    "chrome": ((216, 214, 208), (18, 17, 15)),
    "clay": ((227, 197, 180), (58, 33, 24)),
    "grid": ((244, 239, 228), (18, 17, 15)),
    "dither": ((239, 235, 224), (18, 17, 15)),
    "bloom": ((7, 7, 10), (244, 239, 228)),
    "tape": ((216, 199, 168), (27, 23, 16)),
}

def placeholder(rec):
    key = rec.get("material") or rec.get("library") or "paper"
    bg, fg = MATERIAL_COLORS.get(key, MATERIAL_COLORS["paper"])
    im = Image.new("RGB", (CW, CH), bg)
    d = ImageDraw.Draw(im)
    for x in range(16, CW, 32):
        d.line([(x, 0), (x, CH)], fill=tuple(int(c * 0.92 + bg[i] * 0.08) for i, c in enumerate(fg)), width=1)
    for y in range(16, CH, 32):
        d.line([(0, y), (CW, y)], fill=tuple(int(c * 0.92 + bg[i] * 0.08) for i, c in enumerate(fg)), width=1)
    d.ellipse([CW // 2 - 26, CH // 2 - 26, CW // 2 + 26, CH // 2 + 26], outline=fg, width=1)
    return im

for idx, rec in enumerate(selected):
    col, row = idx % COLS, idx // COLS
    thumb_path = thumbs / (rec["id"] + ".webp")
    if thumb_path.exists():
        try:
            art = cover(Image.open(thumb_path), CW, CH)
        except Exception:
            art = placeholder(rec)
    else:
        art = placeholder(rec)
    atlas.paste(art, (col * CW, row * CH))

atlas.save(out, "WEBP", quality=82, method=6)
cells = []
for idx, rec in enumerate(selected):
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
print("categories", {c: sum(1 for r in selected if r["category"] == c) for c in cats})
