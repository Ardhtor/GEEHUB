# Pectoral Circuit

A competitive male chest-development discipline for the GEEHUB growth system. It treats pectoral development as a skill that can be practised, expressed in a changing physique, and tested in judged competition.

## The event

The circuit scores eight qualities on a 100-point weighted total:

| Quality | Weight |
|---|---:|
| Mass | 18 |
| Shape | 18 |
| Projection | 14 |
| Upper fullness | 12 |
| Lower sweep | 10 |
| Symmetry | 10 |
| Conditioning | 10 |
| Presentation | 8 |

No single quality decides the event. Alongside division rankings, each quality has its own specialist title. A competitor can therefore win the shape title without winning the overall circuit. Divisions are explicit strings on the athlete record; judging never silently compares athletes across divisions for division placement.

## Skill and expression

Each athlete carries eight separate skill proficiencies from 0 to 100. Practice ratings are normalized to numeric values and validated at construction. A practice session names one focus and rates stimulus, execution, and recovery from 0 to 10. The deterministic game mechanic advances that skill with diminishing returns near mastery and produces a small bounded expression in the matching visible profile quality. Practice does not automatically improve unrelated qualities.

These are simulation ratings and game-balance values. They are not anatomical measurements, biological predictions, medical advice, or a real-world training prescription. The system deliberately separates skill proficiency from the judged physique: learning to produce a quality and currently displaying that quality are related but not identical.

## Use

Run from the repository root:

```sh
python3 -m unittest discover -s engine -p 'test_pec_circuit.py'
```

A minimal use:

```python
from engine.pec_circuit import Athlete, Practice, practise, judge, inscribe_practice, inscribe_competition

marco = Athlete("marco", "Marco Vescari", "open")
practise(marco, Practice("shape", stimulus=8, execution=9, recovery=9))
event = judge([marco])
```

The module is deterministic and dependency-free. `inscribe_practice(...)` writes each practice through `engine/inscription.py` as a durable `TRAINING` event; `inscribe_competition(...)` writes the judged result as a `COMPETITION` event. Both require caller-supplied stable event IDs and occurrence timestamps. Practice state is rolled back in memory if inscription fails, so an unrecorded session cannot quietly advance the athlete. The shared Tractus event log, artifact ledger, and current-world projection remain the only durable history path.
