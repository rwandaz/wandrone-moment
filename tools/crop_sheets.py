#!/usr/bin/env python3
"""Slice 2x3 contact-sheet images from src/assets/sheets/<key>-sheet.*
into individual optimized JPGs (groom, bride, gallery-1..4) and wire them
into src/clients/<slug>/data.json automatically.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SHEETS_DIR = ROOT / "src" / "assets" / "sheets"
OUT_DIR = ROOT / "src" / "assets" / "people"

KEY_TO_SLUG = {
    "songket": "demo-songket",
    "jawa": "demo-jawa",
    "minang": "demo-minang",
    "bali": "demo-bali",
    "sunda": "demo-sunda",
    "gazette": "demo-gazette",
    "cinematic": "demo-cinematic",
    "korean": "demo-korean",
    "ivory": "demo-elegan",
    "sage": "demo-sage",
}

PANEL_NAMES = ["groom", "bride", "gallery-1", "gallery-2", "gallery-3", "gallery-4"]


def main() -> None:
    if not SHEETS_DIR.exists():
        SHEETS_DIR.mkdir(parents=True)
        print(f"Folder dibuat: {SHEETS_DIR} — taruh file <key>-sheet.png/.jpg lalu jalankan ulang.")
        return

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    processed = 0

    for key, slug in KEY_TO_SLUG.items():
        sheet = None
        for ext in ("png", "jpg", "jpeg", "webp"):
            cand = SHEETS_DIR / f"{key}-sheet.{ext}"
            if cand.exists():
                sheet = cand
                break
        if sheet is None:
            continue

        im = Image.open(sheet).convert("RGB")
        w, h = im.size
        cw, ch = w // 2, h // 3
        # Tiny 1.5% inset trim per cell to remove any accidental hairline seam
        mx, my = int(cw * 0.015), int(ch * 0.015)

        saved_paths: dict[str, str] = {}
        for idx, name in enumerate(PANEL_NAMES):
            row, col = divmod(idx, 2)
            box = (col * cw + mx, row * ch + my, (col + 1) * cw - mx, (row + 1) * ch - my)
            crop = im.crop(box)
            if crop.width > 720:
                crop = crop.resize((720, int(crop.height * (720 / crop.width))), Image.Resampling.LANCZOS)
            out_file = OUT_DIR / f"{key}-{name}.jpg"
            crop.save(out_file, "JPEG", quality=84, optimize=True)
            saved_paths[name] = f"/assets/people/{key}-{name}.jpg"

        json_path = ROOT / "src" / "clients" / slug / "data.json"
        if json_path.exists():
            data = json.loads(json_path.read_text(encoding="utf-8"))
            data["groom"]["photo"] = saved_paths["groom"]
            data["bride"]["photo"] = saved_paths["bride"]
            data["gallery"] = [saved_paths[f"gallery-{i}"] for i in range(1, 5)]
            json_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

        processed += 1
        print(f"OK {sheet.name} -> 6 foto di src/assets/people/{key}-*.jpg & wired {slug}")

    print(f"Selesai: {processed} sheet diproses.")


if __name__ == "__main__":
    main()
