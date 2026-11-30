from pathlib import Path
from PIL import Image
root = Path.cwd(); out = root / "docs/evidence"; out.mkdir(parents=True, exist_ok=True)
pairs = [
 ("ev-home.png","home-1440.webp",1440),("ev-atlas.png","atlas-1440.webp",1440),
 ("ev-route.png","route-1440.webp",1440),("ev-specimen.png","specimen-1440.webp",1440),
 ("ev-sources.png","sources-1440.webp",1440),("ev-about.png","about-1440.webp",1440),
 ("ev-mobile.png","home-390.webp",780),
]
for src,dst,w in pairs:
    im = Image.open(root/src).convert("RGB")
    if im.width > w: im = im.resize((w, round(im.height*w/im.width)), Image.Resampling.LANCZOS)
    im.save(out/dst, "WEBP", quality=82, method=6)
    print(dst, (out/dst).stat().st_size)
