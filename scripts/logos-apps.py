#!/usr/bin/env python3
"""Prepara los logos de las aplicaciones: dibujo centrado sobre fondo transparente, 256 px, WebP.

Uso: python3 scripts/logos-apps.py <carpeta con PNG, JPG o WebP llamados como su aplicación>
"""
import re, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageChops

LADO, DIBUJO = 256, 152  # el dibujo ocupa lo mismo en todas; la ficha la pinta escritorio.css
web = Path(__file__).resolve().parent.parent / "apps/web/src/workspaces/escritorio-v1"
ids = set(re.findall(r'(?:va|capa|falta)\("([a-z-]+)"', (web / "catalogo.ts").read_text()))


def prepara(foto):
    foto = foto.convert("RGBA")
    esquinas = [foto.getpixel((x, y)) for x in (0, foto.width - 1) for y in (0, foto.height - 1)]
    if all(e[3] == 255 and max(e[:3]) < 16 for e in esquinas):  # negro pintado: se vuelve transparente
        r, g, b, _ = foto.split()
        luz = ImageChops.lighter(ImageChops.lighter(r, g), b)
        foto.putalpha(luz.point(lambda v: max(0, min(255, (v - 16) * 6))))
    elif all(e[3] == 255 for e in esquinas):  # trae su propio fondo: se deja como está
        lado = min(foto.size)
        x, y = (foto.width - lado) // 2, (foto.height - lado) // 2
        return foto.crop((x, y, x + lado, y + lado)).resize((LADO, LADO), Image.LANCZOS)
    foto = foto.crop(foto.getchannel("A").getbbox())
    escala = DIBUJO / max(foto.size)
    foto = foto.resize([max(1, round(n * escala)) for n in foto.size], Image.LANCZOS)
    ficha = Image.new("RGBA", (LADO, LADO))
    ficha.paste(foto, ((LADO - foto.width) // 2, (LADO - foto.height) // 2))
    return ficha


hechos = set()
for f in sorted(Path(sys.argv[1]).iterdir()):
    if f.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
        continue
    nombre = unicodedata.normalize("NFD", f.stem.strip().lower()).encode("ascii", "ignore").decode()
    nombre = re.sub(r"[\s_]+", "-", re.sub(r"\s*\(\d+\)$", "", nombre))
    if nombre not in ids:
        print(f"No sé de qué aplicación es: {f.name}")
        continue
    foto = Image.open(f)
    if min(foto.size) < LADO:
        print(f"Pequeño, puede verse borroso: {f.name}")
    prepara(foto).save(web / "logos" / f"{nombre}.webp", quality=88, method=6)
    hechos.add(nombre)
print(f"Listos: {len(hechos)}. Faltan: {', '.join(sorted(ids - hechos - {p.stem for p in (web / 'logos').glob('*.webp')})) or 'ninguno'}")
