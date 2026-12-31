"""Evidence-aware sculpt brushes: source data guides review; only reviewed data drives geometry."""
from __future__ import annotations
import math
from typing import Any, Iterable, Mapping, Sequence

V3 = tuple[float, float, float]

# Landmark-normalized body coordinates: x/y/z are 0..1 over the complete
# mesh bounds. The camera-facing chest is toward low y. Strengths are
# conservative fractional-bounds displacements, not inferred measurements.
# Distribution is driven by the existing preferred-form and appeal records:
# chest is the focal system; shoulders/back support it; legs remain complete.
ANATOMICAL_BRUSHES = {
    "pec_clavicular": {"region":"upper_chest","center":(.50,.20,.78),"radius":(.115,.105,.055),"direction":(0,-1,.10),"intent":"broad upper chest beneath clavicles","avoid":"detached shelf"},
    "pec_sternocostal": {"region":"mid_chest","center":(.50,.19,.74),"radius":(.145,.105,.075),"direction":(0,-1,0),"intent":"dominant integrated forward chest depth","avoid":"paired spherical balloons"},
    "pec_costal": {"region":"lower_chest","center":(.50,.20,.68),"radius":(.13,.09,.045),"direction":(0,-.8,-.12),"intent":"lower-pec fullness blending into rib cage","avoid":"detached lower lobes"},
    "pec_lateral_insertion": {"region":"outer_chest","center":(.75,.22,.74),"radius":(.075,.09,.075),"direction":(.45,-.65,0),"bilateral":True,"intent":"paired lateral sweep into anterior deltoids","avoid":"floating outer pec"},
    "pec_width": {"region":"outer_chest","center":(.75,.22,.74),"radius":(.10,.11,.085),"direction":(.8,-.18,0),"bilateral":True,"intent":"expand both pectoral outer borders laterally while retaining a broad fused chest","avoid":"isolated side lobes"},
    "shoulder_span": {"region":"deltoid_outer_contour","center":(.80,.46,.73),"radius":(.085,.12,.10),"direction":(.75,0,.02),"bilateral":True,"intent":"widen shoulder silhouette through the lateral deltoid into upper arm","avoid":"detached shoulder caps"},
    "abdomen_length": {"region":"abdominal_wall","center":(.50,.31,.49),"radius":(.13,.12,.20),"direction":(0,0,1),"deformation":"axial_stretch_z","intent":"lengthen the abdominal wall in both directions with a continuous rib-to-pelvis transition","avoid":"short stacked six-pack" },
    "lat_sweep": {"region":"upper_back","center":(.68,.78,.55),"radius":(.11,.11,.14),"direction":(.45,.45,0),"bilateral":True,"intent":"paired lateral and posterior lat sweep","avoid":"uniform torso inflation"},
    "deltoid_cap": {"region":"shoulder","center":(.79,.48,.73),"radius":(.075,.10,.085),"direction":(.5,0,.04),"bilateral":True,"intent":"paired shoulder contours continuous with chest and arms","avoid":"detached ball"},
    "quadriceps_sweep": {"region":"front_thigh","center":(.62,.27,.18),"radius":(.07,.08,.10),"direction":(.12,-.25,0),"bilateral":True,"intent":"paired continuous thigh mass and lateral sweep","avoid":"isolated muscle lumps"},
}

# Comparative emphasis is deliberately asymmetric: the selected chest direction
# leads; the Derek Lunsford leg benchmark informs completeness and sweep; the
# broader preferred-form profile keeps back and shoulders supportive. Indexed
# real-person references remain retrieval cues only until visually reviewed.
PREFERRED_SCULPT_STRENGTHS = {
    "pec_clavicular": .018,
    "pec_sternocostal": .034,
    "pec_costal": .024,
    "pec_lateral_insertion": .018,
    "pec_width": .042,
    "shoulder_span": .035,
    "abdomen_length": .028,
    "lat_sweep": .010,
    "deltoid_cap": .012,
    "quadriceps_sweep": .012,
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
    # These are user-authored comparative design weights, not measurements
    # extracted from unreviewed public-reference media.
    brushes=[]
    for key,spec in ANATOMICAL_BRUSHES.items():
        strength=PREFERRED_SCULPT_STRENGTHS[key]
        provenance=["characters/MASCULINE_APPEAL_MODEL.json",
                    "docs/PREFERRED_FORM_REGISTRY.md","docs/GROWTH.md"]
        if spec.get("bilateral"):
            right={**spec,"id":key+"_R","center":spec["center"],
                   "direction":spec["direction"]}
            left={**spec,"id":key+"_L",
                  "center":(1-spec["center"][0],*spec["center"][1:]),
                  "direction":(-spec["direction"][0],*spec["direction"][1:])}
            pair=[left,right]
        else:
            pair=[{**spec,"id":key}]
        for brush in pair:
            brush.update({"strength":strength,
                          "status":"preference-calibrated-provisional",
                          "provenance":provenance})
            brush.pop("bilateral",None)
            brushes.append(brush)
    physique=next((d for d in appeal_model["dimensions"] if d.get("id")=="physique"),{})
    pec=physique.get("pectorals",{})
    return {"schema":"geehub.hyperphysique-sculpt-strategy/1",
            "method":"landmark-normalized-anisotropic-gaussian-brush-stack",
            "source_observations_are_not_measurements":True,
            "sculpt_basis":"existing comparative preference data; unreviewed reference assets have zero geometry influence",
            "brush_coordinate_space":"normalized complete-mesh bounds; camera-facing chest is low-y",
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
            "anatomical_basis":{
                "pectoralis_major":"fan-shaped muscle with clavicular and sternocostal heads and a variable abdominal part; fibers converge laterally into a common humeral tendon",
                "sculpt_interpretation":"regional brushes shape one fused surface; they do not represent separate muscle objects or simulate fiber/tendon mechanics",
                "sources":[
                    "https://www.ncbi.nlm.nih.gov/books/NBK525991/",
                    "https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-upper-limb/pectoralis-major-muscle/18194"
                ]},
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
            if brush.get("deformation") == "axial_stretch_z":
                displacement = (
                    displacement[0],
                    displacement[1],
                    displacement[2] * (normalized[2] - brush["center"][2]),
                )
            for axis in range(3):
                delta[axis] += displacement[axis] * extent[axis]
        result.append(tuple(world[i] + delta[i] for i in range(3)))
    return result
