#!/usr/bin/env python3
"""Generate one JSON resource index for each program semester defined in resources.manifest.json."""

import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = json.loads((ROOT / "resources.manifest.json").read_text(encoding="utf-8"))
PROGRAMS = tuple(p["id"] for p in MANIFEST["programs"])
CATEGORIES = tuple(c["id"] for c in MANIFEST["categories"])
BANNED_EXTENSIONS = {ext.lower() for ext in MANIFEST.get("bannedExtensions", [])}
BANNED_FILES = {name.lower() for name in MANIFEST.get("bannedFiles", [])}


def is_banned(path: Path) -> bool:
    name = path.name.lower()
    return name.startswith(".") or name in BANNED_FILES or path.suffix.lower() in BANNED_EXTENSIONS


def scan(folder: Path):
    entries = []
    if not folder.is_dir():
        return entries

    items = sorted(
        folder.iterdir(),
        key=lambda path: (not path.is_dir(), path.name.lower()),
    )
    for path in items:
        if is_banned(path):
            continue
        if path.is_dir():
            entries.append({
                "type": "dir",
                "name": path.name,
                "path": path.relative_to(ROOT).as_posix(),
                "children": scan(path),
            })
        elif path.is_file():
            relative = path.relative_to(ROOT).as_posix()
            entries.append({
                "type": "file",
                "name": path.name,
                "path": relative,
                "url": relative,
                "size": path.stat().st_size,
            })
    return entries


SEMESTERS = tuple(s["id"] for s in MANIFEST["semesters"])


def generate():
    for prog in PROGRAMS:
        semesters_dir = ROOT / prog / "semesters"
        data_dir = ROOT / prog / "data"
        data_dir.mkdir(parents=True, exist_ok=True)

        if not semesters_dir.is_dir():
            for sem in SEMESTERS:
                data = {"metadata": {"lastUpdated": datetime.now().strftime("%B %d, %Y")}}
                for category in CATEGORIES:
                    data[category] = []
                output = data_dir / f"{sem}.json"
                output.write_text(json.dumps(data, indent=2), encoding="utf-8")
                print(f"Generated {output.relative_to(ROOT).as_posix()}")
            continue

        generated_names = set()
        for semester in semesters_dir.iterdir():
            if not semester.is_dir():
                continue

            generated_names.add(semester.name)
            data = {"metadata": {"lastUpdated": datetime.now().strftime("%B %d, %Y")}}
            for category in CATEGORIES:
                data[category] = scan(semester / category)

            output = data_dir / f"{semester.name}.json"
            output.write_text(json.dumps(data, indent=2), encoding="utf-8")
            print(f"Generated {output.relative_to(ROOT).as_posix()}")

        for stale in data_dir.glob("*.json"):
            if stale.stem not in generated_names:
                stale.unlink()
                print(f"Removed stale {stale.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    generate()
