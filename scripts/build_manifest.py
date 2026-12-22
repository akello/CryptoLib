#!/usr/bin/env python3
"""Build a deterministic offline-content manifest for web and mobile clients."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
TOPIC_GROUP_IDS = {"history", "block-ciphers", "asymmetric", "theory", "post-quantum", "misc"}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--generated-at", help="Fixed UTC timestamp for reproducible builds")
    parser.add_argument("--output", type=Path, default=ROOT / "data" / "manifest.json")
    return parser.parse_args()


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def file_record(path: Path) -> dict[str, Any]:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return {"path": relative(path), "size_bytes": path.stat().st_size, "sha256": digest.hexdigest()}


def markdown_metadata(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8")
    metadata: dict[str, Any] = {}
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end != -1:
            for line in text[4:end].splitlines():
                match = re.match(r"^(title|date|updated|status|group|summary|tags|related):\s*(.*?)\s*$", line)
                if match:
                    key, value = match.groups()
                    if key in {"tags", "related"} and value.startswith("[") and value.endswith("]"):
                        metadata[key] = [item.strip().strip("\"'") for item in value[1:-1].split(",") if item.strip()]
                    else:
                        metadata[key] = value.strip("\"'")
    heading = re.search(r"^#\s+(.+?)\s*$", text, flags=re.MULTILINE)
    metadata.setdefault("title", heading.group(1) if heading else path.stem)
    metadata.setdefault("status", "published")
    return metadata


def document_entry(path: Path, kind: str) -> dict[str, Any]:
    metadata = markdown_metadata(path)
    artifacts = {"md": file_record(path)}
    for extension in ("html", "pdf"):
        artifact = path.with_suffix(f".{extension}")
        if artifact.is_file():
            artifacts[extension] = file_record(artifact)
    entry = {
        "kind": kind,
        "title": metadata["title"],
        "status": metadata["status"],
        "date": metadata.get("date") or metadata.get("updated"),
        "summary": metadata.get("summary", ""),
        "tags": metadata.get("tags", []),
        "related": metadata.get("related", []),
        "artifacts": artifacts,
    }
    if kind == "topic":
        group = metadata.get("group", "misc")
        if group not in TOPIC_GROUP_IDS:
            raise ValueError(f"Unknown topic group {group!r} in {relative(path)}")
        entry["group"] = group
    return entry


def review_entry(path: Path) -> dict[str, Any]:
    review = json.loads(path.read_text(encoding="utf-8"))
    artifacts = {"json": file_record(path)}
    for extension in ("md", "html", "pdf"):
        artifact = path.with_suffix(f".{extension}")
        if artifact.is_file():
            artifacts[extension] = file_record(artifact)
    return {
        "kind": "eprint-review",
        "title": review["title"],
        "status": review["status"],
        "date": review["date"],
        "period": {"start": review["coverage_start"], "end": review["coverage_end"]},
        "tags": review.get("tags", []),
        "paper_ids": [paper["eprint_id"] for paper in review.get("papers", [])],
        "artifacts": artifacts,
    }


def imported_review_entry(path: Path) -> dict[str, Any]:
    entry = document_entry(path, "review-document")
    entry["paper_ids"] = sorted(set(re.findall(r"\b20\d{2}/\d+\b", path.read_text(encoding="utf-8"))))
    return entry


def normalized_time(value: str | None) -> str:
    if value:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            raise ValueError("--generated-at must include a timezone, normally Z")
        now = parsed.astimezone(timezone.utc)
    else:
        now = datetime.now(timezone.utc)
    return now.isoformat(timespec="seconds").replace("+00:00", "Z")


def content_version(entries: list[dict[str, Any]]) -> str:
    records = []
    for entry in entries:
        for artifact in entry["artifacts"].values():
            records.append((artifact["path"], artifact["sha256"]))
    canonical = "".join(f"{path}\0{digest}\n" for path, digest in sorted(records))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def main() -> None:
    args = parse_args()
    reviews = []
    for path in sorted((ROOT / "content" / "eprint").glob("**/*.json")):
        if "drafts" in path.parts:
            continue
        review = json.loads(path.read_text(encoding="utf-8"))
        if review.get("kind") == "eprint-review" and review.get("status") == "published":
            reviews.append(review_entry(path))
    for path in sorted((ROOT / "content" / "reviews").glob("**/*.md")):
        if path.name != "index.md" and markdown_metadata(path)["status"] == "published":
            reviews.append(imported_review_entry(path))
    reviews.sort(key=lambda entry: (entry["date"] or "", entry["title"]), reverse=True)

    topics = [
        document_entry(path, "topic")
        for path in sorted((ROOT / "content" / "topics").glob("**/*.md"))
        if path.name != "index.md" and markdown_metadata(path)["status"] == "published"
    ]
    glossary = [
        document_entry(path, "glossary")
        for path in sorted((ROOT / "content" / "glossary").glob("**/*.md"))
        if path.name != "index.md" and markdown_metadata(path)["status"] == "published"
    ]
    entries = [*reviews, *topics, *glossary]
    manifest = {
        "schema_version": 1,
        "generated_at": normalized_time(args.generated_at),
        "content_version": content_version(entries),
        "counts": {
            "reviews": len(reviews),
            "papers": sum(len(entry["paper_ids"]) for entry in reviews if entry["kind"] == "eprint-review"),
            "topics": len(topics),
            "glossary": len(glossary),
        },
        "reviews": reviews,
        "topics": topics,
        "glossary": glossary,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(args.output)
    print(f"Content version: {manifest['content_version']}")
    print(json.dumps(manifest["counts"], ensure_ascii=False))


if __name__ == "__main__":
    main()
