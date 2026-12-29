"""Pure-Python validation for cumulative HyperPhysique doll-stage lineage."""
from __future__ import annotations

CANONICAL_STAGE_ID = "doll-stage-01"

def validate_development_stage(value):
    """Return a normalized stage contract or raise ValueError.

    Missing metadata remains backward-compatible for unrelated/legacy jobs.
    """
    if value is None:
        return {
            "stage_id": "unclassified",
            "base_stage_id": "unclassified",
            "parent_stage_id": None,
            "stage_kind": "unclassified",
            "lineage_validated": False,
        }
    if not isinstance(value, dict):
        raise ValueError("development_stage must be a JSON object")
    stage = dict(value)
    required = ("stage_id", "base_stage_id", "stage_kind")
    missing = [key for key in required if not str(stage.get(key, "")).strip()]
    if missing:
        raise ValueError("development_stage missing required field(s): " + ", ".join(missing))
    stage_id = str(stage["stage_id"]).strip()
    base_id = str(stage["base_stage_id"]).strip()
    kind = str(stage["stage_kind"]).strip()
    parent = stage.get("parent_stage_id")
    if kind == "canonical_base":
        if stage_id != CANONICAL_STAGE_ID or base_id != CANONICAL_STAGE_ID:
            raise ValueError("canonical_base must use doll-stage-01 for stage_id and base_stage_id")
        if parent not in (None, ""):
            raise ValueError("canonical doll-stage-01 cannot have a parent_stage_id")
    elif kind == "refinement":
        if base_id != CANONICAL_STAGE_ID:
            raise ValueError("every refinement must retain base_stage_id doll-stage-01")
        if not isinstance(parent, str) or not parent.strip():
            raise ValueError("every refinement must identify its immediate parent_stage_id")
        if parent.strip() == stage_id:
            raise ValueError("a refinement cannot be its own parent")
        if stage_id == CANONICAL_STAGE_ID:
            raise ValueError("a refinement must use a new stage_id")
        stage["parent_stage_id"] = parent.strip()
    else:
        raise ValueError("stage_kind must be canonical_base or refinement")
    stage["stage_id"] = stage_id
    stage["base_stage_id"] = base_id
    stage["stage_kind"] = kind
    stage["lineage_validated"] = True
    return stage
