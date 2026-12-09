#!/usr/bin/env python3
"""Render a canonical ePrint review JSON to Markdown, HTML and optionally PDF."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup
from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_FIELDS = (
    "schema_version",
    "kind",
    "status",
    "title",
    "date",
    "period_label",
    "coverage_start",
    "coverage_end",
    "review_basis",
    "intro",
    "papers",
    "source_notes",
)
REQUIRED_PAPER_FIELDS = (
    "eprint_id",
    "title",
    "paper_title",
    "url",
    "pdf_url",
    "meta",
    "authors",
    "review_basis",
    "body",
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Path to the canonical review JSON")
    parser.add_argument("--pdf", action="store_true", help="Also build a PDF with ReportLab")
    parser.add_argument("--output-dir", type=Path, help="Output directory (default: JSON directory)")
    parser.add_argument(
        "--font-regular",
        type=Path,
        default=os.environ.get("DAIMON_CJK_FONT_REGULAR"),
        help="TrueType font with Cyrillic support (default: DAIMON_CJK_FONT_REGULAR)",
    )
    parser.add_argument(
        "--font-bold",
        type=Path,
        default=os.environ.get("DAIMON_CJK_FONT_BOLD"),
        help="Bold TrueType font with Cyrillic support (default: DAIMON_CJK_FONT_BOLD)",
    )
    return parser.parse_args()


def load_review(path: Path) -> dict[str, Any]:
    with path.open(encoding="utf-8") as handle:
        review = json.load(handle)
    if not isinstance(review, dict):
        raise ValueError("Review JSON must contain an object")

    missing = [field for field in REQUIRED_FIELDS if field not in review]
    if missing:
        raise ValueError(f"Missing required fields: {', '.join(missing)}")
    if review["kind"] != "eprint-review":
        raise ValueError("Expected kind='eprint-review'")
    if not isinstance(review["papers"], list):
        raise ValueError("Field 'papers' must be an array")

    review.setdefault("tags", [])
    review.setdefault("updates", [])
    review["update_count"] = sum(len(group.get("items", [])) for group in review["updates"])
    seen_ids: set[str] = set()
    for index, paper in enumerate(review["papers"], start=1):
        if not isinstance(paper, dict):
            raise ValueError(f"Paper {index} must be an object")
        paper_missing = [field for field in REQUIRED_PAPER_FIELDS if field not in paper]
        if paper_missing:
            raise ValueError(f"Paper {index} is missing: {', '.join(paper_missing)}")
        if paper["eprint_id"] in seen_ids:
            raise ValueError(f"Duplicate ePrint ID: {paper['eprint_id']}")
        seen_ids.add(paper["eprint_id"])
    return review


def render_text(review: dict[str, Any], output_dir: Path, stem: str) -> tuple[Path, Path]:
    environment = Environment(
        loader=FileSystemLoader(ROOT / "templates"),
        undefined=StrictUndefined,
        autoescape=select_autoescape(("html", "xml")),
        keep_trailing_newline=True,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    output_dir.mkdir(parents=True, exist_ok=True)
    markdown_path = output_dir / f"{stem}.md"
    html_path = output_dir / f"{stem}.html"
    markdown_path.write_text(
        environment.get_template("eprint-review.md.j2").render(**review),
        encoding="utf-8",
    )
    html_path.write_text(
        environment.get_template("eprint-review.html.j2").render(**review),
        encoding="utf-8",
    )
    return markdown_path, html_path


def build_pdf(
    html_path: Path,
    pdf_path: Path,
    review: dict[str, Any],
    regular_font: Path | None,
    bold_font: Path | None,
) -> None:
    if not regular_font or not bold_font:
        raise ValueError(
            "PDF fonts are required: pass --font-regular and --font-bold "
            "or set DAIMON_CJK_FONT_REGULAR and DAIMON_CJK_FONT_BOLD"
        )
    for label, font_path in (("regular", regular_font), ("bold", bold_font)):
        if not font_path.is_file():
            raise ValueError(f"The {label} font does not exist: {font_path}")

    from reportlab.lib import colors
    from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

    pdfmetrics.registerFont(TTFont("ReviewSans", str(regular_font)))
    pdfmetrics.registerFont(TTFont("ReviewSans-Bold", str(bold_font)))
    pdfmetrics.registerFontFamily(
        "ReviewSans",
        normal="ReviewSans",
        bold="ReviewSans-Bold",
        italic="ReviewSans",
        boldItalic="ReviewSans-Bold",
    )

    teal = colors.HexColor("#176B68")
    styles = {
        "kicker": ParagraphStyle(
            "Kicker", fontName="ReviewSans-Bold", fontSize=7.4, leading=9,
            textColor=teal, spaceAfter=9, alignment=TA_LEFT,
        ),
        "title": ParagraphStyle(
            "Title", fontName="ReviewSans-Bold", fontSize=19, leading=21.5,
            textColor=teal, spaceAfter=8, alignment=TA_LEFT,
        ),
        "intro": ParagraphStyle(
            "Intro", fontName="ReviewSans", fontSize=9.0, leading=12.5,
            textColor=colors.HexColor("#364442"), spaceAfter=13,
            alignment=TA_JUSTIFY,
        ),
        "heading": ParagraphStyle(
            "Heading", fontName="ReviewSans-Bold", fontSize=11.2, leading=13.5,
            textColor=teal, spaceAfter=4, alignment=TA_LEFT, keepWithNext=True,
        ),
        "meta": ParagraphStyle(
            "Meta", fontName="ReviewSans", fontSize=7.3, leading=9,
            textColor=colors.HexColor("#52716E"), spaceAfter=4,
            alignment=TA_LEFT, keepWithNext=True,
        ),
        "body": ParagraphStyle(
            "Body", fontName="ReviewSans", fontSize=10.1, leading=13.5,
            textColor=colors.HexColor("#202726"), alignment=TA_JUSTIFY,
            spaceAfter=0, allowWidows=0, allowOrphans=0,
        ),
    }

    def markup(node: Any) -> str:
        return node.decode_contents().replace("<sup>", "<super>").replace("</sup>", "</super>")

    def footer(canvas: Any, doc: Any) -> None:
        canvas.saveState()
        canvas.setFont("ReviewSans", 7.5)
        canvas.setFillColor(colors.HexColor("#54706E"))
        canvas.drawRightString(
            A4[0] - 18 * mm, 8 * mm, f"Криптографический обзор / {doc.page}"
        )
        canvas.restoreState()

    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")
    story = [
        Paragraph(soup.select_one(".kicker").get_text(" ", strip=True), styles["kicker"]),
        Paragraph(soup.find("h1").get_text(" ", strip=True), styles["title"]),
        Paragraph(markup(soup.select_one(".intro")), styles["intro"]),
    ]
    for article in soup.find_all("article"):
        story.append(KeepTogether([
            Paragraph(markup(article.find("h2")), styles["heading"]),
            Paragraph(markup(article.select_one(".meta")), styles["meta"]),
            Paragraph(markup(article.find("p")), styles["body"]),
        ]))
        story.append(Spacer(1, 10))

    doc = SimpleDocTemplate(
        str(pdf_path),
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title=f"IACR ePrint / {review['period_label']} — {review['title']}",
        author="CryptoLib",
        subject=f"Обзор {len(review['papers'])} работ IACR ePrint; {review['review_basis']}",
    )
    doc.build(story, onFirstPage=footer, onLaterPages=footer)


def main() -> None:
    args = parse_args()
    source = args.source.resolve()
    review = load_review(source)
    output_dir = (args.output_dir or source.parent).resolve()
    markdown_path, html_path = render_text(review, output_dir, source.stem)
    print(markdown_path)
    print(html_path)
    if args.pdf:
        pdf_path = output_dir / f"{source.stem}.pdf"
        build_pdf(html_path, pdf_path, review, args.font_regular, args.font_bold)
        print(pdf_path)


if __name__ == "__main__":
    main()
