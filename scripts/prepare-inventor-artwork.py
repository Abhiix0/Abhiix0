"""Verify the approved pack, import immutable PNGs, and build cropped WebP derivatives."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
from shutil import copyfile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "assets/grand-line/artwork/inventor"
PRODUCTION = {
    "hero-character": (1000, 87, "hero"),
    "wanted-portrait": (560, 86, "wanted"),
    "wanted-parchment": (1380, 84, "wanted"),
    "voyage-ship": (360, 89, "voyage"),
    "ship-flag": (192, 88, "voyage"),
    "wooden-plank": (700, 83, "socials"),
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("pack", nargs="?", type=Path, help="Extracted, original asset pack")
    pack = parser.parse_args().pack
    (ROOT / "source").mkdir(parents=True, exist_ok=True)
    (ROOT / "optimized").mkdir(exist_ok=True)
    if pack:
        manifest = json.loads((pack / "manifest.json").read_text(encoding="utf-8-sig"))
        for item in manifest["files"]:
            source = pack / item["path"]
            data = source.read_bytes()
            if len(data) != item["bytes"] or sha256(data).hexdigest() != item["sha256"]:
                raise ValueError(f"Asset pack verification failed for {item['path']}")
            if item["path"].startswith("artwork/"):
                copyfile(source, ROOT / "source" / source.name)
        copyfile(pack / "manifest.json", ROOT / "source-manifest.json")
    manifest = json.loads((ROOT / "source-manifest.json").read_text(encoding="utf-8-sig"))
    files = []
    for item in manifest["files"]:
        if not item["path"].startswith("artwork/"):
            continue
        path = ROOT / "source" / Path(item["path"]).name
        if sha256(path.read_bytes()).hexdigest() != item["sha256"]:
            raise ValueError(f"Modified artwork source: {path.name}")
        if path.stem not in PRODUCTION:
            continue
        limit, quality, module = PRODUCTION[path.stem]
        with Image.open(path) as image:
            if image.size != (item["width"], item["height"]) or image.mode != "RGBA":
                raise ValueError(f"Unexpected image dimensions/mode: {path.name}")
            alpha = image.getchannel("A")
            x0, y0, x1, y1 = alpha.point(lambda value: 255 if value > 24 else 0).getbbox()
            box = (max(0,x0-5), max(0,y0-5), min(image.width,x1+5), min(image.height,y1+5))
            render = image.crop(box)
            render.thumbnail((limit,limit), Image.Resampling.LANCZOS)
            file = f"optimized/{path.stem}.webp"
            output = ROOT / file
            render.save(output, "WEBP", quality=quality, method=6)
            raw = output.read_bytes()
            files.append(dict(id=path.stem, module=module, file=file, width=render.width,
                              height=render.height, crop=box, alpha=True, bytes=len(raw),
                              sha256=sha256(raw).hexdigest()))
    (ROOT / "inventory.json").write_text(json.dumps(files, indent=2)+"\n", encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
