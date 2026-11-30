#!/usr/bin/env python3
import json, os
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
legacy = root.parent / "_legacy/crafted-atlas-legacy-2026-11-30"
source = json.loads((root / "src/data/source-selection.json").read_text())
out = root / "public/thumbs"
out.mkdir(parents=True, exist_ok=True)
missing = []
count = 0
for rec in source["records"]:
    src = legacy / "dist/library/shots" / (rec["id"] + ".png")
    dst = out / (rec["id"] + ".webp")
    if not src.exists():
        missing.append(rec["id"])
        continue
    im = Image.open(src).convert("RGB")
    im.thumbnail((640, 400), Image.LANCZOS)
    im.save(dst, "WEBP", quality=82, method=6)
    count += 1
print("converted", count, "missing", len(missing))
if missing:
    print("missing ids", missing[:20])
