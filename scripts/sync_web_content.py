#!/usr/bin/env python3
"""Copy published library artifacts into the web app's static public directory."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "app" / "public"


def main() -> None:
    manifest_path = ROOT / "data" / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for generated in (PUBLIC / "content", PUBLIC / "data"):
        if generated.exists():
            shutil.rmtree(generated)
    (PUBLIC / "data").mkdir(parents=True, exist_ok=True)
    shutil.copy2(manifest_path, PUBLIC / "data" / "manifest.json")

    copied = 0
    for section in ("reviews", "topics", "glossary"):
        for entry in manifest[section]:
            for artifact in entry["artifacts"].values():
                relative = Path(artifact["path"])
                source = (ROOT / relative).resolve()
                if ROOT not in source.parents or not source.is_file():
                    raise ValueError(f"Invalid or missing manifest artifact: {relative}")
                destination = PUBLIC / relative
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, destination)
                copied += 1
    print(f"Synced manifest and {copied} published artifacts to {PUBLIC}")


if __name__ == "__main__":
    main()
