"""Build visual-only shaded terrain patches from Natural Earth I (1:50m).

Usage: python tools/prepare_chart_relief.py /path/to/NE1_50M_SR.zip
Source: https://www.naturalearthdata.com/downloads/50m-natural-earth-1/50m-natural-earth-i-with-shaded-relief/
Needs Pillow, NumPy and SciPy. Never writes the navigation mask or legacy illustrations.
"""
from io import BytesIO
from pathlib import Path
import sys
import zipfile

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import distance_transform_edt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/continuous/relief"
PPD = 16
W, H = 360 * PPD, 180 * PPD
# Same lon/lat grid as the game's world tiles. Gameplay's water mask stays read-only.
water = np.unpackbits(np.frombuffer((ROOT / "assets/continuous/planet.bin").read_bytes(), dtype=np.uint8)).reshape((1440, 2880))
land = ~water.astype(bool)
# Pad the longitudinal seam before calculating distance to the nearest water pixel.
padded = np.pad(land, ((0, 0), (24, 24)), mode="wrap")
edge = distance_transform_edt(padded)[:, 24:-24]
edge = np.clip((edge - 2.3) / 7, 0, 1)
edge = (edge * edge * (3 - 2 * edge) * 208).astype("uint8")
alpha = Image.fromarray(edge, "L").resize((W, H), Image.Resampling.BILINEAR)
with zipfile.ZipFile(sys.argv[1]) as zf:
    original = Image.open(BytesIO(zf.read(next(n for n in zf.namelist() if n.endswith(".tif")))))
    assert original.size == (10800, 5400), "unexpected relief projection"
    relief = original.convert("RGB").resize((W, H), Image.Resampling.LANCZOS)

OUT.mkdir(exist_ok=True)
counts = []
for j in range(4):
    row = 0
    for i in range(8):
        x, y = i * 45 * PPD, (8 + j * 38) * PPD
        box = (x, y, x + 45 * PPD, y + 38 * PPD)
        a = alpha.crop(box)
        if not a.getbbox():
            continue
        src = relief.crop(box)
        rgb = np.asarray(src, dtype=np.float32)
        luminance = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
        # Keep authentic vegetation and snow, but match the game chart's warm paper.
        tint = np.stack((luminance * .77 + 47, luminance * .74 + 31, luminance * .66 + 19), axis=2)
        blend = .67 * rgb + .33 * tint
        grain = np.asarray(src.convert("L"), dtype=np.float32) - np.asarray(src.convert("L").filter(ImageFilter.GaussianBlur(2.0)), dtype=np.float32)
        blend += grain[:, :, None] * .17
        tile = Image.fromarray(np.clip(blend, 0, 255).astype("uint8")).convert("RGBA")
        tile.putalpha(a)
        tile.save(OUT / f"{i}_{j}.webp", format="WEBP", quality=76, method=6)
        row |= 1 << i
    counts.append(row)
print("Tile masks by row:", counts)
print("Tile payload:", sum(p.stat().st_size for p in OUT.glob("*.webp")), "bytes")
