#!/usr/bin/env python3
"""Collect public IACR ePrint metadata and prepare a weekly review draft."""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
RSS_URL = "https://eprint.iacr.org/rss/rss.xml"
EPRINT_URL = "https://eprint.iacr.org"
DC_NS = "{http://purl.org/dc/elements/1.1/}"
ID_RE = re.compile(r"^(\d{4})/(\d+)$")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=ROOT / "config" / "eprint.json")
    parser.add_argument("--lookback-days", type=int, help="Override the configured collection window")
    parser.add_argument("--now", help="UTC collection time, for example 2026-12-09T07:43:48Z")
    parser.add_argument("--output", type=Path, help="Metadata JSON output path")
    parser.add_argument("--draft", type=Path, help="Markdown draft output path")
    return parser.parse_args()


def parse_time(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise ValueError("--now must include a timezone, normally Z")
    return parsed.astimezone(timezone.utc)


def iso_time(value: datetime) -> str:
    return value.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def clean_text(value: str | None) -> str:
    return " ".join((value or "").split())


def fetch(url: str, user_agent: str) -> bytes:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": user_agent,
            "Accept": "application/rss+xml, application/xml, text/html;q=0.9, */*;q=0.1",
        },
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def eprint_id(url: str) -> str:
    match = re.search(r"/(\d{4}/\d+)/?$", url)
    if not match:
        raise ValueError(f"Cannot extract ePrint ID from {url}")
    return match.group(1)


def keywords_for(title: str, abstract: str, categories: list[str], keywords: list[str]) -> list[str]:
    haystack = " ".join([title, abstract, *categories]).casefold()
    return [keyword for keyword in keywords if keyword.casefold() in haystack]


def parse_rss(payload: bytes, keywords: list[str]) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    root = ET.fromstring(payload)
    channel = root.find("channel")
    if channel is None:
        raise ValueError("RSS channel is missing")
    build_text = channel.findtext("lastBuildDate")
    build_date = parsedate_to_datetime(build_text).astimezone(timezone.utc) if build_text else None
    source = {
        "rss_url": RSS_URL,
        "rss_last_build_date": iso_time(build_date) if build_date else None,
        "metadata_license": clean_text(channel.findtext("copyright")),
        "article_license_note": "PDF licenses vary by article; see the rights field and the article itself.",
    }

    papers: list[dict[str, Any]] = []
    for item in channel.findall("item"):
        url = clean_text(item.findtext("link"))
        published_text = item.findtext("pubDate")
        if not url or not published_text:
            continue
        published = parsedate_to_datetime(published_text).astimezone(timezone.utc)
        title = clean_text(item.findtext("title"))
        abstract = clean_text(item.findtext("description"))
        categories = [clean_text(node.text) for node in item.findall("category") if clean_text(node.text)]
        enclosure = item.find("enclosure")
        pdf_url = enclosure.get("url") if enclosure is not None else f"{url}.pdf"
        pdf_bytes = None
        if enclosure is not None and enclosure.get("length", "").isdigit():
            pdf_bytes = int(enclosure.get("length", "0"))
        papers.append({
            "eprint_id": eprint_id(url),
            "title": title,
            "url": url,
            "pdf_url": pdf_url,
            "pdf_bytes": pdf_bytes,
            "published_at": iso_time(published),
            "authors": [clean_text(node.text) for node in item.findall(f"{DC_NS}creator") if clean_text(node.text)],
            "categories": categories,
            "abstract": abstract,
            "rights": clean_text(item.findtext(f"{DC_NS}rights")) or None,
            "matched_keywords": keywords_for(title, abstract, categories, keywords),
        })
    return papers, source


def parse_year(payload: bytes, year: int, keywords: list[str]) -> list[dict[str, Any]]:
    soup = BeautifulSoup(payload, "html.parser")
    papers: list[dict[str, Any]] = []
    for header in soup.select("div.paperList > div.d-flex.mb-1"):
        link = header.find("a", href=re.compile(r"^/\d{4}/\d+$"))
        if link is None:
            continue
        paper_id = link.get("href", "").strip("/")
        if not ID_RE.fullmatch(paper_id) or not paper_id.startswith(f"{year}/"):
            continue
        detail = header.find_next_sibling("div")
        if detail is None:
            continue
        updated_text = clean_text(header.find("small").get_text(" ") if header.find("small") else "")
        updated_match = re.search(r"Last updated:\s*(\d{4}-\d{2}-\d{2})", updated_text)
        if not updated_match:
            continue
        title_node = detail.select_one(".papertitle")
        title = clean_text(title_node.get_text(" ") if title_node else link.get_text(" "))
        abstract_node = detail.select_one(".paper-abstract")
        abstract = clean_text(abstract_node.get_text(" ") if abstract_node else "")
        categories = [clean_text(node.get_text(" ")) for node in detail.select(".badge.category")]
        authors_node = detail.select_one(".summaryauthors")
        authors_text = clean_text(authors_node.get_text(" ") if authors_node else "")
        papers.append({
            "eprint_id": paper_id,
            "title": title,
            "url": f"{EPRINT_URL}/{paper_id}",
            "pdf_url": f"{EPRINT_URL}/{paper_id}.pdf",
            "updated_at": updated_match.group(1),
            "authors": [part.strip() for part in authors_text.split(",") if part.strip()],
            "categories": categories,
            "abstract": abstract,
            "matched_keywords": keywords_for(title, abstract, categories, keywords),
        })
    return papers


def render_draft(inbox: dict[str, Any]) -> str:
    lines = [
        "---",
        f"title: \"Черновик обзора IACR ePrint за {inbox['window']['days']} дней\"",
        f"date: {inbox['generated_at'][:10]}",
        "status: draft",
        "review_basis: metadata_and_abstracts_only",
        f"new_papers: {len(inbox['new_papers'])}",
        f"updated_earlier_papers: {len(inbox['updated_papers'])}",
        "---",
        "",
        "# Черновик еженедельного обзора IACR ePrint",
        "",
        f"Окно: {inbox['window']['start']} — {inbox['window']['end']}. ",
        "Это автоматически собранные метаданные и аннотации, а не готовый научный обзор.",
        "",
        "## Новые работы",
        "",
    ]
    if not inbox["new_papers"]:
        lines.extend(["В заданном окне новых работ не обнаружено.", ""])
    for paper in inbox["new_papers"]:
        lines.extend([
            f"### [{paper['title']}]({paper['url']})",
            "",
            f"**{paper['eprint_id']}** · {paper['published_at']} · {', '.join(paper['authors'])}",
            "",
            f"Категории: {', '.join(paper['categories']) or 'не указаны'}.  ",
            f"Ключевые слова: {', '.join(paper['matched_keywords']) or 'нет совпадений'}.  ",
            f"Лицензия: {paper['rights'] or 'смотреть в статье'}.  ",
            f"[Точная ссылка на PDF]({paper['pdf_url']}).",
            "",
            "**Аннотация (источник: IACR ePrint):**",
            "",
            paper["abstract"],
            "",
            "- [ ] PDF скачан и прочитан полностью.",
            "- [ ] Проверены модель, предположения и границы результата.",
            "- [ ] Численные результаты сверены с таблицами и условиями эксперимента.",
            "- [ ] Написан самостоятельный вывод; статус изменён на `published` только после проверки.",
            "",
        ])
    lines.extend(["## Обновления ранее размещённых работ", ""])
    if not inbox["updated_papers"]:
        lines.extend(["Обновлений в заданном окне не обнаружено.", ""])
    for paper in inbox["updated_papers"]:
        lines.append(
            f"- {paper['updated_at']}: [{paper['eprint_id']} — {paper['title']}]({paper['url']}) · "
            f"[PDF]({paper['pdf_url']}). Сам факт обновления не показывает характер изменений."
        )
    lines.extend([
        "",
        "## Источники и условия использования",
        "",
        f"- [RSS IACR ePrint]({RSS_URL}), снимок: {inbox['source']['rss_last_build_date']}.",
        *[f"- [Годовой список {year}]({EPRINT_URL}/{year}/)." for year in inbox["source"]["annual_index_years"]],
        f"- {inbox['source']['metadata_license']}",
        "- PDF автоматически в репозиторий не добавляются: лицензии статей различаются.",
        "",
    ])
    return "\n".join(lines)


def main() -> None:
    args = parse_args()
    config = json.loads(args.config.read_text(encoding="utf-8"))
    now = parse_time(args.now) if args.now else datetime.now(timezone.utc)
    days = args.lookback_days if args.lookback_days is not None else int(config.get("lookback_days", 7))
    if days <= 0:
        raise ValueError("Collection window must be positive")
    # N calendar dates including the run date; this avoids dropping papers from
    # the first date merely because the weekly run happens after midnight.
    cutoff = (now - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)
    date_stamp = now.date().isoformat()
    output = args.output or ROOT / "data" / "eprint" / "inbox" / f"{date_stamp}.json"
    draft = args.draft or ROOT / "content" / "eprint" / "drafts" / f"{date_stamp}.md"
    keywords = list(config.get("preferred_keywords", []))
    user_agent = config.get("user_agent", "CryptoLib-Eprint-Monitor/0.1")

    rss_papers, source = parse_rss(fetch(RSS_URL, user_agent), keywords)
    new_papers = sorted(
        (paper for paper in rss_papers if cutoff <= parse_time(paper["published_at"]) <= now),
        key=lambda paper: (paper["published_at"], paper["eprint_id"]),
    )
    new_ids = {paper["eprint_id"] for paper in new_papers}

    updated_papers: list[dict[str, Any]] = []
    annual_years: list[int] = []
    if config.get("include_updates", True):
        for year in range(cutoff.year, now.year + 1):
            annual_years.append(year)
            yearly = parse_year(fetch(f"{EPRINT_URL}/{year}/", user_agent), year, keywords)
            for paper in yearly:
                updated = datetime.strptime(paper["updated_at"], "%Y-%m-%d").date()
                if cutoff.date() <= updated <= now.date() and paper["eprint_id"] not in new_ids:
                    updated_papers.append(paper)
        updated_papers.sort(key=lambda paper: (paper["updated_at"], paper["eprint_id"]))

    inbox = {
        "schema_version": 1,
        "kind": "eprint-inbox",
        "status": "draft",
        "generated_at": iso_time(now),
        "window": {"start": iso_time(cutoff), "end": iso_time(now), "days": days},
        "source": {**source, "annual_index_years": annual_years},
        "preferred_keywords": keywords,
        "new_papers": new_papers,
        "updated_papers": updated_papers,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(inbox, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Metadata: {output}")
    if draft.exists():
        print(f"Draft kept unchanged: {draft}", file=sys.stderr)
    else:
        draft.parent.mkdir(parents=True, exist_ok=True)
        draft.write_text(render_draft(inbox), encoding="utf-8")
        print(f"Draft: {draft}")
    print(f"New papers: {len(new_papers)}; earlier papers updated: {len(updated_papers)}")


if __name__ == "__main__":
    main()
