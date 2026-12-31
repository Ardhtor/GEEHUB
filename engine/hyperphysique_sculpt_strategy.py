"""Evidence-aware sculpt brushes: source data guides review; only reviewed data drives geometry."""
from __future__ import annotations
import math
from typing import Any, Iterable, Mapping, Sequence

V3 = tuple[float, float, float]

# Normalized neutral-body coordinates. These are design hypotheses, not measurements.
ANATOMICAL_BRUSHES = {
    "pec_clavicular": {"region":"upper_chest","center":(0,-.08,.64),"radius":(.23,.16,.11),"direction":(0,-1,.12),"intent":"broad upper chest beneath clavicles","avoid":"detached shelf"},
    "pec_sternocostal": {"region":"mid_chest","center":(0,-.10,.55),"radius":(.30,.19,.17),"direction":(0,-1,0),"intent":"integrated forward chest depth","avoid":"paired spherical balloons"},
    "pec_costal": {"region":"lower_chest","center":(0,-.07,.44),"radius":(.26,.16,.10),"direction":(0,-.7,-.1),"intent":"lower-pec fullness blending into rib cage","avoid":"detached lower lobes"},
    "pec_lateral_insertion": {"region":"outer_chest","center":(.28,-.02,.55),"radius":(.12,.13,.17),"direction":(.7,-.25,0),"intent":"lateral sweep into anterior deltoid","avoid":"floating outer pec"},
    "lat_sweep": {"region":"upper_back","center":(0,.09,.52),"radius":(.36,.17,.29),"direction":(0,.55,0),"intent":"three-dimensional back width and thickness","avoid":"uniform torso inflation"},
    "deltoid_cap": {"region":"shoulder","center":(.39,0,.62),"radius":(.15,.15,.16),"direction":(.5,0,.05),"intent":"shoulder contour continuous with chest and arm","avoid":"detached ball"},
    "quadriceps_sweep": {"region":"front_thigh","center":(.16,-.04,.22),"radius":(.14,.12,.25),"direction":(.15,-.3,0),"intent":"continuous thigh mass and lateral sweep","avoid":"isolated muscle lumps"},
}

def _vec(v: Sequence[float]) -> V3:
    if len(v) != 3: raise ValueError("vectors must have three components")
    return tuple(float(x) for x in v)

def gaussian_brush(point: V3, center: V3, radius: V3, direction: V3, strength: float) -> V3:
    p,c,r,d = map(_vec,(point,center,radius,direction))
    if any(x <= 0 for x in r): raise ValueError("brush radii must be positive")
    w = math.exp(-.5 * sum(((p[i]-c[i])/r[i])**2 for i in range(3)))
    return tuple(d[i]*float(strength)*w for i in range(3))

def apply_brush_stack(vertices: Iterable[V3], brushes: Iterable[Mapping[str,Any]]) -> list[V3]:
    stack=list(brushes); result=[]
    for vertex in vertices:
        p=_vec(vertex); delta=[0.0,0.0,0.0]
        for b in stack:
            d=gaussian_brush(p,b["center"],b["radius"],b["direction"],b["strength"])
            for i in range(3): delta[i]+=d[i]
        result.append(tuple(p[i]+delta[i] for i in range(3)))
    return result

def build_sculpt_strategy(appeal_model: Mapping[str,Any], registry: Mapping[str,Any], reference_ids=None) -> dict[str,Any]:
    if appeal_model.get("priority")!="centerpiece" or not isinstance(appeal_model.get("dimensions"),list):
        raise ValueError("MASCULINE_APPEAL_MODEL_INVALID")
    refs=registry.get("references")
    if not isinstance(refs,list): raise ValueError("PHYSIQUE_REFERENCE_REGISTRY_INVALID")
    wanted=set(reference_ids or ())
    selected=[r for r in refs if not wanted or r.get("id") in wanted]
    missing=wanted-{r.get("id") for r in selected}
    if missing: raise KeyError("PHYSIQUE_REFERENCE_IDS_NOT_FOUND:"+",".join(sorted(missing)))
    # Indexed references are retrieval cues only. Until multi-view review, their
    # geometry weight remains zero; no anatomy is reverse-engineered from prose.
    lenses=[{"reference_id":r["id"],"name":r.get("name",""),
             "modelling_focus":list(r.get("modellingFocus",[])),
             "evidence_status":r.get("reviewStatus",r.get("status","unreviewed")),
             "assets":[{"id":a.get("assetId",""),"type":a.get("mediaType",""),
                        "title":a.get("title",""),"url":a.get("url",""),
                        "views":list(a.get("usefulViews",[])),
                        "review_status":a.get("reviewStatus","unreviewed")}
                       for a in r.get("assetRecords",[])],
             "geometry_weight":0.0} for r in selected]
    brushes=[{"id":key,**spec,"strength":0.0,
              "status":"design-defined-awaiting-calibration",
              "provenance":"characters/MASCULINE_APPEAL_MODEL.json"}
             for key,spec in ANATOMICAL_BRUSHES.items()]
    physique=next((d for d in appeal_model["dimensions"] if d.get("id")=="physique"),{})
    pec=physique.get("pectorals",{})
    return {"schema":"geehub.hyperphysique-sculpt-strategy/1",
            "method":"landmark-normalized-anisotropic-gaussian-brush-stack",
            "source_observations_are_not_measurements":True,
            "design_dimensions":[{"id":d.get("id"),"label":d.get("label"),
                                 "priority":d.get("priority"),"controls":list(d.get("controls",[])),
                                 "guardrail":d.get("guardrail","")}
                                for d in appeal_model["dimensions"]],
            "signature_anatomy":{"region":"pectorals","intent":pec.get("designIntent",""),
                                 "structures":[{"id":s.get("id"),"name":s.get("name"),
                                               "role":s.get("visualRole","")}
                                              for s in pec.get("anatomicalStructure",[])],
                                 "integration":list(pec.get("integration",[])),
                                 "avoid":list(pec.get("avoid",[])),
                                 "review_views":list(pec.get("reviewViews",[]))},
            "reference_lenses":lenses,"brushes":brushes,
            "calibration_order":["neutral silhouette and joint landmarks","rib cage and pelvis",
             "chest and shoulder transition","back depth and lat sweep",
             "arm continuity","thigh, knee and calf continuity","pose deformation and movement"]}


def apply_normalized_brush_stack(
    vertices: Iterable[V3],
    brushes: Iterable[Mapping[str, Any]],
    bounds_min: V3,
    bounds_max: V3,
) -> list[V3]:
    """Deform world-space vertices using brushes authored in normalized body space.

    Each axis is normalized independently from the supplied mesh bounds. Brush
    displacement is converted back to world units per axis, so the operation
    remains proportionate when a character is rescaled or has a different
    aspect ratio. Zero-strength design brushes are intentionally inert.
    """
    lo, hi = _vec(bounds_min), _vec(bounds_max)
    extent = tuple(hi[i] - lo[i] for i in range(3))
    if any(size <= 0 for size in extent):
        raise ValueError("mesh bounds must have positive extent on every axis")
    stack = list(brushes)
    result = []
    for vertex in vertices:
        world = _vec(vertex)
        normalized = tuple((world[i] - lo[i]) / extent[i] for i in range(3))
        delta = [0.0, 0.0, 0.0]
        for brush in stack:
            displacement = gaussian_brush(
                normalized, brush["center"], brush["radius"],
                brush["direction"], brush["strength"]
            )
            for axis in range(3):
                delta[axis] += displacement[axis] * extent[axis]
        result.append(tuple(world[i] + delta[i] for i in range(3)))
    return result
