#!/usr/bin/env python3
"""Build a Balcony Garden import bundle from an analysis JSON + photo files.

Usage: python3 tools/make_bundle.py analysis.json out.balcony.json

analysis.json has the bundle shape, except each plant's photos are given as
  "photoFiles": [{"path": "/abs/or/relative.jpg", "takenOn": "2026-12-13", "caption": "..."}]
Photos are resized to max 1280 px and embedded as JPEG data URLs.
"""
import base64, io, json, os, sys
from PIL import Image, ImageOps

MAX = 1280

def embed(path: str) -> str:
    im = Image.open(path)
    im = ImageOps.exif_transpose(im).convert("RGB")
    im.thumbnail((MAX, MAX))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=72, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

def main(src: str, out: str) -> None:
    base = os.path.dirname(os.path.abspath(src))
    data = json.load(open(src))
    data.setdefault("format", "balcony-garden-import")
    data.setdefault("version", 1)
    data.setdefault("source", "Claude")
    for p in data["plants"]:
        photos = p.get("photos", [])
        for f in p.pop("photoFiles", []):
            path = f["path"] if os.path.isabs(f["path"]) else os.path.join(base, f["path"])
            photos.append({k: v for k, v in {"data": embed(path), "takenOn": f.get("takenOn"), "caption": f.get("caption")}.items() if v})
        p["photos"] = photos
    with open(out, "w") as fh:
        json.dump(data, fh, ensure_ascii=False)
    print(f"wrote {out}: {len(data['plants'])} plants, {os.path.getsize(out)//1024} KB")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
