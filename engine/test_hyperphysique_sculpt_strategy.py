"""Tests for evidence-aware sculpt brush fields."""
import sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from hyperphysique_sculpt_strategy import gaussian_brush,apply_brush_stack,apply_normalized_brush_stack,build_sculpt_strategy,ANATOMICAL_BRUSHES
from physique_reference_library import load_masculine_appeal_model,load_physique_reference_library

class SculptStrategyTests(unittest.TestCase):
    def test_local_directional_brush(self):
        near=gaussian_brush((0,0,0),(0,0,0),(1,1,1),(0,-1,0),.2)
        far=gaussian_brush((8,8,8),(0,0,0),(1,1,1),(0,-1,0),.2)
        self.assertAlmostEqual(near[1],-.2); self.assertAlmostEqual(far[1],0)
    def test_stack_keeps_vertex_order(self):
        v=[(0,0,0),(8,0,0)]
        b=[{"center":(0,0,0),"radius":(1,1,1),"direction":(0,-1,0),"strength":.1}]
        out=apply_brush_stack(v,b)
        self.assertEqual(len(out),2); self.assertLess(out[0][1],0)
        for actual, expected in zip(out[1], v[1]): self.assertAlmostEqual(actual, expected, places=12)
    def test_sources_are_not_mistaken_for_measurements(self):
        p=build_sculpt_strategy(load_masculine_appeal_model(),load_physique_reference_library(),["pete-hartin","derek-lunsford"])
        self.assertTrue(p["source_observations_are_not_measurements"])
        self.assertEqual(len(p["brushes"]),len(ANATOMICAL_BRUSHES)+sum(1 for spec in ANATOMICAL_BRUSHES.values() if spec.get("bilateral")) )
        self.assertEqual({r["geometry_weight"] for r in p["reference_lenses"]},{0.0})
        self.assertTrue(all(b["strength"] > 0 for b in p["brushes"]))
        self.assertEqual(p["sculpt_basis"],"existing comparative preference data; unreviewed reference assets have zero geometry influence")
        strengths={b["id"]:b["strength"] for b in p["brushes"]}
        self.assertGreater(strengths["pec_sternocostal"],strengths["lat_sweep_R"])
        self.assertGreater(strengths["pec_costal"],strengths["deltoid_cap_R"])
        self.assertTrue(all(0 <= v <= 1 for b in p["brushes"] for v in b["center"]))
        by_id={b["id"]:b for b in p["brushes"]}
        for region in ("pec_lateral_insertion","pec_width","shoulder_span","lat_sweep","deltoid_cap","quadriceps_sweep"):
            left,right=by_id[region+"_L"],by_id[region+"_R"]
            self.assertAlmostEqual(left["center"][0]+right["center"][0],1.0)
            self.assertAlmostEqual(left["direction"][0],-right["direction"][0])
            self.assertEqual(left["center"][1:],right["center"][1:])
            self.assertEqual(left["direction"][1:],right["direction"][1:])
        self.assertAlmostEqual(by_id["pec_width_R"]["strength"],.042)
        self.assertGreater(by_id["pec_width_R"]["direction"][0],0)
        self.assertAlmostEqual(by_id["shoulder_span_R"]["strength"],.035)
        self.assertGreater(by_id["shoulder_span_R"]["direction"][0],0)
        self.assertAlmostEqual(by_id["abdomen_length"]["strength"],.028)
        self.assertEqual(by_id["abdomen_length"]["deformation"],"axial_stretch_z")
        self.assertGreater(by_id["abdomen_length"]["direction"][2],0)
        self.assertAlmostEqual(by_id["pec_width_R"]["strength"],.042)
        self.assertGreater(by_id["pec_width_R"]["direction"][0],0)
        self.assertAlmostEqual(by_id["shoulder_span_R"]["strength"],.035)
        self.assertGreater(by_id["shoulder_span_R"]["direction"][0],0)
        self.assertAlmostEqual(by_id["abdomen_length"]["strength"],.028)
        self.assertLess(by_id["abdomen_length"]["direction"][2],0)
        self.assertGreater(by_id["lat_sweep_R"]["direction"][0],0)
        self.assertGreater(by_id["lat_sweep_R"]["direction"][1],0)
        derek=next(r for r in p["reference_lenses"] if r["reference_id"]=="derek-lunsford")
        self.assertTrue(derek["assets"])
        self.assertTrue(all(a["url"] and a["review_status"]!="reviewed" for a in derek["assets"]))
        self.assertEqual(p["signature_anatomy"]["region"],"pectorals")
        anatomy=p["anatomical_basis"]
        self.assertIn("fan-shaped",anatomy["pectoralis_major"])
        self.assertIn("fused surface",anatomy["sculpt_interpretation"])
        self.assertTrue(all(url.startswith("https://") for url in anatomy["sources"]))
        self.assertIn("movement", {d["id"] for d in p["design_dimensions"]})

    def test_chest_brushes_align_with_generator_anatomy(self):
        # build_subject places the chest at z=1.49; the unified skin mesh
        # spans approximately -0.02..2.02 after excluding the identity head.
        chest_z=(1.49-(-.02))/(2.02-(-.02))
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["pec_sternocostal"]["center"][2],chest_z,delta=.03)
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["pec_lateral_insertion"]["center"][2],chest_z,delta=.03)
        shoulder_x=(.43-(-.755))/(.755-(-.755))
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["deltoid_cap"]["center"][0],shoulder_x,delta=.03)
        # The lateral pec field belongs at the outer pec / anterior-deltoid
        # junction, not halfway across the pectoral belly.
        insertion_x=(.43-(-.755))/(.755-(-.755))
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["pec_lateral_insertion"]["center"][0],insertion_x,delta=.04)
        thigh_x=(.18-(-.755))/(.755-(-.755))
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["quadriceps_sweep"]["center"][0],thigh_x,delta=.03)
        shoulder_z=(1.47-(-.02))/(2.02-(-.02))
        self.assertAlmostEqual(ANATOMICAL_BRUSHES["deltoid_cap"]["center"][2],shoulder_z,delta=.03)
        abdomen_z=(1.12-(-.02))/(2.02-(-.02))
        self.assertGreater(chest_z-abdomen_z,.15)

    def test_normalized_adapter_scales_with_mesh_bounds(self):
        brush = [{"center":(.5,.5,.5),"radius":(.5,.5,.5),
                  "direction":(1,0,0),"strength":.1}]
        small = apply_normalized_brush_stack(
            [(0,0,0)], brush, (0,0,0), (1,1,1))
        large = apply_normalized_brush_stack(
            [(0,0,0)], brush, (0,0,0), (2,3,4))
        self.assertAlmostEqual(small[0][0], .1 * __import__("math").exp(-1.5))
        self.assertAlmostEqual(large[0][0], .2 * __import__("math").exp(-1.5))
        self.assertEqual(large[0][1:], (0.0,0.0))

    def test_preference_calibrated_brushes_are_bilateral_and_conservative(self):
        strategy=build_sculpt_strategy(
            load_masculine_appeal_model(),load_physique_reference_library(),
            ["derek-lunsford"])
        brushes=strategy["brushes"]
        self.assertTrue(all(0 < b["strength"] <= .05 for b in brushes))
        left,right=apply_brush_stack(
            [(.34,.22,.74),(.66,.22,.74)],brushes)
        left_delta=tuple(left[i]-(.34,.22,.74)[i] for i in range(3))
        right_delta=tuple(right[i]-(.66,.22,.74)[i] for i in range(3))
        self.assertAlmostEqual(left_delta[0],-right_delta[0],places=10)
        self.assertAlmostEqual(left_delta[1],right_delta[1],places=10)
        self.assertAlmostEqual(left_delta[2],right_delta[2],places=10)
        self.assertLess(left_delta[1],0)

    def test_abdomen_length_brush_stretches_both_sides_of_midline(self):
        brush = {"center":(.5,.5,.5),"radius":(.5,.5,.5),
                 "direction":(0,0,1),"strength":.1,
                 "deformation":"axial_stretch_z"}
        lower = apply_normalized_brush_stack(
            [(.5,.5,.4)], [brush], (0,0,0), (1,1,1))[0]
        upper = apply_normalized_brush_stack(
            [(.5,.5,.6)], [brush], (0,0,0), (1,1,1))[0]
        self.assertLess(lower[2],.4)
        self.assertGreater(upper[2],.6)

    def test_normalized_adapter_rejects_flat_bounds(self):
        with self.assertRaises(ValueError):
            apply_normalized_brush_stack(
                [(0,0,0)], [], (0,0,0), (1,0,1))

    def test_unknown_reference_rejected(self):
        with self.assertRaises(KeyError):
            build_sculpt_strategy(load_masculine_appeal_model(),load_physique_reference_library(),["unknown"])
    def test_nonpositive_radius_rejected(self):
        with self.assertRaises(ValueError): gaussian_brush((0,0,0),(0,0,0),(1,0,1),(1,0,0),1)

if __name__=="__main__": unittest.main()
