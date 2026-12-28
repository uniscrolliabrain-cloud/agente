"""Hace un muñeco entero desde su ficha: cuerpo, cara, 15 bocas, gestos, pelo, barba, ropa, huesos y versión lejana.
Uso: blender -b -P muneco.py -- ficha.json carpeta-de-salida [--sin-fotos]"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casa import *

BASE = {"nombre": "muneco", "alto": 1.75, "ancho": 1.0, "cabeza": 1.0,
        "colores": {"piel": "#E8B48F", "pelo": "#4A2E20", "ojos": "#2B2B35", "ropa1": "#3E7CB1", "ropa2": "#F4F1EA", "acento": "#E4572E", "pantalon": "#3B4252", "zapato": "#F4F1EA", "suela": "#2E3440", "boca": "#7A2634"},
        "pelo": "corto", "barba": "no", "arriba": "camiseta", "abajo": "largo", "extras": []}
PELOS = ["no", "corto", "rizado", "melena", "coleta", "monos", "cresta", "rapado"]
BARBAS = ["no", "corta", "larga", "bigote", "perilla"]
ARRIBAS = ["camiseta", "manga-larga", "sudadera", "tirantes"]
ABAJOS = ["largo", "corto", "falda"]
EXTRAS = ["gorra", "gorro", "gafas", "corbata", "mochila", "auriculares", "delantal", "casco", "bufanda"]
# boca: (ancho, alto, redondez hacia fuera) respecto a la boca en reposo
BOCAS = {"sil": (1, 1, 0), "PP": (.85, .55, .3), "FF": (.95, .9, 0), "TH": (1, 1.8, 0), "DD": (1, 2, 0), "kk": (.95, 2.4, 0), "CH": (.7, 2.4, .6), "SS": (1.1, 1.6, 0),
         "nn": (.95, 1.7, 0), "RR": (.8, 2, .3), "aa": (1.05, 5.4, 0), "E": (1.2, 3.4, 0), "I": (1.3, 2.2, 0), "O": (.72, 4.6, .7), "U": (.48, 2.8, 1)}

def comprobar(f):
    for clave, lista in (("pelo", PELOS), ("barba", BARBAS), ("arriba", ARRIBAS), ("abajo", ABAJOS)):
        if f[clave] not in lista: sys.exit(f"{clave}: «{f[clave]}» no existe. Hay: {', '.join(lista)}")
    malos = [e for e in f["extras"] if e not in EXTRAS]
    if malos: sys.exit(f"extras que no existen: {', '.join(malos)}. Hay: {', '.join(EXTRAS)}")

def hacer(ficha, lejos=False):
    f = {**BASE, **ficha, "colores": {**BASE["colores"], **ficha.get("colores", {})}}; comprobar(f)
    limpiar()
    M = {n: material(n, c, .35 if n == "ojos" else .8) for n, c in f["colores"].items()}
    k = 1 if lejos else 3; lados, anillos = (6, 4) if lejos else (12, 8)
    H = f["alto"]; A = f["ancho"]; C = f["cabeza"]
    alto_cabeza = H / 3 * C; cuello = H - alto_cabeza; cadera = cuello * .5; hombro = cuello - .075 * H / 1.75
    u = H / 1.75; at = .5 * u * A; ft = .32 * u * A                       # ancho y fondo del tronco
    partes = []
    def P(o, *h): partes.append(al_hueso(o, *h)); return o
    def B(n, t, c, m, r=.05, g=(0, 0, 0), a=1.0): return bloque(n, t, c, M[m], r * u, g, k, a)
    # ── piernas
    xp = at * .245; gp = at * .44; tob = .13 * u; rod = (cadera + tob) / 2 + .02 * u
    corto = f["abajo"] in ("corto", "falda")
    for l, s in (("l", 1), ("r", -1)):
        P(B(f"muslo_{l}", (gp, gp * 1.02, cadera - rod + .05 * u), (s * xp, 0, (cadera + rod) / 2), "pantalon", .055), f"thigh_{l}")
        P(B(f"pierna_{l}", (gp * .93, gp * .95, rod - tob + .045 * u), (s * xp, 0, (rod + tob) / 2), "piel" if corto else "pantalon", .05), f"calf_{l}")
        P(B(f"zapato_{l}", (gp * 1.05, .27 * u, tob * .85), (s * xp, -.045 * u, tob * .62), "zapato", .05), f"foot_{l}")
        P(B(f"suela_{l}", (gp * 1.1, .285 * u, tob * .3), (s * xp, -.045 * u, tob * .15), "suela", .018), f"foot_{l}")
        if not lejos: P(B(f"cordon_{l}", (gp * .55, .02 * u, .03 * u), (s * xp, -.115 * u, tob * .98), "acento", .01, (-35, 0, 0)), f"foot_{l}")
    if f["abajo"] == "falda": P(bloque("falda", (at * 1.12, ft * 1.25, .2 * u), (0, 0, cadera - .03 * u), M["pantalon"], .05 * u, (180, 0, 0), k, .82), "pelvis")
    # ── tronco
    tz = cuello - cadera
    P(B("cadera", (at * .965, ft * .97, tz * .34), (0, 0, cadera + tz * .1), "pantalon", .06), ("pelvis", .8), ("spine_01", .2))
    P(B("tronco", (at, ft, tz * .82), (0, 0, cuello - tz * .4), "ropa1", .09, a=.93), ("spine_02", .5), ("spine_03", .5))
    if f["arriba"] == "tirantes":
        P(B("hombros", (at * .98, ft * .9, tz * .2), (0, 0, cuello - tz * .08), "piel", .06), "spine_03")
    if f["arriba"] == "sudadera":
        P(B("capucha", (at * .62, ft * .6, .13 * u), (0, ft * .42, cuello - .03 * u), "ropa1", .06), "spine_03")
        P(B("bolsillo", (at * .56, .03 * u, tz * .24), (0, -ft * .49, cuello - tz * .62), "ropa2", .014), "spine_02")
    if not lejos and f["arriba"] != "tirantes": P(B("cuello_ropa", (at * .48, ft * .7, .05 * u), (0, 0, cuello + .0 * u), "ropa2", .022), "spine_03")
    # ── brazos a 45 grados
    ga = .145 * u * A; la = .235 * u; q = math.sqrt(.5); hx = at / 2 + ga * .18; hz = hombro - .02 * u
    manga = f["arriba"] in ("manga-larga", "sudadera")
    sitio = {}
    for l, s in (("l", 1), ("r", -1)):
        def en(d): return (s * (hx + d * q), 0, hz - d * q)
        sitio[l] = [en(0), en(la), en(la * 1.92), en(la * 2.6)]; g = (0, s * -45, 0)
        # la caja se hace de pie y se gira: abajo apunta hacia fuera
        P(B(f"brazo_{l}", (ga * 1.12, ga * 1.15, la + .06 * u), en(la * .47), "piel" if f["arriba"] == "tirantes" else "ropa1", .05, g), f"upperarm_{l}")
        P(B(f"antebrazo_{l}", (ga, ga * 1.02, la * .98), en(la * 1.45), "ropa1" if manga else "piel", .045, g), f"lowerarm_{l}")
        if manga: P(B(f"puno_{l}", (ga * 1.1, ga * 1.12, .045 * u), en(la * 1.86), "ropa2", .018, g), f"lowerarm_{l}")
        P(B(f"mano_{l}", (ga * .82, ga * 1.0, .15 * u), en(la * 2.2), "piel", .045, g), f"hand_{l}")
        if not lejos: P(B(f"pulgar_{l}", (.045 * u, .05 * u, .09 * u), (en(la * 2.08)[0] - s * .0 * u, -ga * .62, en(la * 2.08)[2]), "piel", .02, (25, s * -45, 0)), f"hand_{l}")
    # ── cabeza
    ac = alto_cabeza * .88; cc = cuello + ac * .5; wc, dc = ac * 1.02, ac * .92; cara = -dc / 2
    P(B("cuello", (at * .3, ft * .5, .1 * u), (0, 0, cuello), "piel", .03), "neck_01")
    P(bloque("cabeza", (wc, dc, ac), (0, 0, cc), M["piel"], .185 * u, (0, 0, 0), 2 if lejos else 6, .95), "Head")
    if not lejos:
        for s in (1, -1): P(bola(f"oreja{s}", (.06 * u, .09 * u, .12 * u), (s * wc * .5, 0, cc - ac * .06), M["piel"], lados=8, anillos=6), "Head")
        P(bola("nariz", (.075 * u, .06 * u, .06 * u), (0, cara - .006 * u, cc - ac * .1), M["piel"], lados=8, anillos=6), "Head")
    ojos, zo = {}, cc + ac * .04
    blanco = material("blanco", "#FFFFFF", .4)
    for l, s in (("i", 1), ("d", -1)):
        o = bola(f"ojo_{l}", (.082 * u, .03 * u, .125 * u), (s * wc * .205, cara - .001 * u, zo), M["ojos"], lados=lados, anillos=anillos)
        ojos[l] = P(o, "Head")
        if not lejos:
            ojos["b" + l] = P(bola(f"brillo_{l}", (.024 * u, .012 * u, .03 * u), (s * wc * .205 + .014 * u, cara - .0155 * u, zo + .03 * u), blanco, lados=8, anillos=5), "Head")
            P(B(f"ceja_{l}", (.12 * u, .025 * u, .026 * u), (s * wc * .21, cara - .006 * u, zo + .1 * u), "pelo", .011, (0, s * -5, 0)), "Head")
    zb = cc - ac * .275; ab, hb = .15 * u, .021 * u
    boca = P(bola("boca", (ab, .022 * u, hb), (0, cara - .003 * u, zb), M["boca"], lados=20 if not lejos else 8, anillos=8 if not lejos else 4), "Head")
    # ── pelo
    def casco(alto=.0, nuca=.4, m="pelo", ancho=1.07):
        P(B("pelo_alto", (wc * ancho, dc * ancho, ac * .3), (0, dc * .015, cc + ac * (.43 + alto)), m, .1), "Head")
        P(B("pelo_detras", (wc * 1.07, dc * .32, ac * (.55 + nuca * .3)), (0, dc * .42, cc + ac * (.18 - nuca * .15)), m, .08), "Head")
        for s in (1, -1): P(B(f"patilla{s}", (wc * .09, dc * .5, ac * .42), (s * wc * .505, dc * .18, cc + ac * .2), m, .03), "Head")
    p = f["pelo"]; tapado = any(e in f["extras"] for e in ("gorra", "gorro", "casco"))
    if p == "rapado": P(B("pelo_alto", (wc * 1.02, dc * 1.02, ac * .26), (0, dc * .02, cc + ac * .4), "pelo", .11), "Head")
    if p in ("corto", "coleta", "monos", "melena", "rizado"): casco(nuca=1.3 if p == "melena" else .35, ancho=.93 if p == "rizado" or tapado else 1.07)
    if p in ("corto", "coleta", "monos", "melena") and not lejos and not tapado:
        for i, (x, g) in enumerate(((-.3, 14), (-.06, 6), (.2, -8), (.38, -16))): P(B(f"flequillo{i}", (wc * .27, .07 * u, ac * .2), (x * wc, cara - .012 * u, cc + ac * .4), "pelo", .03, (8, g, 0)), "Head")
    if p == "coleta": P(B("coleta", (wc * .3, .14 * u, ac * .62), (0, dc * .72, cc + ac * .1), "pelo", .06, (-14, 0, 0)), "Head")
    if p == "monos":
        for s in (1, -1): P(bola(f"mono{s}", [ac * .36] * 3, (s * wc * .44, dc * .08, cc + ac * .62), M["pelo"], lados=lados, anillos=anillos), "Head")
    if p == "melena":
        for s in (1, -1): P(B(f"melena{s}", (wc * .16, dc * .6, ac * .95), (s * wc * .53, dc * .16, cc - ac * .12), "pelo", .05), "Head")
    if p == "cresta":
        P(B("base_cresta", (wc * 1.02, dc * 1.02, ac * .24), (0, dc * .02, cc + ac * .4), "pelo", .11), "Head")
        for i in range(3 if lejos else 6): P(B(f"cresta{i}", (.075 * u, dc * .24, ac * .3), (0, dc * (-.42 + i * (.42 if lejos else .175)), cc + ac * (.62 - abs(i - 2) * .03)), "acento", .03, (-18, 0, 0)), "Head")
    if p == "rizado":
        filas = ((9, .33, 1.02, .30), (5, .5, .62, .32)) if lejos else ((15, .31, 1.03, .235), (11, .47, .84, .25), (6, .6, .45, .27), (1, .65, 0, .28))
        for j, (n, z, radio, d) in enumerate(filas[:0 if tapado else None]):
            for i in range(n):
                t = math.tau * (i + j * .5) / n; c, q2 = math.cos(t), math.sin(t); caja = radio * .5 / max(abs(c), abs(q2)) ** .62
                d2 = ac * d * (1 + .1 * ((i * 5 + j) % 3 - 1)); delante = q2 < -.35
                P(bola(f"rizo{j}_{i}", (d2, d2, d2 * .92), (c * caja * wc, q2 * caja * dc + dc * .02, cc + ac * (z + (.045 if delante and j == 0 else 0) - (.12 if q2 > .3 and j == 0 else 0))), M["pelo"], (i * 40, i * 25, 0), 5 if lejos else 9, 4 if lejos else 6), "Head")
    # ── barba: rodea la boca, nunca la tapa
    b = f["barba"]
    if b in ("corta", "larga"):
        P(B("barba_baja", (wc * .8, .16 * u, ac * .25), (0, cara + .045 * u, zb - ac * .19), "pelo", .062), "Head")
        for s in (1, -1): P(B(f"barba_lado{s}", (wc * .17, dc * .46, ac * .42), (s * wc * .43, cara + dc * .27, zb + ac * .0), "pelo", .045), "Head")
        if b == "larga":
            P(B("barba_larga", (wc * .74, .17 * u, .25 * u), (0, cara + .012 * u, zb - ac * .3), "pelo", .07, (-6, 0, 0), .7), "Head")
            if not lejos:
                for i in range(5): P(B(f"mechon{i}", (wc * .16, .06 * u, .19 * u), ((i - 2) * wc * .145, cara - .06 * u, zb - ac * (.3 + .03 * (2 - abs(i - 2)))), "pelo", .028, (-8, (i - 2) * -5, 0), .6), "Head")
    if b == "perilla": P(B("perilla", (wc * .24, .07 * u, ac * .17), (0, cara - .004 * u, zb - ac * .15), "pelo", .03, a=.7), "Head")
    if b in ("bigote", "corta", "larga"):
        for s in (1, -1): P(B(f"bigote{s}", (.1 * u, .04 * u, .034 * u), (s * .046 * u, cara - .012 * u, zb + ac * .078), "pelo", .016, (0, s * 14, 0)), "Head")
    # ── complementos
    for e in f["extras"]:
        if e == "gorra":
            P(B("gorra", (wc * 1.13, dc * 1.13, ac * .3), (0, dc * .02, cc + ac * .46), "acento", .11), "Head"); P(B("visera", (wc * .8, dc * .5, .03 * u), (0, cara - dc * .17, cc + ac * .34), "acento", .014, (-6, 0, 0)), "Head")
        if e == "gorro":
            P(B("gorro", (wc * 1.12, dc * 1.12, ac * .42), (0, dc * .02, cc + ac * .46), "acento", .15), "Head"); P(B("vuelta", (wc * 1.17, dc * 1.17, ac * .13), (0, dc * .02, cc + ac * .3), "ropa2", .04), "Head"); P(bola("pompon", [ac * .24] * 3, (0, dc * .02, cc + ac * .74), M["ropa2"], lados=lados, anillos=anillos), "Head")
        if e == "casco": P(B("casco", (wc * 1.17, dc * 1.17, ac * .46), (0, dc * .03, cc + ac * .42), "acento", .17), "Head")
        if e == "gafas":
            for s in (1, -1):
                bpy.ops.mesh.primitive_torus_add(major_radius=.075 * u, minor_radius=.011 * u, major_segments=6 if lejos else 16, minor_segments=3 if lejos else 6, rotation=(math.pi / 2, 0, 0))
                o = bpy.context.object; o.data.materials.append(M["suela"]); bpy.ops.object.transform_apply(); o.data.transform(Matrix.Translation((s * wc * .205, cara - .024 * u, zo))); P(o, "Head")
                P(B(f"patilla_gafa{s}", (.012 * u, dc * .5, .016 * u), (s * wc * .508, cara + dc * .33, zo), "suela", .004), "Head")
                P(tubo(f"bisagra{s}", (s * (wc * .205 + .083 * u), cara - .022 * u, zo), (s * wc * .508, cara + dc * .09, zo), .015 * u, M["suela"], 6), "Head")
            P(B("puente", (wc * .13, .014 * u, .016 * u), (0, cara - .026 * u, zo), "suela", .004), "Head")
        if e == "corbata":
            P(B("nudo", (.075 * u, .04 * u, .05 * u), (0, -ft * .51, cuello - .035 * u), "acento", .014, a=.7), "spine_03"); P(bloque("corbata", (.1 * u, .025 * u, tz * .5), (0, -ft * .51, cuello - .06 * u - tz * .25), M["acento"], .011 * u, (180, 0, 0), k, .6), "spine_03")
        if e == "mochila": P(B("mochila", (at * .72, .17 * u, tz * .68), (0, ft * .5 + .08 * u, cuello - tz * .42), "acento", .06), "spine_03")
        if e == "auriculares":
            for s in (1, -1): P(B(f"auricular{s}", (.07 * u, .14 * u, .17 * u), (s * wc * .56, 0, cc - ac * .04), "acento", .035), "Head")
            P(B("arco", (wc * 1.16, .05 * u, .04 * u), (0, 0, cc + ac * .62), "suela", .018), "Head")
        if e == "delantal": P(B("delantal", (at * .78, .02 * u, tz * 1.05), (0, -ft * .515, cuello - tz * .62), "ropa2", .008), ("spine_01", .5), ("spine_02", .5))
        if e == "bufanda": P(B("bufanda", (at * .62, ft * 1.02, .09 * u), (0, 0, cuello + .012 * u), "acento", .04), "spine_03"); P(B("bufanda_cae", (.09 * u, .03 * u, .24 * u), (at * .15, -ft * .53, cuello - .13 * u), "acento", .013), "spine_03")
    # ── esqueleto
    s = {"root": (0, 0, 0), "pelvis": (0, 0, cadera), "spine_01": (0, 0, cadera + tz * .22), "spine_02": (0, 0, cadera + tz * .46), "spine_03": (0, 0, cadera + tz * .7), "neck_01": (0, 0, cuello - .02 * u), "Head": (0, 0, cuello + .03 * u)}
    t = {"root": (0, 0, .15), "pelvis": s["spine_01"], "spine_01": s["spine_02"], "spine_02": s["spine_03"], "spine_03": s["neck_01"], "neck_01": s["Head"], "Head": (0, 0, H)}
    for l, sg in (("l", 1), ("r", -1)):
        a = sitio[l]; s |= {f"clavicle_{l}": (sg * .05 * u, 0, hz), f"upperarm_{l}": a[0], f"lowerarm_{l}": a[1], f"hand_{l}": a[2]}
        t |= {f"clavicle_{l}": a[0], f"upperarm_{l}": a[1], f"lowerarm_{l}": a[2], f"hand_{l}": a[3]}
        s |= {f"thigh_{l}": (sg * xp, 0, cadera), f"calf_{l}": (sg * xp, 0, rod), f"foot_{l}": (sg * xp, .02 * u, tob), f"ball_{l}": (sg * xp, -.09 * u, .03 * u)}
        t |= {f"thigh_{l}": s[f"calf_{l}"], f"calf_{l}": s[f"foot_{l}"], f"foot_{l}": s[f"ball_{l}"], f"ball_{l}": (sg * xp, -.17 * u, .03 * u)}
    arm = esqueleto(s, t)
    # ── cara que se mueve
    formas = {}
    if not lejos:
        cz, cy = Vector((0, 0, zb)), cara
        for n, (w, h, r) in BOCAS.items(): formas["viseme_" + n] = {"boca": lambda v, w=w, h=h, r=r: Vector((v.x * w, v.y - (.018 * u * r if v.y < cy else 0), zb - (h - 1) * hb * .32 + (v.z - zb) * h))}
        curva = lambda v, c, h=1, w=1.15: Vector((v.x * w, v.y, zb + (v.z - zb) * h + c * u * (v.x / (ab / 2)) ** 2 - c * u * .35))
        formas["sonrisa"] = {"boca": lambda v: curva(v, .036)}
        formas["risa"] = {"boca": lambda v: curva(v, .036, 3.6, 1.25) - Vector((0, 0, .012 * u))}
        formas["serio"] = {"boca": lambda v: curva(v, -.028, 1, 1)}
        abre = lambda k: lambda v: Vector((v.x, v.y, zo + (v.z - zo) * k))
        formas["sorpresa"] = {"boca": formas["viseme_O"]["boca"], **{f"ojo_{l}": abre(1.2) for l in "id"}}
        for l in "id": formas[f"parpadeo_{l}"] = {f"ojo_{l}": abre(.09), f"brillo_{l}": lambda v: Vector((v.x, v.y + .03 * u, zo))}
    tramo, ini = {}, 0
    # al unir, los vértices van en el orden de las piezas
    orden = [(o.name, len(o.data.vertices)) for o in partes]
    cuerpo = unir(partes, f["nombre"])
    for n, c in orden: tramo[n] = (ini, ini + c); ini += c
    if formas:
        cuerpo.shape_key_add(name="Basis")
        base = [v.co.copy() for v in cuerpo.data.vertices]
        for n, cambios in formas.items():
            sk = cuerpo.shape_key_add(name=n); sk.value = 0
            for pieza, fn in cambios.items():
                for i in range(*tramo[pieza]): sk.data[i].co = fn(base[i])
    cuerpo.parent = arm; mod = cuerpo.modifiers.new("esqueleto", "ARMATURE"); mod.object = arm
    cuerpo["ficha"] = json.dumps({x: f[x] for x in ("nombre", "alto", "pelo", "barba", "arriba", "abajo", "extras")}, ensure_ascii=False)
    return f, arm, cuerpo, triangulos([cuerpo])

def postura(arm, giros):
    """Giros en grados en ejes del mundo: x adelante/atrás, y a los lados, z torcer."""
    for b in arm.pose.bones: b.rotation_mode = "QUATERNION"; b.rotation_quaternion = (1, 0, 0, 0)
    for n, g in giros.items():
        r = arm.data.bones[n].matrix_local.to_3x3(); m = Matrix.Identity(3)
        for e, a in zip("XYZ", g): m = Matrix.Rotation(math.radians(a), 3, e) @ m
        arm.pose.bones[n].rotation_quaternion = (r.inverted() @ m @ r).to_quaternion()
    bpy.context.view_layer.update()

if __name__ == "__main__":
    a = argumentos()
    if len(a) < 2: sys.exit(__doc__)
    ficha = json.load(open(a[0], encoding="utf8")); sal = os.path.abspath(a[1]); os.makedirs(sal, exist_ok=True)
    f, _, _, tl = hacer(ficha, lejos=True); exportar(f"{sal}/{f['nombre']}-lejos.glb")
    f, arm, cuerpo, tc = hacer(ficha); exportar(f"{sal}/{f['nombre']}.glb"); bpy.ops.wm.save_as_mainfile(filepath=f"{sal}/{f['nombre']}.blend")
    if "--sin-fotos" not in a:
        H = f["alto"]; m = Vector((0, 0, H * .5)); d = H * 2.55; fs = []
        def F(n, mirar, desde): fs.append(f"{sal}/fotos/{n}.png"); foto(fs[-1], mirar, desde)
        for n, g in (("1-frente", 0), ("2-tres-cuartos", 38), ("3-lado", 90), ("4-espalda", 180)): F(n, m, m + Vector((math.sin(math.radians(g)) * d, -math.cos(math.radians(g)) * d, H * .12)))
        cab = Vector((0, 0, H * .82)); K = cuerpo.data.shape_keys.key_blocks
        K["sonrisa"].value = 1; F("5-sonrisa", cab, cab + Vector((.25, -1.25, .03)) * H / 1.75); K["sonrisa"].value = 0
        K["viseme_aa"].value = 1; F("6-hablando", cab, cab + Vector((0, -1.25, .03)) * H / 1.75); K["viseme_aa"].value = 0
        postura(arm, {"thigh_l": (-88, 0, 0), "thigh_r": (-88, 0, 0), "calf_l": (88, 0, 0), "calf_r": (88, 0, 0), "upperarm_l": (0, 30, 0), "upperarm_r": (0, -30, 0)}); F("7-sentado", m, m + Vector((d * .62, -d * .78, H * .1)))
        K["risa"].value = 1; postura(arm, {"upperarm_l": (0, -100, 0), "upperarm_r": (0, 100, 0), "thigh_l": (-60, 0, 0), "calf_l": (75, 0, 0), "thigh_r": (22, 0, 0), "calf_r": (60, 0, 0), "spine_02": (-8, 0, 0)}); F("8-salto", m, m + Vector((d * .5, -d * .88, H * .05)))
        hoja(fs, f"{sal}/hoja.png")
    print(json.dumps({"nombre": f["nombre"], "triangulos": tc, "lejos": tl}, ensure_ascii=False))
