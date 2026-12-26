# Anatomy Research Brief — Growth Study 001

**Status:** evidence-led design brief; automated discovery is separate from visual validation.

## Findings and design implications

### Skeletal frame and muscle volume
A whole-body MRI study segmented 70 muscles and 13 bones in 102 healthy adults. Total bone volume was the strongest tested correlate of total muscle volume (R² = 0.85); at individual-muscle level, associated bone volume explained more variance than anthropometric predictors. This is a general healthy-adult cohort, not an elite bodybuilder atlas. Design implication: establish a coherent skeleton and frame first, then fit regional muscle volumes to it.

Riem et al., *Journal of Applied Physiology* (2026 issue; online 2025-12-05). https://pubmed.ncbi.nlm.nih.gov/41348452/ DOI: 10.1152/japplphysiol.00772.2025

### Regional variation
A 2024 methods commentary notes that hypertrophy can be nonuniform within and between muscles, and that single-site measurements do not adequately represent adaptation. Design implication: inspect multiple regions along each muscle and use front, side, rear, and three-quarter views rather than one hero projection.

Nunes et al., *Journal of Strength and Conditioning Research* 38(4), 787–790 (2024). https://pubmed.ncbi.nlm.nih.gov/38513182/ DOI: 10.1519/JSC.0000000000004722

### Three-dimensional muscle architecture
A 3-D in-vivo study reconstructed medial gastrocnemius fascicles in 15 adults. Fascicle length and pennation varied by region and individual; regional variability was associated with muscle volume normalized to body mass. It does not define a universal calf template. It does argue against uniformly inflating one ellipsoid: use tapered, region-aware muscle forms and preserve tendon/aponeurosis transitions.

*Three-dimensional architecture of human medial gastrocnemius fascicles in vivo* (2022). https://pubmed.ncbi.nlm.nih.gov/36004517/

### Physique-athlete variation
A small case series measured muscle thickness at nine sites in eight physique athletes (two men and six women across divisions). Values varied substantially. It is evidence of variation, not a reliable universal male Open-bodybuilding template.

Moreno et al., *American Journal of Human Biology* (2024). https://pubmed.ncbi.nlm.nih.gov/37563889/ DOI: 10.1002/ajhb.23978

### Training and regional growth
A 2025 systematic review/meta-analysis included 12 studies and found trivial average differences between longer- and shorter-muscle-length training conditions at proximal, middle, and distal sites; uncertainty and limitations warrant caution. Do not encode a simplistic universal rule that growth accumulates at only one end of a muscle.

Varović et al., *International Journal of Sports Medicine* 46(14), 1027–1036 (2025). https://pubmed.ncbi.nlm.nih.gov/40570881/ DOI: 10.1055/a-2615-4935

## Consequences for the current Blender model

The V4 generator is a blockout: body volumes are fused from UV spheres, and the growth drivers scale selected bones. That changes segment lengths and risks distorting the skeleton; it is not an anatomically grounded regional hypertrophy system.

The next geometry revision should:
1. Establish stable skeletal landmarks and explicit frame parameters before muscle volumes.
2. Replace generic sphere volumes with named muscle groups: pectoralis regions, deltoid heads, biceps/triceps, forearm masses, latissimus, trapezius, spinal erectors, abdominals, obliques, gluteal groups, quadriceps, hamstrings, gastrocnemius, and soleus.
3. Give muscle forms proximal belly, central belly, distal taper, and attachment zones where appropriate.
4. Drive growth through regional volume parameters or corrective shapes while preserving bone lengths and joint landmarks by default.
5. Measure silhouettes from locked orthographic cameras; label image-space ratios as such, not as real-world measurements.
6. Keep observations, uncertain interpretations, and deliberate artistic exaggerations in separate fields.
7. Reject growth that appears larger by shortening the torso, shrinking legs, stretching bones, changing camera scale, or losing joint continuity.

## Limits and future research
The source set is not a systematic review. The MRI cohort is not an elite bodybuilding cohort; the physique case series is small and mixed by sex/division. Photographs are not calibrated anthropometry. Future searches should prioritize larger male physique-athlete cohorts, MRI/CT muscle segmentation, regional muscle-shape atlases, and validated musculoskeletal geometry datasets.

The automated script queries Europe PMC across five topics, deduplicates by DOI/PMID, and writes a JSON and Markdown evidence bundle. New records are research leads; they must be assessed before changing geometry.
