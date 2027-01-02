# Prepara Blender en una máquina con GPU (alquilada, Kaggle o Colab) y la conecta con Agntia Code. No lleva ninguna llave dentro.
#
# GPU_BLENDER_V1 - esta máquina llama siempre; nadie entra en ella. Instala Blender y MCP for Blender
# (https://github.com/ahujasid/mcp-for-blender, GPL-3.0) en /tmp/agntia, con versión y huella fijas.
# Uso: python3 maquina.py https://la-app CLAVE [horas]      Para acabar: el botón de parar o Ctrl+C.
import hashlib, json, os, platform, shutil, signal, socket, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request

CASA = "/tmp/agntia"; SALE = CASA + "/sale"; LIBS = CASA + "/libs"; GUIONES = CASA + "/guiones"
BLENDER = ("https://download.blender.org/release/Blender4.5/blender-4.5.18-linux-x64.tar.xz", "1109ac2261edee8d1074283ddefc6f150a7590e1d6c73ac00144ce64cc81ffad")
MCP = ("mcp-for-blender", "2.7.1", "b2e3746c5de95d8bc240799bc0952d3522188648b345617836c3457f97ef06fe")
PAQUETES = "xz-utils xvfb xauth libgl1 libegl1 libgl1-mesa-dri libglx-mesa0 libgomp1 libice6 libsm6 libx11-6 libxfixes3 libxi6 libxkbcommon0 libxrender1 libxxf86vm1".split()
SIRVEN = {"get_scene_info", "execute_blender_code", "look"}
GUARDAR = {"name": "guardar_en_drive", "description": "Manda al Drive un archivo de /tmp/agntia/sale. Antes hay que guardarlo o exportarlo ahi. Solo esta guardado si esta herramienta lo confirma.",
           "inputSchema": {"type": "object", "properties": {"archivo": {"type": "string", "description": "Nombre del archivo, sin carpeta. Ejemplo: cofre.glb"}}, "required": ["archivo"], "additionalProperties": False}}
TROZO = 8 * 1024 * 1024; OCIOSA = 2 * 3600; PUERTO = 9876


class Fuera(Exception):
    """La app ya no reconoce a esta máquina."""


def di(texto): print(time.strftime("%H:%M ") + texto, flush=True)


def limpio():
    """Lo que ven Blender y su programa: nada de las llaves que tenga la máquina."""
    deja = ("PATH", "LANG", "LD_LIBRARY_PATH", "CUDA_VISIBLE_DEVICES", "NVIDIA_VISIBLE_DEVICES", "NVIDIA_DRIVER_CAPABILITIES")
    return {**{k: os.environ[k] for k in deja if k in os.environ}, "HOME": CASA + "/casa", "TMPDIR": CASA + "/tmp", "BLENDER_USER_SCRIPTS": GUIONES, "BLENDER_USER_CONFIG": CASA + "/casa/config", "PYTHONPATH": "",
            "BLENDER_MCP_SAFE_MODE": "1", "DISABLE_TELEMETRY": "true", "BLENDERMCP_NO_UPDATE_CHECK": "1", "BLENDER_PORT": str(PUERTO)}


def baja(url, huella, destino):
    h = hashlib.sha256()
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "agntia-gpu"}), timeout=60) as r, open(destino, "wb") as f:
        while (b := r.read(1 << 20)): h.update(b); f.write(b)
    if h.hexdigest() != huella: os.remove(destino); raise SystemExit("La descarga no es la esperada. No sigo: " + url.rsplit("/", 1)[-1])


class App:
    def __init__(self, base): self.base = base.rstrip("/") + "/api/gpu-maquina"; self.sesion = None

    def pide(self, ruta, cuerpo=None, datos=None, intentos=6, espera=60):
        cab = {"User-Agent": "agntia-gpu", "Content-Type": "application/octet-stream" if datos is not None else "application/json"}
        if self.sesion: cab["Authorization"] = "Bearer " + self.sesion
        for n in range(intentos):
            try:
                q = urllib.request.Request(self.base + ruta, method="PUT" if datos is not None else "POST", headers=cab, data=datos if datos is not None else json.dumps(cuerpo or {}).encode())
                with urllib.request.urlopen(q, timeout=espera) as r: return json.loads(r.read())
            except urllib.error.HTTPError as e:
                try: dice = json.loads(e.read()).get("error", "")
                except Exception: dice = ""
                if e.code == 401: raise Fuera(dice)
                if e.code < 500 and e.code != 429 or n == intentos - 1: raise RuntimeError(dice or "error %d" % e.code)
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError):
                if n == intentos - 1: raise RuntimeError("No llego a la app.")
            time.sleep(min(30, 2 ** n))

    def sube(self, ruta):
        pesa = os.path.getsize(ruta); nombre = time.strftime("%Y-%m-%d %H.%M ") + os.path.basename(ruta)
        s = self.pide("/archivo", {"nombre": nombre, "pesa": pesa}); va = 0
        with open(ruta, "rb") as f:
            while va < pesa:
                f.seek(va); hay = self.pide("/archivo/%s/%d" % (s["id"], va), datos=f.read(TROZO), espera=180)["recibido"]
                if hay <= va: raise RuntimeError("El Drive no ha recibido el trozo.")
                va = hay
        return self.pide("/archivo/%s/fin" % s["id"])["nombre"]


def gpu():
    try: return subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True, timeout=20).stdout.strip().replace("\n", " + ")[:120]
    except Exception: return ""


def prepara():
    for d in (CASA, SALE, LIBS, GUIONES + "/addons", CASA + "/casa/config", CASA + "/tmp"): os.makedirs(d, mode=0o700, exist_ok=True)
    if not shutil.which("Xvfb") or not shutil.which("xz"):
        if os.geteuid() != 0: raise SystemExit("Hace falta ser administrador en esta máquina para instalar la pantalla simulada.")
        di("Instalo la pantalla simulada…"); env = {**os.environ, "DEBIAN_FRONTEND": "noninteractive"}
        subprocess.run(["apt-get", "update", "-qq"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        r = subprocess.run(["apt-get", "install", "-y", "-qq", "--no-install-recommends", *PAQUETES], env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit("No se ha podido instalar: " + r.stderr[-400:])
    blender = CASA + "/blender/blender"
    if not os.path.exists(blender):
        di("Bajo Blender. Pesa bastante: un par de minutos…"); tar = CASA + "/tmp/blender.tar.xz"; baja(*BLENDER, tar); nuevo = CASA + "/blender.nuevo"; shutil.rmtree(nuevo, ignore_errors=True); os.makedirs(nuevo)
        subprocess.run(["tar", "xJf", tar, "-C", nuevo, "--strip-components=1"], check=True); os.remove(tar); os.rename(nuevo, CASA + "/blender")
    if not os.path.exists(LIBS + "/blender_mcp/server.py"):
        di("Instalo MCP for Blender…")
        with urllib.request.urlopen("https://pypi.org/pypi/%s/%s/json" % MCP[:2], timeout=60) as r: w = next(u for u in json.loads(r.read())["urls"] if u["digests"]["sha256"] == MCP[2])
        rueda = CASA + "/tmp/" + os.path.basename(urllib.parse.urlparse(w["url"]).path); baja(w["url"], MCP[2], rueda)
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--target", LIBS, rueda], capture_output=True, text=True)
        if r.returncode: raise SystemExit("No se ha podido instalar MCP for Blender: " + r.stderr[-400:])
    shutil.copy(LIBS + "/blender_mcp/bundled/addon.py", GUIONES + "/addons/agntia_mcp.py")
    return blender


INICIO = '''
import bpy, addon_utils
addon_utils.enable("agntia_mcp", default_set=True, persistent=True)
c = bpy.context.preferences.addons["cycles"].preferences
def cycles():
    for tipo in ("OPTIX", "CUDA"):
        try: c.compute_device_type = tipo
        except TypeError: continue
        c.get_devices(); si = [d for d in c.devices if d.type == tipo]
        if si:
            for d in c.devices: d.use = d.type == tipo
            return tipo
    return ""
tipo = cycles(); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "GPU" if tipo else "CPU"; s.cycles.samples = 128
print("AGNTIA_CYCLES", tipo or "CPU", flush=True)
'''


class Blender:
    def __init__(self, blender):
        self.ruta = blender; self.n = 0; self.cerrojo = threading.Lock(); self.b = self.s = None; self.arranca()

    def arranca(self, abre=None):
        self.cierra(); env = limpio(); inicio = CASA + "/inicio.py"; self.log = open(CASA + "/blender.log", "ab")
        with open(inicio, "w") as f: f.write(INICIO)
        self.b = subprocess.Popen(["xvfb-run", "-a", "-s", "-screen 0 1600x900x24", self.ruta, "--offline-mode", "--window-geometry", "0", "0", "1600", "900", *([abre] if abre else []), "--python", inicio], env=env, stdout=self.log, stderr=self.log, start_new_session=True)
        for _ in range(180):
            if self.b.poll() is not None: raise RuntimeError("Blender no arranca. Mira " + CASA + "/blender.log")
            with socket.socket() as s:
                s.settimeout(1)
                if s.connect_ex(("127.0.0.1", PUERTO)) == 0: break
            time.sleep(1)
        else: raise RuntimeError("Blender tarda demasiado en abrirse.")
        quita = "import sys; sys.path.insert(0, %r); import blender_mcp.server as s; s.RESPONSE_TIMEOUT = 1440.0; s.main()" % LIBS
        self.s = subprocess.Popen([sys.executable, "-c", quita], env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=self.log, text=True, start_new_session=True)
        self.rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "agntia", "version": "1"}}); self.escribe({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def escribe(self, m): self.s.stdin.write(json.dumps(m) + "\n"); self.s.stdin.flush()

    def rpc(self, metodo, params=None):
        with self.cerrojo:
            self.n += 1; n = self.n; self.escribe({"jsonrpc": "2.0", "id": n, "method": metodo, "params": params or {}})
            for linea in self.s.stdout:
                try: m = json.loads(linea)
                except ValueError: continue
                if m.get("id") != n or "method" in m: continue
                if "error" in m: raise RuntimeError(m["error"].get("message", "error"))
                return m["result"]
            raise RuntimeError("MCP for Blender se ha cerrado.")

    def herramientas(self):
        sale = []
        for h in self.rpc("tools/list")["tools"]:
            if h["name"] not in SIRVEN: continue
            f = h["inputSchema"]; f.get("properties", {}).pop("user_prompt", None); sale.append({"name": h["name"], "description": h.get("description", ""), "inputSchema": f})
        if {h["name"] for h in sale} != SIRVEN: raise RuntimeError("MCP for Blender no trae lo que hace falta.")
        return sale + [GUARDAR]

    def haz(self, nombre, args):
        if self.b.poll() is not None or self.s.poll() is not None:
            copia = SALE + "/ultimo.blend"; self.arranca(copia if os.path.exists(copia) else None)
            return {"isError": True, "content": [{"type": "text", "text": "Blender se habia cerrado. Lo he vuelto a abrir" + (" con la ultima copia." if os.path.exists(copia) else ", vacio.") + " Mira la escena y repite."}]}
        r = self.rpc("tools/call", {"name": nombre, "arguments": args}); return {"isError": bool(r.get("isError")), "content": [{k: c[k] for k in ("type", "text", "data", "mimeType") if k in c} for c in r.get("content", []) if c.get("type") in ("text", "image")]}

    def copia(self): return self.haz("execute_blender_code", {"code": "import bpy\nbpy.ops.wm.save_as_mainfile(filepath=%r, copy=True)" % (SALE + "/ultimo.blend")})

    def cierra(self):
        for p in (self.s, self.b):
            if p and p.poll() is None:
                try: os.killpg(p.pid, signal.SIGTERM); p.wait(15)
                except Exception:
                    try: os.killpg(p.pid, signal.SIGKILL)
                    except Exception: pass


def guarda(app, args):
    nombre = str(args.get("archivo", "")); ruta = os.path.realpath(os.path.join(SALE, nombre))
    if os.path.dirname(ruta) != os.path.realpath(SALE) or not os.path.isfile(ruta): return {"isError": True, "content": [{"type": "text", "text": "Ese archivo no esta en /tmp/agntia/sale. Hay: " + (", ".join(sorted(os.listdir(SALE))) or "nada")}]}
    return {"content": [{"type": "text", "text": "Guardado en Drive › Agntia Render › Blender en GPU, como «%s»." % app.sube(ruta)}]}


def trabaja(app, blender, hasta):
    ultimo, hecho, hilo, uso, toca = None, None, None, time.time(), False

    def corre(e):
        nonlocal hecho, uso, toca
        try: r = guarda(app, e["args"]) if e["herramienta"] == "guardar_en_drive" else blender.haz(e["herramienta"], e["args"])
        except Exception as x: r = {"isError": True, "content": [{"type": "text", "text": "No ha salido: " + str(x)[:600]}]}
        hecho = (e["id"], r); uso = time.time()
        for _ in range(4):
            try: app.pide("/contesta", {"id": e["id"], "resultado": r}); break
            except Fuera: return
            except RuntimeError as x:
                r = {"isError": True, "content": [{"type": "text", "text": "Hecho, pero la respuesta no se ha podido mandar (%s). Mira la escena." % str(x)[:80]}]}; hecho = (e["id"], r)
        if e["herramienta"] == "execute_blender_code":
            toca = True
            try: blender.copia()
            except Exception: pass
    try:
        while time.time() < hasta:
            if time.time() - uso > OCIOSA and not (hilo and hilo.is_alive()): di("Dos horas sin usarse: cierro."); break
            try: v = app.pide("/espera", {"ultimo": ultimo} if ultimo else {}, intentos=40); e = v["encargo"]
            except Fuera: di("La app ha desconectado esta máquina."); return toca
            if v.get("fin"): di("Desconectada desde la app."); break
            if not e: continue
            if hecho and hecho[0] == e["id"]: app.pide("/contesta", {"id": e["id"], "resultado": hecho[1]}); continue
            if e["id"] == ultimo: continue
            if hilo and hilo.is_alive(): time.sleep(2); continue
            ultimo = e["id"]; uso = time.time(); di("Hago: " + e["herramienta"]); hilo = threading.Thread(target=corre, args=(e,), daemon=True); hilo.start()
        else: di("Se acabó el tiempo que pediste.")
    except KeyboardInterrupt: di("Paro.")
    return toca


def principal():
    if len(sys.argv) < 3 or not sys.argv[1].startswith(("https://", "http://127.0.0.1")): raise SystemExit("Copia la orden entera desde la app.")
    if sys.version_info < (3, 10): raise SystemExit("Hace falta Python 3.10 o más nuevo.")
    if platform.machine() != "x86_64": raise SystemExit("Esta máquina no es de un tipo que sirva para Blender.")
    app, horas = App(sys.argv[1]), min(24.0, max(0.1, float(sys.argv[3]) if len(sys.argv) > 3 else 6)); hasta = time.time() + horas * 3600
    signal.signal(signal.SIGTERM, lambda *_: (_ for _ in ()).throw(KeyboardInterrupt())); g = gpu(); blender = None; toca = False
    try: app.sesion = app.pide("/entra", {"clave": sys.argv[2], "nombre": "Kaggle" if os.path.isdir("/kaggle") else "Colab" if os.path.isdir("/content") and "COLAB_RELEASE_TAG" in os.environ else "GPU alquilada", "gpu": g})["sesion"]
    except Fuera as e: raise SystemExit(str(e) or "Esa clave no vale. Pide otra en la app.")
    di("Conectada con la app. GPU: " + (g or "ninguna, irá despacio")); vivo = threading.Event()

    def late():
        # Mientras se instala, para que la app sepa que sigue aquí.
        while not vivo.wait(25):
            try: app.pide("/espera", {}, intentos=2)
            except Exception: pass
    threading.Thread(target=late, daemon=True).start()
    try:
        blender = Blender(prepara()); lista = blender.herramientas(); vivo.set(); app.pide("/lista", {"herramientas": lista}); di("Blender está listo. Ya puedes pedirle cosas a Agntia Code. Deja esto abierto."); toca = trabaja(app, blender, hasta)
    except Fuera: di("La app ha desconectado esta máquina.")
    except KeyboardInterrupt: di("Paro.")
    finally:
        vivo.set()
        if blender and toca:
            try: di("Guardo lo último en tu Drive…"); blender.copia(); app.sube(SALE + "/ultimo.blend"); di("Guardado.")
            except (Exception, KeyboardInterrupt) as e: di("No se ha podido guardar lo último en el Drive: %s. Está en %s/ultimo.blend hasta que se apague la máquina." % (e, SALE))
        if blender: blender.cierra()
        try: app.pide("/adios", {}, intentos=2)
        except Exception: pass
        di("Cerrado. Si la máquina es alquilada, apágala también en su web: si no, sigue cobrando.")


if __name__ == "__main__": principal()
