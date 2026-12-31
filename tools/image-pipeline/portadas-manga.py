#!/usr/bin/env python3
"""Fotos del taller de manga: una petición por imagen con generate.py, sin repetir las que ya existen."""
import base64
import json
import os
import pathlib
import sys
import generate as g

LISTA = g.JOB_ROOT / "manga-taller.json"
UNA = g.JOB_ROOT / "tmp-portada.json"
job = json.loads(LISTA.read_text(encoding="utf-8"))
dest = g.ROOT / g.safe_rel(job["outputDir"] + "/", prefixes=g.ALLOWED)
indice = dest / "assets-manifest.json"
os.environ["JOB_MANIFEST"] = UNA.relative_to(g.ROOT).as_posix()
Peticion, refs = g.urllib.request.Request, []

def con_referencias(url, data=None, **kw):
    # Gonzo y Maya viajan como imagen de referencia para que salgan siempre iguales.
    if url == g.API_URL and refs:
        cuerpo = json.loads(data)
        cuerpo["input_references"] = [{"type": "image_url", "image_url": {"url": "data:image/webp;base64," + base64.b64encode((dest / "referencias" / (r + ".webp")).read_bytes()).decode()}} for r in refs]
        data = json.dumps(cuerpo).encode()
    return Peticion(url, data=data, **kw)

g.urllib.request.Request = con_referencias
abre = g.urllib.request.urlopen

def con_motivo(peticion, *a, **kw):
    # El registro es público: del proveedor solo se copia el motivo del rechazo y lo que cuesta cada foto.
    try:
        r = abre(peticion, *a, **kw)
    except g.urllib.error.HTTPError as e:
        try:
            print("MOTIVO", e.code, json.loads(e.read()).get("error", {}).get("message"))
        except ValueError:
            print("MOTIVO", e.code, "sin explicacion")
        raise
    if getattr(peticion, "full_url", "") != g.API_URL:
        return r
    cuerpo = r.read()
    print("COSTE", (json.loads(cuerpo).get("usage") or {}).get("cost"))
    return g.io.BytesIO(cuerpo)

g.urllib.request.urlopen = con_motivo

def mira_clave():
    # Gratis y solo lectura. Se dice si hay tope y si está gastado, sin cantidades.
    try:
        with abre(g.urllib.request.Request("https://openrouter.ai/api/v1/key", headers={"Authorization": "Bearer " + os.environ["OPENROUTER_API_KEY"]}), timeout=30) as r:
            d = json.load(r)["data"]
        queda = d.get("limit_remaining")
        print("CLAVE tope propio:", d.get("limit") is not None, "| agotado:", queda is not None and queda <= 0, "| menos de 0.30:", queda is not None and queda < 0.3)
    except (OSError, KeyError, ValueError) as e:
        print("CLAVE sin respuesta", type(e).__name__)

if os.getenv("DRY_RUN", "true").lower() == "false":
    mira_clave()
quedan = job.get("maximo", len(job["images"]))
hechas = {a["id"]: a for a in (json.loads(indice.read_text(encoding="utf-8"))["assets"] if indice.is_file() else [])}
fallos, seguidos = [], 0
try:
    for item in job["images"]:
        if (dest / (item["id"] + ".webp")).is_file():
            continue
        if quedan <= 0:
            break
        quedan -= 1
        refs[:] = item["refs"]
        UNA.write_text(json.dumps({"outputDir": job["outputDir"], "images": [item]}, ensure_ascii=False), encoding="utf-8")
        try:
            g.main()
            seguidos = 0
            if os.getenv("DRY_RUN", "true").lower() == "false":
                hechas[item["id"]] = json.loads(indice.read_text(encoding="utf-8"))["assets"][0]
        except (ValueError, KeyError, OSError, RuntimeError) as error:
            print(f"FALLO {item['id']}: {error}", file=sys.stderr)
            fallos.append(item["id"])
            seguidos += 1
            if seguidos == 3:
                break
finally:
    UNA.unlink(missing_ok=True)
    indice.write_text(json.dumps({"schemaVersion": 1, "assets": list(hechas.values())}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Fallos:", fallos)
sys.exit(1 if fallos else 0)
