"""Export the supplied P01 PNGs as embedded-SVG-ready WebP assets."""

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageChops

ARTWORK = Path(__file__).resolve().parents[1] / "assets" / "grand-line" / "artwork"
EXPORTS = ARTWORK / "optimized"
SOURCE_EXPORTS = [
    ("hero", "Pirate Navigator Across a Cobalt Horizon.png", (2172, 724), (1800, 600), 90, False),
    ("sunset", "Pirate Navigator at Golden Sunset.png", (2172, 724), (1800, 600), 90, False),
    ("portrait", "Wanted Poster Portrait.png", (1086, 1448), (630, 840), 89, False),
    ("ship", "Navigator Ship Sprite.png", (1536, 1024), (900, 600), 89, True),
    ("ocean", "Grand Line Ocean Background.png", (2172, 724), (1500, 500), 88, False),
    ("parchment", "Aged Nautical Parchment.png", (2172, 724), (1500, 500), 87, True),
]
PROFILE_EXPORTS = {
    "hero": ((1620, 540), 89, None),
    "portrait": ((420, 560), 87, None),
    "sunset": ((1500, 270), 88, (700, 341, 2170, 606)),
    "ship": ((216, 216), 91, (258, 5, 1272, 1014)),
}
ISLAND_CELLS = {
    "east-blue": (0, 0, 513, 493),
    "water-7": (513, 0, 1026, 493),
    "enies-lobby": (1026, 0, 1536, 493),
    "egghead": (0, 493, 768, 1024),
    "wano": (768, 493, 1536, 1024),
}


def describe(path, size):
    content = path.read_bytes()
    return {
        "file": path.relative_to(ARTWORK).as_posix(),
        "width": size[0],
        "height": size[1],
        "bytes": len(content),
        "sha256": hashlib.sha256(content).hexdigest(),
    }


def prepare(name, size, alpha):
    path = ARTWORK / name
    with Image.open(path) as image:
        if (
            image.format != "PNG"
            or image.size != size
            or image.mode != ("RGBA" if alpha else "RGB")
        ):
            raise ValueError(f"Unexpected source image format, dimensions, or mode for {name}")
        return image.copy(), describe(path, size)


def export(source, artwork, identifier, size, quality, crop=None):
    artwork.thumbnail(size, Image.Resampling.LANCZOS)
    path = EXPORTS / f"{identifier}.webp"
    artwork.save(path, format="WEBP", quality=quality, method=6, alpha_quality=100)
    with Image.open(path) as result:
        result.load()
        if result.size != artwork.size:
            raise ValueError(f"WebP dimensions changed for {identifier}")
        if artwork.mode == "RGBA":
            if result.mode != "RGBA" or ImageChops.difference(
                artwork.getchannel("A"), result.getchannel("A")
            ).getbbox():
                raise ValueError(f"WebP alpha changed for {identifier}")

    entry = describe(path, artwork.size)
    entry.update(id=identifier, alpha=artwork.mode == "RGBA", quality=quality)
    if crop:
        entry["crop"] = list(crop)
    source["exports"].append(entry)


def island_crop(sheet, cell):
    x0, y0, x1, y1 = cell
    alpha = sheet.crop(cell).getchannel("A")
    bounds = alpha.point(lambda value: 255 if value > 12 else 0).getbbox()
    if not bounds:
        raise ValueError(f"No island art in cell {cell}")

    left, top, right, bottom = bounds
    padding = 12
    return (
        max(x0, x0 + left - padding),
        max(y0, y0 + top - padding),
        min(x1, x0 + right + padding),
        min(y1, y0 + bottom + padding),
    )


def main():
    EXPORTS.mkdir(exist_ok=True)
    inventory = []
    for identifier, name, original_size, export_size, quality, alpha in SOURCE_EXPORTS:
        artwork, source = prepare(name, original_size, alpha)
        source["alpha"] = alpha
        source["exports"] = []
        export(source, artwork, identifier, export_size, quality)
        if identifier in PROFILE_EXPORTS:
            size, profile_quality, crop = PROFILE_EXPORTS[identifier]
            # The legacy export thumbnails artwork in place, so reopen the original.
            with Image.open(ARTWORK / name) as original:
                plate = original.crop(crop) if crop else original.copy()
            export(source, plate, f"profile-{identifier}", size, profile_quality, crop)
        inventory.append(source)

    sheet, source = prepare("Grand Line Island Vignettes.png", (1536, 1024), True)
    source["alpha"] = True
    source["exports"] = []
    for identifier, cell in ISLAND_CELLS.items():
        crop = island_crop(sheet, cell)
        export(source, sheet.crop(crop), identifier, (560, 460), 90, crop)
        export(source, sheet.crop(crop), f"profile-{identifier}", (170, 125), 86, crop)
    inventory.append(source)

    (EXPORTS / "inventory.json").write_text(
        json.dumps(inventory, indent=2) + "\n", encoding="utf-8", newline="\n"
    )
    for source in inventory:
        print(f'{source["file"]}: {source["bytes"]:,} -> '
              f'{sum(entry["bytes"] for entry in source["exports"]):,} bytes')


if __name__ == "__main__":
    main()
