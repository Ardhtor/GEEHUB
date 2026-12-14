"""Deterministic competitive pectoral-development circuit for GEEHUB.

All values are fictional simulation ratings (0–10 or 0–100), not anatomical
measurements, medical advice, or a real-world training prescription.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Iterable

CRITERIA = {
    "mass": 0.18,
    "shape": 0.18,
    "projection": 0.14,
    "upper_fullness": 0.12,
    "lower_sweep": 0.10,
    "symmetry": 0.10,
    "conditioning": 0.10,
    "presentation": 0.08,
}
SKILLS = tuple(CRITERIA)


def _rating(value: float, label: str) -> float:
    value = float(value)
    if not 0 <= value <= 10:
        raise ValueError(f"{label} must be between 0 and 10")
    return value


@dataclass
class ChestProfile:
    """Competition-facing chest qualities, each rated from 0 to 10."""

    mass: float = 1.0
    shape: float = 1.0
    projection: float = 1.0
    upper_fullness: float = 1.0
    lower_sweep: float = 1.0
    symmetry: float = 5.0
    conditioning: float = 5.0
    presentation: float = 1.0

    def __post_init__(self) -> None:
        for key in CRITERIA:
            setattr(self, key, _rating(getattr(self, key), key))

    def as_dict(self) -> dict[str, float]:
        return {key: round(getattr(self, key), 3) for key in CRITERIA}


@dataclass
class Athlete:
    athlete_id: str
    name: str
    division: str = "open"
    profile: ChestProfile = field(default_factory=ChestProfile)
    skill: dict[str, float] = field(default_factory=lambda: {key: 0.0 for key in SKILLS})
    sessions: int = 0

    def __post_init__(self) -> None:
        if not self.athlete_id.strip() or not self.name.strip():
            raise ValueError("athlete_id and name are required")
        unknown = set(self.skill) - set(SKILLS)
        if unknown:
            raise ValueError(f"unknown skills: {', '.join(sorted(unknown))}")
        self.skill = {key: max(0.0, min(100.0, float(self.skill.get(key, 0.0)))) for key in SKILLS}


@dataclass(frozen=True)
class Practice:
    focus: str
    stimulus: float
    execution: float
    recovery: float

    def __post_init__(self) -> None:
        if self.focus not in SKILLS:
            raise ValueError(f"focus must be one of {', '.join(SKILLS)}")
        for key in ("stimulus", "execution", "recovery"):
            _rating(getattr(self, key), key)


def practise(athlete: Athlete, session: Practice) -> dict[str, float]:
    """Advance a focused skill and its associated visible quality.

    Gain is deliberately bounded and diminishing near mastery. The formula is
    a game mechanic, not a biological model.
    """
    skill = athlete.skill[session.focus]
    quality = (session.stimulus * session.execution * session.recovery) / 1000.0
    gain = (0.25 + quality * 0.75) * (1.0 - skill / 100.0)
    athlete.skill[session.focus] = min(100.0, skill + gain)
    profile_value = getattr(athlete.profile, session.focus)
    expression = min(0.08, gain * 0.025)
    setattr(athlete.profile, session.focus, min(10.0, profile_value + expression))
    athlete.sessions += 1
    return {
        "skill_before": round(skill, 3),
        "skill_after": round(athlete.skill[session.focus], 3),
        "gain": round(athlete.skill[session.focus] - skill, 3),
        "quality_expression": round(expression, 3),
    }


def score_athlete(athlete: Athlete) -> dict[str, object]:
    """Return weighted total and criterion breakdown for one competitor."""
    breakdown = {
        key: round(getattr(athlete.profile, key) * weight * 10, 3)
        for key, weight in CRITERIA.items()
    }
    total = round(sum(breakdown.values()), 3)
    return {
        "athlete_id": athlete.athlete_id,
        "name": athlete.name,
        "division": athlete.division,
        "total": total,
        "breakdown": breakdown,
        "skill": {key: round(athlete.skill[key], 2) for key in SKILLS},
    }


def judge(circuit: Iterable[Athlete]) -> dict[str, object]:
    """Rank each division and award criterion titles independently."""
    athletes = list(circuit)
    if not athletes:
        raise ValueError("a circuit needs at least one athlete")
    if len({a.athlete_id for a in athletes}) != len(athletes):
        raise ValueError("athlete IDs must be unique within a circuit")

    divisions: dict[str, list[dict[str, object]]] = {}
    for athlete in athletes:
        result = score_athlete(athlete)
        divisions.setdefault(athlete.division, []).append(result)

    rankings = {}
    for division, entries in divisions.items():
        rankings[division] = sorted(entries, key=lambda row: (-row["total"], row["athlete_id"]))

    titles = {}
    for criterion in CRITERIA:
        winner = sorted(
            athletes,
            key=lambda a: (-getattr(a.profile, criterion), -score_athlete(a)["total"], a.athlete_id),
        )[0]
        titles[criterion] = {
            "athlete_id": winner.athlete_id,
            "name": winner.name,
            "rating": round(getattr(winner.profile, criterion), 3),
        }

    overall = sorted(
        athletes,
        key=lambda a: (-score_athlete(a)["total"], a.athlete_id),
    )[0]
    return {
        "event": "GEEHUB Pectoral Circuit",
        "scoring": {key: int(weight * 100) for key, weight in CRITERIA.items()},
        "rankings": rankings,
        "criterion_titles": titles,
        "overall_champion": {
            "athlete_id": overall.athlete_id,
            "name": overall.name,
            "total": score_athlete(overall)["total"],
        },
    }
