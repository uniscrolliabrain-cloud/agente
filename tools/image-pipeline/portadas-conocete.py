#!/usr/bin/env python3
"""Portadas de los cuestionarios y el diario: una petición por imagen con generate.py, sin repetir las que ya existen."""
import base64
import json
import os
import pathlib
import sys
import generate as g

LISTA = g.JOB_ROOT / "conocete.json"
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
hechas = {a["id"]: a for a in (json.loads(indice.read_text(encoding="utf-8"))["assets"] if indice.is_file() else [])}
fallos, seguidos = [], 0
try:
    for item in job["images"]:
        if (dest / (item["id"] + ".webp")).is_file():
            continue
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
