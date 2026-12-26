#!/usr/bin/env python3
"""Publisher's-edition audit and assembly for GEEHUB manuscripts.

Accepts Markdown or a JSON snapshot returned by Dropbox Paper. It never
rewrites or deletes source material. Editorial inclusion/exclusion is explicit
in a decisions JSON file; every omission is recorded in the audit report.
"""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

HEADING = re.compile(r"^(?P<level>#{1,3})\s+(?P<title>.+?)\s*$")
WORD = re.compile(r"[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)?")
SENTENCE = re.compile(r"[.!?]+(?:[”’\"')\]]*)?(?=\s|$)")
MIN_SUBSTANTIAL_WORDS = 45
FRAGMENT_WORDS = 12


def words(text: str) -> list[str]:
    return WORD.findall(text)


def split_paragraphs(lines: list[str]) -> list[str]:
    paragraphs: list[str] = []
    current: list[str] = []
    for line in lines:
        if not line.strip():
            if current:
                paragraphs.append(" ".join(part.strip() for part in current))
                current = []
        else:
            current.append(line.strip())
    if current:
        paragraphs.append(" ".join(part.strip() for part in current))
    return paragraphs


def paper_snapshot_to_markdown(data: dict[str, Any]) -> tuple[str, list[dict[str, Any]]]:
    """Flatten a Paper snapshot while retaining stable section IDs and paths."""
    lines = data.get("sectionLines") or data.get("section_lines") or []
    sections = data.get("sections") or []
    grouped: dict[str, list[dict[str, Any]]] = {}
    for line in lines:
        sid = line.get("sectionId") or line.get("section_id")
        if sid:
            grouped.setdefault(sid, []).append(line)

    chunks: list[str] = []
    provenance: list[dict[str, Any]] = []
    line_cursor = 1
    for section in sections:
        sid = section.get("id") or section.get("section_id")
        if not sid:
            continue
        entries = sorted(
            grouped.get(sid, []),
            key=lambda item: item.get("sectionLine", item.get("section_line", 0)),
        )
        body = [entry.get("markdown", "") for entry in entries if entry.get("markdown", "").strip()]
        if not body:
            continue
        path = section.get("displayPath") or section.get("display_path", "")
        provenance.append({
            "section_id": sid,
            "display_path": path,
            "line_count": len(body),
            "start_line": line_cursor,
            "source_revision": data.get("revision"),
        })
        chunks.extend(body)
        line_cursor += len(body) * 2
    separator = chr(10) + chr(10)
    return separator.join(chunks).strip() + chr(10), provenance


def parse_chapters(markdown: str) -> list[dict[str, Any]]:
    lines = markdown.splitlines()
    starts = [i for i, line in enumerate(lines) if (match := HEADING.match(line)) and len(match.group("level")) <= 2]
    if not starts:
        return [{
            "heading": "Manuscript",
            "heading_line": 1,
            "body": markdown.strip(),
            "body_lines": lines,
        }] if markdown.strip() else []
    chapters: list[dict[str, Any]] = []
    if starts[0] > 0 and any(line.strip() for line in lines[:starts[0]]):
        chapters.append({
            "heading": "Preamble",
            "heading_level": 1,
            "heading_line": 1,
            "body": "\n".join(lines[:starts[0]]).strip(),
            "body_lines": lines[:starts[0]],
        })
    for index, start in enumerate(starts):
        end = starts[index + 1] if index + 1 < len(starts) else len(lines)
        match = HEADING.match(lines[start])
        heading = match.group("title")
        heading_level = len(match.group("level"))
        body_lines = lines[start + 1:end]
        chapters.append({
            "heading": heading,
            "heading_level": heading_level,
            "heading_line": start + 1,
            "body": "\n".join(body_lines).strip(),
            "body_lines": body_lines,
        })
    return chapters


def repeated_ngrams(paragraphs: list[str], size: int = 8) -> list[dict[str, Any]]:
    counts: Counter[str] = Counter()
    for paragraph in paragraphs:
        tokens = [token.lower() for token in words(paragraph)]
        for i in range(max(0, len(tokens) - size + 1)):
            counts[" ".join(tokens[i:i + size])] += 1
    return [{"phrase": phrase, "occurrences": count}
            for phrase, count in counts.most_common(12) if count > 1]


def audit_chapter(chapter: dict[str, Any], index: int) -> dict[str, Any]:
    body = chapter["body"]
    paragraphs = split_paragraphs(chapter["body_lines"])
    paragraph_word_counts = [len(words(p)) for p in paragraphs]
    tokens = words(body)
    sentence_count = len(SENTENCE.findall(body))
    lower = [token.lower() for token in tokens]
    pronouns = {
        "first_person": sum(t in {"i", "we", "me", "us", "my", "our", "mine", "ours"} for t in lower),
        "second_person": sum(t in {"you", "your", "yours"} for t in lower),
        "third_person": sum(t in {"he", "she", "they", "him", "her", "them", "his", "their"} for t in lower),
    }
    flags: list[str] = []
    if not tokens:
        flags.append("empty_chapter")
    if len(tokens) < 250:
        flags.append("short_chapter_review")
    if paragraphs and sum(n < FRAGMENT_WORDS for n in paragraph_word_counts) / len(paragraphs) > 0.35:
        flags.append("fragmented_paragraphing")
    if paragraphs and sum(n >= MIN_SUBSTANTIAL_WORDS for n in paragraph_word_counts) / len(paragraphs) < 0.35:
        flags.append("few_developed_paragraphs")
    if paragraph_word_counts and max(paragraph_word_counts) > 220:
        flags.append("very_long_paragraph_review")
    if sentence_count and len(tokens) / sentence_count > 38:
        flags.append("sentence_density_review")
    if len(pronouns) > 1 and max(pronouns.values()) > 0:
        dominant = max(pronouns, key=pronouns.get)
        flags.append("point_of_view_profile:" + dominant)
    return {
        "index": index,
        "heading": chapter["heading"],
        "heading_line": chapter["heading_line"],
        "section_id": chapter.get("section_id"),
        "display_path": chapter.get("display_path"),
        "word_count": len(tokens),
        "paragraph_count": len(paragraphs),
        "paragraph_word_counts": paragraph_word_counts,
        "median_paragraph_words": sorted(paragraph_word_counts)[len(paragraph_word_counts)//2] if paragraph_word_counts else 0,
        "sentence_count": sentence_count,
        "point_of_view_profile": pronouns,
        "opening": " ".join(words(body)[:28]),
        "closing": " ".join(words(body)[-28:]),
        "repeated_phrases": repeated_ngrams(paragraphs),
        "flags": flags,
    }


def apply_decisions(chapters: list[dict[str, Any]], decisions: dict[str, Any]) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    rules = decisions.get("chapters", {})
    included, excluded, review = [], [], []
    omitted_paths: list[tuple[str, str]] = []
    for index, chapter in enumerate(chapters, 1):
        key = chapter.get("section_id") or str(index)
        rule = rules.get(key, rules.get(str(index), {}))
        action = rule.get("action", "review")
        if action not in {"include", "omit", "review"}:
            raise ValueError(f"Invalid editorial action for chapter {key}: {action}")
        path = chapter.get("display_path", "")
        inherited = next(
            ((parent, reason) for parent, reason in omitted_paths
             if path and parent and path.startswith(parent.rstrip("/") + "/")),
            None,
        )
        if inherited:
            action = "omit"
            reason = "Omitted with parent section: " + inherited[0]
        else:
            reason = rule.get("reason", "")
        record = {**chapter, "editorial_action": action, "editorial_reason": reason}
        if action == "include":
            included.append(record)
        elif action == "omit":
            excluded.append(record)
            if path:
                omitted_paths.append((path, reason))
        else:
            review.append(record)
    return included, excluded, review



def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Markdown manuscript or Dropbox Paper JSON snapshot")
    parser.add_argument("--format", choices=("markdown", "paper-json"), default="markdown")
    parser.add_argument("--decisions", type=Path, help="JSON file containing explicit chapter include/omit decisions")
    parser.add_argument("--output", type=Path, help="write the curated Markdown edition")
    parser.add_argument("--report", type=Path, help="write the editorial audit JSON")
    args = parser.parse_args()

    raw = args.source.read_text(encoding="utf-8")
    provenance: list[dict[str, Any]] = []
    revision = None
    title = args.source.stem.replace("_", " ").title()
    if args.format == "paper-json":
        snapshot = json.loads(raw)
        markdown, provenance = paper_snapshot_to_markdown(snapshot)
        revision = snapshot.get("revision")
        title = snapshot.get("title") or title
    else:
        markdown = raw

    chapters = parse_chapters(markdown)
    if provenance:
        by_line = {item["start_line"]: item for item in provenance}
        for chapter in chapters:
            source = by_line.get(chapter["heading_line"])
            if source:
                chapter["section_id"] = source["section_id"]
                chapter["display_path"] = source["display_path"]
    decisions = json.loads(args.decisions.read_text(encoding="utf-8")) if args.decisions else {}
    included, excluded, review = apply_decisions(chapters, decisions)
    chapter_audits = [audit_chapter(chapter, i) for i, chapter in enumerate(chapters, 1)]

    headings = [chapter["heading"].strip().casefold() for chapter in chapters]
    duplicate_headings = sorted({h for h in headings if headings.count(h) > 1})
    expected_sections = snapshot.get("sections", []) if args.format == "paper-json" else []
    received_ids = {item["section_id"] for item in provenance}
    missing_sections = [
        {"section_id": item.get("id") or item.get("section_id"),
         "display_path": item.get("displayPath") or item.get("display_path", "")}
        for item in expected_sections
        if (item.get("id") or item.get("section_id")) not in received_ids
    ]
    report = {
        "title": title,
        "source": str(args.source),
        "source_format": args.format,
        "dropbox_paper_document_id": snapshot.get("docId") if args.format == "paper-json" else None,
        "dropbox_paper_revision": revision,
        "source_provenance": provenance,
        "snapshot_complete": not missing_sections,
        "missing_sections": missing_sections,
        "chapter_count": len(chapters),
        "included_count": len(included),
        "explicitly_omitted_count": len(excluded),
        "review_count": len(review),
        "review_queue": [
            {"heading": ch["heading"], "section_id": ch.get("section_id"),
             "display_path": ch.get("display_path")}
            for ch in review
        ],
        "word_count": sum(len(words(ch["body"])) for ch in included),
        "duplicate_headings": duplicate_headings,
        "chapters": chapter_audits,
        "omissions": [
            {"heading": ch["heading"], "section_id": ch.get("section_id"),
             "display_path": ch.get("display_path"), "reason": ch["editorial_reason"]}
            for ch in excluded
        ],
        "editorial_limit": "Mechanical checks identify review targets; they do not decide narrative coherence or authorize omissions.",
    }

    if args.output:
        output_blocks = []
        if not any(chapter["heading"] == "Preamble" for chapter in included):
            output_blocks.append("# " + title)
        for chapter in included:
            heading = (
                "# " + title if chapter["heading"] == "Preamble" else
                "#" * chapter.get("heading_level", 2) + " " + chapter["heading"]
            )
            output_blocks.append(heading + ("\n\n" + chapter["body"] if chapter["body"] else ""))
        output = "\n\n".join(output_blocks).strip() + "\n"
        args.output.write_text(output, encoding="utf-8")
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "title": title,
        "chapters": len(chapters),
        "included": len(included),
        "explicitly_omitted": len(excluded),
        "review": len(review),
        "words": report["word_count"],
        "duplicate_headings": duplicate_headings,
        "flags": {item["heading"]: item["flags"] for item in chapter_audits if item["flags"]},
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
