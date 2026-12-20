#!/usr/bin/env python3
"""Build the game's coarse world ocean layer from Natural Earth 1:10m land v5.1.2.

Run: python3 tools/prepare_global_water.py ../world-map-gear/ne_10m_land.geojson
Dependencies: pillow, numpy, scipy. Sea is 1, MSB-first row-major, no header.
Bounds are equirectangular [-180,180) x [-90,90]; 2880 x 1440 at 1/8 deg.
This layer is for gameplay, not navigation. Local surveyed layers take priority
for channels narrower than a global cell (or any close-quarters maneuver).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

WIDTH, HEIGHT = 2880, 1440


def polygons(src):
    for feature in src["features"]:
        geometry = feature["geometry"]
        if geometry["type"] == "Polygon":
            yield geometry["coordinates"]
        elif geometry["type"] == "MultiPolygon":
            yield from geometry["coordinates"]
        else:
            raise ValueError(f"Unexpected geometry: {geometry['type']}")


def planet(src):
    # Natural Earth polygons are already cut at the date line. Drawing at 4x and
    # testing the center indices avoids widening either a coast or a land bridge
    # to any coarse cell that's merely partially occupied.
    resolution = 4
    high = Image.new("1", (WIDTH * resolution, HEIGHT * resolution))
    draw = ImageDraw.Draw(high)

    def ring(path):
        return [((lon + 180) * 8 * resolution, (90 - lat) * 8 * resolution) for lon, lat, *_ in path]

    for polygon in polygons(src):
        draw.polygon(ring(polygon[0]), fill=1)
        for interior in polygon[1:]:
            draw.polygon(ring(interior), fill=0)
    land = np.asarray(high)[2::resolution, 2::resolution].copy()
    assert land.shape == (HEIGHT, WIDTH)
    water = np.logical_not(land)
    # Exclude the clipped coordinate poles; a ship cannot cross a pole.
    water[[0, -1], :] = False
    labels, count = ndimage.label(water)
    sizes = np.bincount(labels.ravel())
    parent = np.arange(count + 1, dtype=np.int32)

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    # Edges at +180/-180 share a 4-neighbor adjacency at matched rows.
    for a, b in zip(labels[:, 0], labels[:, -1]):
        if a and b:
            a, b = find(a), find(b)
            if a != b:
                parent[b] = a
                sizes[a] += sizes[b]
                sizes[b] = 0
    sizes[0] = 0
    ocean = find(int(sizes.argmax()))
    connected = np.array([i > 0 and find(i) == ocean for i in range(count + 1)])
    return connected[labels]


def at(mask, lon, lat):
    if not -90 <= lat <= 90:
        return False
    x = int(((lon + 180) % 360) * 8)
    y = min(HEIGHT - 1, int((90 - lat) * 8))
    return bool(mask[y, x])


def sample(mask, start, finish):
    # Longitude wrap chooses the short arc; use waypoints for longer ocean routes.
    dx = ((finish[0] - start[0] + 180) % 360) - 180
    dy = finish[1] - start[1]
    steps = max(1, int(max(abs(dx), abs(dy)) * 64) + 1)
    return [at(mask, start[0] + dx * i / steps, start[1] + dy * i / steps) for i in range(steps + 1)]


def audit(mask):
    assert mask.shape == (HEIGHT, WIDTH)
    for name, ll in {
        "open Atlantic":(-36, 10), "open Pacific":(-145, 4),
        "open Indian":(79, -17.5), "Arctic":(10, 80),
        "Southern Ocean":(0, -55), "Coral Sea":(153, -18),
    }.items():
        assert at(mask, *ll), (name, ll)
    for name, ll in {
        "Eurasia":(90, 54), "Central America":(-79.8,9.2), "Caspian":(50.5,42),
        "Lake Superior":(-87.3,47.7), "Lake Victoria":(32.9,-1.6),
        "Lake Titicaca":(-69.4,-15.9), "Antarctica":(0,-87),
    }.items():
        assert not at(mask, *ll), (name,ll)
    for name, start, finish in [
        ("Cape of Good Hope offshore", (-2,-38),(33,-38)),
        ("Bering Strait water", (-168.6,64.0),(-168.6,68.0)),
        ("Bering date line", (179.5,59.0),(-179.5,59.0)),
        ("South Pacific date line", (179.5,-30.0),(-179.5,-30.0)),
        ("Cape Horn offshore",(-76,-58),(-55,-58)),
    ]:
        assert all(sample(mask,start,finish)), (name,start,finish)
    for name, start, finish in [
        ("Panama (no canal)",(-80.34,9.42),(-79.03,8.74)),
        ("Mainland Australia", (109,-25),(155,-25)),
    ]:
        cells = sample(mask,start,finish)
        assert cells[0] and cells[-1] and not all(cells), (name,start,finish)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("geojson", type=Path)
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "assets/continuous/planet.bin")
    args = parser.parse_args()
    mask = planet(json.loads(args.geojson.read_bytes()))
    audit(mask)
    blob = np.packbits(mask, bitorder="big").tobytes()
    assert len(blob) == WIDTH * HEIGHT // 8
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(blob)
    print(f"{WIDTH}x{HEIGHT} / {len(blob)} bytes / {int(mask.sum())} connected ocean cells")
    print("Passed: basin points, inland-water exclusion, Cape, Bering, date line, Cape Horn, Panama block")


if __name__ == "__main__":
    main()
