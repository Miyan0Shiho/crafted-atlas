#!/usr/bin/env python3
import json
from pathlib import Path
from PIL import Image, ImageStat
root = Path(__file__).resolve().parent.parent
data = json.loads((root / "src/data/specimens.json").read_text())
thumbs = root / "public/thumbs"
missing, flat = [], []
for record in data["records"]:
    p = thumbs / (record["id"] + ".webp")
    if not p.exists():
        missing.append(record["id"]); continue
    im = Image.open(p).convert("RGB")
    std = sum(ImageStat.Stat(im).stddev) / 3
    if std < 8:
        flat.append({"id": record["id"], "std": round(std, 2)})
report = {
    "total": len(data["records"]),
    "crafted": data["meta"]["crafted"],
    "source": data["meta"]["source"],
    "webp_present": len(data["records"]) - len(missing),
    "missing": missing,
    "flat": flat,
}
(root / "scripts/thumb-audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(report, ensure_ascii=False))
