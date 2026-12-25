#!/usr/bin/env python3
"""Prepara los logos de las aplicaciones: cuadrados, de 256 px y en WebP.

Uso: python3 scripts/logos-apps.py <carpeta con PNG, JPG o WebP llamados como su aplicación>
"""
import re, sys, unicodedata
from pathlib import Path
from PIL import Image

web = Path(__file__).resolve().parent.parent / "apps/web/src/workspaces/escritorio-v1"
ids = set(re.findall(r'(?:va|capa|falta)\("([a-z-]+)"', (web / "catalogo.ts").read_text()))
hechos = set()
for f in sorted(Path(sys.argv[1]).iterdir()):
    if f.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
        continue
    nombre = unicodedata.normalize("NFD", f.stem.strip().lower()).encode("ascii", "ignore").decode()
    nombre = re.sub(r"[\s_]+", "-", re.sub(r"\s*\(\d+\)$", "", nombre))
    if nombre not in ids:
        print(f"No sé de qué aplicación es: {f.name}")
        continue
    foto = Image.open(f).convert("RGBA")
    lado = min(foto.size)
    x, y = (foto.width - lado) // 2, (foto.height - lado) // 2
    if lado < 256:
        print(f"Pequeño, puede verse borroso: {f.name}")
    foto.crop((x, y, x + lado, y + lado)).resize((256, 256), Image.LANCZOS).save(web / "logos" / f"{nombre}.webp", quality=88, method=6)
    hechos.add(nombre)
print(f"Listos: {len(hechos)}. Faltan: {', '.join(sorted(ids - hechos - {p.stem for p in (web / 'logos').glob('*.webp')})) or 'ninguno'}")
