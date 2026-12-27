"""Python access layer for the canonical GEEHUB physique-reference registry.

Used by Blender and other Python-side production engines. This module resolves
source metadata only; it does not download media or claim visual inspection.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Iterable

ENGINE_ROOT = Path(__file__).resolve().parent
REPOSITORY_ROOT = ENGINE_ROOT.parent
DEFAULT_REGISTRY_PATH = REPOSITORY_ROOT / "characters" / "PHYSIQUE_REFERENCE_SOURCES.json"


def load_physique_reference_library(path: Path | str | None = None) -> dict[str, Any]:
    registry_path = Path(path) if path is not None else DEFAULT_REGISTRY_PATH
    with registry_path.open("r", encoding="utf-8") as handle:
        registry = json.load(handle)
    references = registry.get("references")
    if not isinstance(references, list):
        raise ValueError("PHYSIQUE_REFERENCE_SOURCES_INVALID")
    ids: set[str] = set()
    for reference in references:
        source_id = reference.get("id") if isinstance(reference, dict) else None
        if not isinstance(source_id, str) or not source_id or not reference.get("name"):
            raise ValueError("PHYSIQUE_REFERENCE_RECORD_INVALID")
        if source_id in ids:
            raise ValueError("PHYSIQUE_REFERENCE_ID_DUPLICATE_" + source_id)
        ids.add(source_id)
        if not isinstance(reference.get("sourceLinks"), list):
            reference["sourceLinks"] = []
        if not isinstance(reference.get("assetRecords"), list):
            reference["assetRecords"] = []
    return registry


def _ids(values: Iterable[str] | str | None) -> set[str]:
    if values is None:
        return set()
    if isinstance(values, str):
        values = values.split(",")
    return {value.strip() for value in values if isinstance(value, str) and value.strip()}


def resolve_physique_references(
    registry: dict[str, Any], reference_ids: Iterable[str] | str | None = None
) -> list[dict[str, Any]]:
    references = registry.get("references") if isinstance(registry, dict) else None
    if not isinstance(references, list):
        raise ValueError("A loaded physique reference registry is required")
    wanted = _ids(reference_ids)
    selected = [reference for reference in references if reference["id"] in wanted]
    found = {reference["id"] for reference in selected}
    missing = wanted - found
    if missing:
        raise KeyError("PHYSIQUE_REFERENCE_IDS_NOT_FOUND:" + ",".join(sorted(missing)))
    return selected


def list_physique_reference_assets(
    registry: dict[str, Any], reference_id: str | None = None
) -> list[dict[str, Any]]:
    references = (
        registry.get("references", [])
        if reference_id is None
        else resolve_physique_references(registry, [reference_id])
    )
    return [
        {**asset, "referenceId": reference["id"], "referenceName": reference["name"]}
        for reference in references
        for asset in reference.get("assetRecords", [])
    ]


def build_physique_reference_context(
    registry: dict[str, Any], reference_ids: Iterable[str] | str | None = None
) -> list[dict[str, Any]]:
    context = []
    for reference in resolve_physique_references(registry, reference_ids):
        context.append({
            "id": reference["id"],
            "name": reference["name"],
            "modellingFocus": reference.get("modellingFocus", []),
            "appealProfile": reference.get("appealProfile"),
            "focusProvenance": reference.get("focusProvenance", ""),
            "sourceLinks": [
                {
                    "kind": link.get("kind", ""),
                    "label": link.get("label", ""),
                    "url": link.get("url", ""),
                }
                for link in reference.get("sourceLinks", [])
                if link.get("url")
            ],
            "assetRecords": [
                {
                    "assetId": asset.get("assetId", ""),
                    "mediaType": asset.get("mediaType", ""),
                    "title": asset.get("title", ""),
                    "url": asset.get("url", ""),
                    "publisher": asset.get("publisher", ""),
                    "publishedAt": asset.get("publishedAt"),
                    "usefulViews": asset.get("usefulViews", []),
                    "reviewStatus": asset.get("reviewStatus", "unreviewed"),
                }
                for asset in reference.get("assetRecords", [])
                if asset.get("url")
            ],
            "reviewStatus": reference.get("reviewStatus", reference.get("status", "unreviewed")),
        })
    return context


DEFAULT_APPEAL_MODEL_PATH = REPOSITORY_ROOT / "characters" / "MASCULINE_APPEAL_MODEL.json"


def load_masculine_appeal_model(path: Path | str | None = None) -> dict[str, Any]:
    """Load the central design objective shared by image and sculpting engines."""
    model_path = Path(path) if path is not None else DEFAULT_APPEAL_MODEL_PATH
    with model_path.open("r", encoding="utf-8") as handle:
        model = json.load(handle)
    if model.get("priority") != "centerpiece" or not isinstance(model.get("dimensions"), list):
        raise ValueError("MASCULINE_APPEAL_MODEL_INVALID")
    return model
