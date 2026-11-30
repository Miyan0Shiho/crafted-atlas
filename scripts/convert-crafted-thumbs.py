#!/usr/bin/env python3
import json
from pathlib import Path
from PIL import Image, ImageStat

root = Path(__file__).resolve().parent.parent
thumbs = root / "public/thumbs"
catalog = json.loads((root / "src/data/crafted-catalog.json").read_text())
report = []
converted = 0
for record in catalog["records"]:
    src = thumbs / (record["id"] + ".png")
    dst = thumbs / (record["id"] + ".webp")
    if not src.exists():
        if dst.exists():
            continue
        report.append({"id": record["id"], "issue": "missing"})
        continue
    im = Image.open(src).convert("RGB")
    stat = ImageStat.Stat(im)
    std = sum(stat.stddev) / 3
    if std < 8:
        report.append({"id": record["id"], "issue": "flat", "std": round(std, 2)})
    im.save(dst, "WEBP", quality=82, method=6)
    src.unlink()
    converted += 1
(root / "scripts/crafted-thumb-report.json").write_text(json.dumps({"converted": converted, "issues": report}, ensure_ascii=False, indent=2) + "\n")
print("converted", converted, "issues", len(report))
print(report[:10])
