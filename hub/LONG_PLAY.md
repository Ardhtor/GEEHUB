# GEEHUB LONG PLAY

The browser PLAY loop and the scheduled GitHub runner are the same world process at different scales.

The scheduled runner fires every 15 minutes and:

`inherit state → rotate agent → advance spatial recording → queue image → queue 3D/video/sound → append exchange → commit`

It never resets the map or previous recordings.

The runner does not pretend that a renderer completed a job. A renderer job remains `QUEUED` until an actual renderer returns media.

Manual starts are available through GitHub Actions workflow dispatch.

This is the persistent world clock.

## Narrative realization — selected cycles 343–350

The cycle 343 world record has a separate authored scene at [The Water Keeps Its Own Pace](chronicles/scheduled-recording-00343-scene.md). It follows Andrew and the ensemble at Bluewater Quay, where an ordinary repair, tea, and a paper boat become the lived consequence of the crossing. The cycle 344 world record has a separate authored scene at [The Lanterns Had Come On](chronicles/scheduled-recording-00344-scene.md). The scene follows Joseph and the ensemble from Bluewater Quay into Lantern Market, carrying forward the route, place descriptions, progressive scale baseline, and recorded character reactions. The cycle 350 world record has a separate authored scene at [The Wrong Crate](chronicles/scheduled-recording-00350-scene.md), following Chase and the group as they help a record seller sort a misdelivered shipment. The live Hub prefers this scene when it exists for the latest recording and otherwise falls back to the generated field chronicle. The distinction is deliberate: a persisted simulation record is evidence of a world update; a narrative scene is an authored interpretation of that update. Neither implies that queued media has been rendered.

## Crossing records and directional relations

Every cycle writes a field chronicle from the actual graph edge, place descriptions, inherited scale, and the five member responses. The chronicle is linked from both the cycle's history entry and the active encounter; a later authored scene may be linked separately without replacing the generated record. The Hub displays the authored scene when one exists, otherwise the field chronicle, and falls back to the recording packet if a chronicle is missing.

World-graph relations may be traversed in either direction. When the prose differs by direction, the edge carries an explicit `reverseText`; the runner selects the text that matches the actual origin and destination. It does not reuse forward-facing prose for a return journey.
