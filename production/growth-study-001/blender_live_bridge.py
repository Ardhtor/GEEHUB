"""Loopback-only live bridge between the V4 Blender scene and the browser viewer."""
import bpy, json, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
HOST, PORT = "127.0.0.1", 8765
_lock = threading.Lock()
_pending = []
_state = {"revision": 0, "meshes": [], "controls": {}}
_state_bytes = b""
_server = None

def _rig():
    return bpy.data.objects.get("GROWTH_RIG — master control")

def _snapshot():
    depsgraph = bpy.context.evaluated_depsgraph_get()
    parts = []
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH" or obj.hide_get() or obj.hide_render:
            continue
        if not (obj.name.startswith("BODY_") or obj.name.startswith("CLOTH_")):
            continue
        ev = obj.evaluated_get(depsgraph)
        mesh = ev.to_mesh()
        try:
            mesh.calc_loop_triangles()
            mat = ev.matrix_world
            pos, nor, ind = [], [], []
            for v in mesh.vertices:
                p = mat @ v.co
                n = (mat.to_3x3() @ v.normal).normalized()
                pos.extend((round(p.x,5), round(p.z,5), round(-p.y,5)))
                nor.extend((round(n.x,5), round(n.z,5), round(-n.y,5)))
            for tri in mesh.loop_triangles:
                ind.extend(tri.vertices)
            c = (0.55,0.58,0.57)
            if obj.material_slots and obj.material_slots[0].material:
                d = obj.material_slots[0].material.diffuse_color
                c = (float(d[0]),float(d[1]),float(d[2]))
            parts.append({"name":obj.name,"positions":pos,"normals":nor,"indices":ind,"color":c})
        finally:
            ev.to_mesh_clear()
    return parts

def _tick():
    global _state, _state_bytes
    try:
        with _lock:
            commands = list(_pending)
            _pending.clear()
        rig = _rig()
        if rig:
            for cmd in commands:
                if "growth" in cmd: rig["growth"] = max(0.0,min(1.0,float(cmd["growth"])))
                if "club_energy" in cmd: rig["club_energy"] = max(0.0,min(2.0,float(cmd["club_energy"])))
            bpy.context.view_layer.update()
            payload = {"meshes":_snapshot(),"controls":{"growth":float(rig.get("growth",0)),"club_energy":float(rig.get("club_energy",1))},"updated_at":time.time()}
            encoded = json.dumps(payload,separators=(",",":")).encode()
            with _lock:
                if encoded != _state_bytes:
                    _state_bytes = encoded
                    _state = {"revision":_state["revision"]+1,**payload}
    except Exception as exc:
        print("[GEEHUB bridge] refresh error:",repr(exc))
    return 0.8

class Handler(BaseHTTPRequestHandler):
    def send_json(self,status,obj):
        body=json.dumps(obj,separators=(",",":")).encode()
        self.send_response(status); self.send_header("Content-Type","application/json")
        origin = self.headers.get("Origin", "")
        if origin in ("http://127.0.0.1:8000", "http://localhost:8000"):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers","Content-Type")
        self.send_header("Cache-Control","no-store"); self.send_header("Content-Length",str(len(body)))
        self.end_headers(); self.wfile.write(body)
    def do_OPTIONS(self):
        origin = self.headers.get("Origin", "")
        self.send_response(204)
        if origin in ("http://127.0.0.1:8000", "http://localhost:8000"):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers","Content-Type"); self.end_headers()
    def do_GET(self):
        if self.path.startswith("/api/health"):
            self.send_json(200,{"ok":True}); return
        if not self.path.startswith("/api/mesh"):
            self.send_json(404,{"error":"not found"}); return
        from urllib.parse import urlparse,parse_qs
        since=parse_qs(urlparse(self.path).query).get("since",[None])[0]
        with _lock: data=dict(_state)
        if since is not None and str(data["revision"])==str(since):
            self.send_response(204)
            origin = self.headers.get("Origin", "")
            if origin in ("http://127.0.0.1:8000", "http://localhost:8000"):
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Vary", "Origin")
            self.send_header("Cache-Control","no-store"); self.end_headers(); return
        self.send_json(200,data)
    def do_POST(self):
        if self.path!="/api/control": self.send_json(404,{"error":"not found"}); return
        origin = self.headers.get("Origin", "")
        if origin not in ("http://127.0.0.1:8000", "http://localhost:8000"):
            self.send_json(403, {"error":"viewer origin not allowed; serve viewer on localhost:8000"})
            return
        try:
            n=int(self.headers.get("Content-Length","0"))
            if n>4096: raise ValueError("request too large")
            raw=json.loads(self.rfile.read(n) or b"{}")
            cmd={}
            if "growth" in raw: cmd["growth"]=max(0,min(1,float(raw["growth"])))
            if "club_energy" in raw: cmd["club_energy"]=max(0,min(2,float(raw["club_energy"])))
            if not cmd: raise ValueError("growth or club_energy required")
            with _lock: _pending.append(cmd)
            self.send_json(202,{"accepted":True})
        except Exception as e: self.send_json(400,{"error":str(e)})
    def log_message(self,fmt,*args): print("[GEEHUB bridge]",fmt%args)

def start():
    global _server
    if _server: print("Bridge already running at http://127.0.0.1:8765"); return
    if not _rig(): raise RuntimeError("V4 rig not found; build the V4 scene first.")
    _server=ThreadingHTTPServer((HOST,PORT),Handler)
    threading.Thread(target=_server.serve_forever,daemon=True,name="GEEHUB-live-bridge").start()
    if not bpy.app.timers.is_registered(_tick): bpy.app.timers.register(_tick,first_interval=0.1,persistent=True)
    print("GEEHUB live bridge: http://127.0.0.1:8765")
def stop():
    global _server
    if _server:
        _server.shutdown(); _server.server_close(); _server=None
        print("GEEHUB live bridge stopped.")
start()
