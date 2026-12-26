# Temporary live sculpture viewer

The V4 Blender scene is the source of truth. The local bridge streams evaluated body/clothing meshes to a Three.js viewer and sends viewer controls back to the existing rig.

## Start it

1. Generate and open the V4 scene in Blender 4.x.
2. In Blender's Scripting workspace, run `blender_live_bridge.py` from this directory. It starts the local bridge automatically.
3. On Windows, double-click `start_live_viewer.bat`; it starts the local static server and opens the viewer. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` here and open `http://127.0.0.1:8000/viewer/`.

The viewer needs internet access for the Three.js CDN. The bridge itself uses only Blender's Python API and the standard library.

## Two-way data flow

- Blender -> viewer: evaluated BODY_* and CLOTH_* mesh vertices, normals and triangle indices.
- Viewer -> Blender: stage buttons and growth slider update `GROWTH_RIG — master control.growth`; lighting updates `club_energy`.
- Camera orbit and zoom remain client-side while the mesh refreshes.

## Limits and safety

The bridge binds only to 127.0.0.1 and has no authentication. Do not expose port 8765 outside the local machine. It transfers evaluated mesh geometry, not the .blend file. This is a live preview of the current V4 voxel-fused blockout, not an anatomically validated sculpt. It currently exposes growth and club-lighting controls, not individual muscle sculpt brushes.

If the viewer reports the bridge offline, confirm the V4 scene is open and `blender_live_bridge.py` is running in Blender. To stop the service, call `stop()` in Blender's Python Console.
