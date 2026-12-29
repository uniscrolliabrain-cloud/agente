"""Prepara para el juego un muñeco hecho por una IA: tamaño, mirada al frente, huesos con nuestros nombres, brazos a 45 grados, malla ligera, texturas pequeñas y boca que habla.
Uso: blender -b -P adapta.py -- origen.glb salida.glb [opciones.json]     Necesita que el modelo ya traiga huesos."""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casa import *
from mathutils.bvhtree import BVHTree

O = {"alto": 1.75, "girar": 0, "triangulos": 15000, "textura": 1024, "boca": True, "boca_alto": .18, "boca_ancho": 1.0, "color_boca": "#7A2634"}
BOCAS = {"sil": (1, 1, 0), "PP": (.85, .55, .3), "FF": (.95, .9, 0), "TH": (1, 1.8, 0), "DD": (1, 2, 0), "kk": (.95, 2.4, 0), "CH": (.7, 2.4, .6), "SS": (1.1, 1.6, 0),
         "nn": (.95, 1.7, 0), "RR": (.8, 2, .3), "aa": (1.05, 5.4, 0), "E": (1.2, 3.4, 0), "I": (1.3, 2.2, 0), "O": (.72, 4.6, .7), "U": (.48, 2.8, 1)}
IMPRESCINDIBLES = ["pelvis", "Head"] + [f"{h}_{l}" for l in "lr" for h in ("upperarm", "lowerarm", "thigh", "calf")]

def para(t): sys.exit("Error: " + t)
def limpio(n): return re.sub(r"[^a-z0-9]", "", re.sub(r"^(mixamorig\d*|bip0*1|cc_base|armature|rig|def|org)[:_| .-]*", "", n.lower()))

def por_nombre(bs):
    """Los nombres de Mixamo, Tripo, Meshy, Hyper3D, KayKit, Unity y Unreal, sin guiones ni prefijos."""
    hay = {}
    for b in bs: hay.setdefault(limpio(b.name), b.name)
    cen = {"pelvis": ["hips", "hip", "pelvis"], "spine_01": ["spine01", "spine", "spine0", "waist", "abdomen", "lowerback"], "spine_02": ["spine02", "spine1", "chest"], "spine_03": ["spine03", "spine2", "upperchest", "chest", "spine02", "spine1"], "neck_01": ["neck01", "neck", "necktwist01", "neck1"], "Head": ["head"]}
    lado = {"clavicle": ["clavicle", "shoulder", "collar"], "upperarm": ["upperarm", "uparm", "arm"], "lowerarm": ["lowerarm", "forearm", "foreArm".lower(), "elbow"], "hand": ["hand", "wrist"],
            "thigh": ["thigh", "upleg", "upperleg"], "calf": ["calf", "lowerleg", "shin", "knee", "leg"], "foot": ["foot", "ankle"], "ball": ["ball", "toebase", "toes", "toe"]}
    mapa, usados = {}, set()
    def pon(n, opciones):
        for o in opciones:
            if o in hay and hay[o] not in usados: mapa[n] = hay[o]; usados.add(hay[o]); return
    for n, o in cen.items(): pon(n, o)
    for l, largo in (("l", "left"), ("r", "right")):
        # «leftleg» es la pierna si también hay «leftupleg»; si no, es el muslo.
        muslo = [f"{largo}upleg", f"{largo}upperleg", f"{largo}thigh"]
        for n, o in lado.items(): pon(f"{n}_{l}", [v for x in o for v in (f"{largo}{x}", f"{x}{l}", f"{l}{x}", f"{x}{largo}")] + ([f"{largo}leg"] if n == "thigh" and not any(m in hay for m in muslo) else []))
    return mapa

def utiles(arm, mallas):
    """Los huesos que mueven malla y los que los sujetan. El resto son mandos de quien lo animó."""
    con = set()
    for x in mallas:
        n = {g.index: g.name for g in x.vertex_groups}
        for v in x.data.vertices: con |= {n[g.group] for g in v.groups if g.weight > .001}
    return {b.name for h in con if h in arm.data.bones for b in [arm.data.bones[h], *arm.data.bones[h].parent_recursive]}

def por_forma(arm, sirven):
    """Si los nombres no dicen nada, se mira dónde está cada hueso: los pies abajo, las manos a los lados y la cabeza arriba."""
    M = arm.matrix_world; bs = [b for b in arm.data.bones if b.name in sirven]; P = {b.name: M @ b.head_local for b in bs}; T = {b.name: M @ b.tail_local for b in bs}
    if not P: return {}
    abajo, arriba = min(min(p.z for p in P.values()), min(p.z for p in T.values())), max(p.z for p in P.values()); H = arriba - abajo
    if H <= 0: return {}
    hijos = lambda b: [c for c in b.children if c.name in P]
    rama = lambda b: [b] + [x for c in hijos(b) for x in rama(c)]
    def camino(b, vale):                              # del hueso b al mejor extremo de su rama
        fin = max(rama(b), key=vale); c = []
        while fin and fin != b.parent: c.append(fin); fin = fin.parent
        return c[::-1]
    def cadera(b):
        bajas = [c for c in hijos(b) if min(P[x.name].z for x in rama(c)) < abajo + H * .22]
        return len(bajas) >= 2 and bajas
    pel = next(((b, cadera(b)) for b in sorted(bs, key=lambda b: len(b.parent_recursive)) if cadera(b)), None)
    if not pel: return {}
    pelvis, patas = pel; mapa = {"pelvis": pelvis.name}; patas = sorted(patas, key=lambda c: P[c.name].x)
    def seguidos(c, junto=H * .035):                  # sin huesos repetidos en el mismo sitio
        r = [c[0]]
        for b in c[1:]:
            if (P[b.name] - P[r[-1].name]).length > junto: r.append(b)
        return r
    for l, c in (("r", patas[0]), ("l", patas[-1])):
        t = seguidos(camino(c, lambda b: -P[b.name].z - .3 * P[b.name].y))
        if len(t) >= 4 and P[t[0].name].z - P[t[1].name].z < H * .07: t = t[1:]
        for n, b in zip(("thigh", "calf", "foot", "ball"), t): mapa[f"{n}_{l}"] = b.name
    resto = [c for c in hijos(pelvis) if c not in patas]
    if not resto: return {}
    tronco = camino(max(resto, key=lambda c: max(P[x.name].z for x in rama(c))), lambda b: P[b.name].z - abs(P[b.name].x) * 2)
    pecho = next((b for b in tronco if sum(max(abs(P[x.name].x) for x in rama(c)) > H * .12 for c in hijos(b)) >= 2), None)
    if not pecho: return {}
    i = tronco.index(pecho); bajos, altos = tronco[:i + 1], tronco[i + 1:]
    mapa["spine_03"] = pecho.name
    if len(bajos) > 1: mapa["spine_01"] = bajos[0].name
    if len(bajos) > 2: mapa["spine_02"] = bajos[len(bajos) // 2].name
    if altos:
        cab = altos[1] if len(altos) > 1 else altos[0]; mapa["Head"] = cab.name
        if cab != altos[0]: mapa["neck_01"] = altos[0].name
    brazos = [c for c in hijos(pecho) if c not in tronco]; lejos = lambda c: max((P[x.name].x for x in rama(c)), key=abs)
    for l, s in (("l", 1), ("r", -1)):
        lado = [c for c in brazos if lejos(c) * s > H * .1]
        if not lado: continue
        t = seguidos(camino(max(lado, key=lambda c: abs(lejos(c))), lambda b: abs(P[b.name].x)), H * .02)
        mano = next((k for k, b in enumerate(t) if len(hijos(b)) >= 3), None)
        if mano: t = t[:mano + 1]
        if len(t) >= 4: mapa[f"clavicle_{l}"] = t[0].name; t = t[1:]
        if len(t) == 3: n = t
        elif len(t) > 3: a, z = t[0], t[-1]; medio = min(t[1:-1], key=lambda b: abs((P[b.name] - P[a.name]).length - (P[z.name] - P[b.name]).length)); n = [a, medio, z]
        else: n = t
        for k, b in zip(("upperarm", "lowerarm", "hand"), n): mapa[f"{k}_{l}"] = b.name
    return mapa

def main():
    a = argumentos()
    if len(a) < 2: sys.exit(__doc__)
    o = {**O, **(json.load(open(a[2], encoding="utf8")) if len(a) > 2 else {})}; limpiar(); esc = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=os.path.abspath(a[0]))
    arms = [x for x in bpy.data.objects if x.type == "ARMATURE"]
    # Blender dibuja los huesos con una bolita que no es del muñeco.
    for x in [x for x in bpy.data.objects if x.type == "MESH" and (x.name.startswith("Icosphere") or x.hide_get() and not x.modifiers)]: bpy.data.objects.remove(x)
    mallas = [x for x in bpy.data.objects if x.type == "MESH"]
    if not mallas: para("el archivo no trae ninguna malla")
    if not arms: para("este modelo no trae huesos. Pónselos antes con «Poner huesos»")
    if any(x.data.shape_keys and "viseme_aa" in x.data.shape_keys.key_blocks for x in mallas): para("este muñeco ya tiene nuestra boca y nuestros huesos")
    arm = max(arms, key=lambda x: len(x.data.bones))
    traia = len(bpy.data.actions)
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    if arm.animation_data: arm.animation_data_clear()
    for b in arm.pose.bones: b.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    # Todo suelto, sin escalas raras, mirando a -Y y pisando el suelo.
    todos = [arm] + mallas; mundo = {x: x.matrix_world.copy() for x in todos}
    cuelga = {x: x.parent_bone for x in mallas if x.parent == arm and x.parent_type == "BONE" and x.parent_bone}
    for x, h in cuelga.items():
        if not x.vertex_groups: al_hueso(x, h); x.modifiers.new("huesos", "ARMATURE").object = arm
    for x in todos: x.parent = None; x.matrix_world = mundo[x]
    bpy.context.view_layer.update()
    vs = [x.matrix_world @ v.co for x in mallas for v in x.data.vertices]; z0, z1 = min(v.z for v in vs), max(v.z for v in vs)
    if z1 - z0 < 1e-6: para("el modelo está vacío")
    k = o["alto"] / (z1 - z0); cx, cy = (min(v.x for v in vs) + max(v.x for v in vs)) / 2, (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    G = Matrix.Rotation(math.radians(o["girar"]), 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, -z0))
    for x in todos: x.matrix_world = G @ x.matrix_world
    bpy.ops.object.select_all(action="DESELECT")
    for x in todos: x.select_set(True)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.make_single_user(object=True, obdata=True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # Huesos
    sirven = utiles(arm, mallas); nombres = por_nombre([b for b in arm.data.bones if b.name in sirven]); quedan = [n for n in IMPRESCINDIBLES if n not in nombres]; como = "nombre"
    if quedan:
        forma = por_forma(arm, sirven)
        if all(n in forma for n in IMPRESCINDIBLES): nombres, como = forma, "forma"
        else: para("no reconozco estos huesos: " + ", ".join(n for n in IMPRESCINDIBLES if n not in forma and n not in nombres or n in quedan) + ". Prueba con otro modelo de huesos")
    if (arm.data.bones[nombres["upperarm_l"]].head_local.x < arm.data.bones[nombres["upperarm_r"]].head_local.x): para("el muñeco mira hacia atrás. Gíralo 180 grados y repite")
    abuelos = arm.data.bones[nombres["pelvis"]].parent_recursive
    if abuelos and abuelos[-1].name not in nombres.values(): nombres["root"] = abuelos[-1].name
    ocupados = {v: k2 for k2, v in nombres.items()}
    for b in arm.data.bones:
        if b.name in PADRES and ocupados.get(b.name) != b.name: 
            viejo = b.name; b.name = f"_{viejo}"
            if viejo in ocupados: nombres[ocupados[viejo]] = b.name
    for n, v in list(nombres.items()): arm.data.bones[v].name = n
    sirven = {b.name for b in arm.data.bones if b.name in PADRES} | utiles(arm, mallas)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
    for b in list(arm.data.edit_bones):
        if b.name not in sirven: arm.data.edit_bones.remove(b)
    bpy.ops.object.mode_set(mode="OBJECT")
    # Brazos a 45 grados: así valen nuestros movimientos, venga en T o en A.
    def gira(n, hijo, meta):
        b, h = arm.pose.bones[n], arm.pose.bones.get(hijo); bpy.context.view_layer.update()
        va = (h.head if h else b.tail) - b.head
        if va.length < 1e-5: return
        q = va.rotation_difference(meta); M = b.matrix.copy(); b.matrix = Matrix.Translation(M.translation) @ q.to_matrix().to_4x4() @ Matrix.Translation(-M.translation) @ M
    for b in arm.pose.bones: b.rotation_mode = "QUATERNION"
    for l, s in (("l", 1), ("r", -1)):
        meta = Vector((s, 0, -1)).normalized(); gira(f"upperarm_{l}", f"lowerarm_{l}", meta); gira(f"lowerarm_{l}", f"hand_{l}", (meta + Vector((0, -.12, 0))).normalized())
    bpy.context.view_layer.update()
    for x in mallas:
        bpy.context.view_layer.objects.active = x
        if x.data.shape_keys: x.shape_key_clear()
        for m in list(x.modifiers):
            if m.type == "ARMATURE": m.object = arm; bpy.ops.object.modifier_apply(modifier=m.name)
            else: x.modifiers.remove(m)
    bpy.context.view_layer.objects.active = arm; arm.select_set(True); bpy.ops.object.mode_set(mode="POSE"); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode="OBJECT")
    # Cada malla con peso en algún hueso; lo que no tenga, a la cabeza o a la cadera.
    for x in mallas:
        if not x.vertex_groups: al_hueso(x, "Head" if sum((v.co.z for v in x.data.vertices)) / max(1, len(x.data.vertices)) > arm.data.bones["Head"].head_local.z else "pelvis")
    # Ligera
    antes = triangulos(mallas)
    if antes > o["triangulos"]:
        for x in mallas:
            n = triangulos([x])
            if n > 200: bpy.context.view_layer.objects.active = x; m = x.modifiers.new("ligera", "DECIMATE"); m.ratio = max(.01, o["triangulos"] / antes); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier=m.name)
    for i in bpy.data.images:
        if i.size[0] and max(i.size) > o["textura"]: f = o["textura"] / max(i.size); i.scale(max(1, round(i.size[0] * f)), max(1, round(i.size[1] * f)))
    avisos = []
    # Boca: se busca la cara con un rayo desde delante.
    if o["boca"]:
        dg = bpy.context.evaluated_depsgraph_get(); arboles = [BVHTree.FromObject(x, dg) for x in mallas]; cab = arm.data.bones["Head"].head_local
        arriba = max(v.co.z for x in mallas for v in x.data.vertices); hc = arriba - cab.z; z = cab.z + hc * o["boca_alto"]; u = hc / .56; ab, hb = .13 * u * o["boca_ancho"], .02 * u
        def toca(x, z):
            d = [r[0].y for t in arboles for r in [t.ray_cast(Vector((x, -10, z)), Vector((0, 1, 0)))] if r[0]]; return min(d) if d else None
        y = toca(cab.x, z)
        if y is None: avisos.append("No he encontrado la cara para poner la boca")
        else:
            b = bola("boca", (ab, .02 * u, hb), (0, 0, 0), material("boca", o["color_boca"], .8), lados=20, anillos=8); base = [v.co.copy() for v in b.data.vertices]
            curva = lambda x: (lambda t: 0 if t is None or abs(t - y) > .08 * u else t - y)(toca(cab.x + x, z))
            hondo = {round(v.x, 4): curva(v.x) for v in base}
            def en(v, w=1, h=1, r=0, c=0): return Vector((cab.x + v.x * w, y + hondo[round(v.x, 4)] + v.y - .004 * u - (.018 * u * r if v.y < 0 else 0), z + v.z * h - (h - 1) * hb * .32 + c * u * ((v.x / (ab / 2)) ** 2 - .35)))
            formas = {f"viseme_{n}": (w, h, r, 0) for n, (w, h, r) in BOCAS.items()} | {"sonrisa": (1.15, 1, 0, .034), "risa": (1.25, 3.6, 0, .034), "serio": (1, 1, 0, -.026), "sorpresa": (.72, 4.6, .7, 0)}
            for v, p in zip(b.data.vertices, base): v.co = en(p)
            b.shape_key_add(name="Basis")
            for n, (w, h, r, c) in formas.items():
                sk = b.shape_key_add(name=n); sk.value = 0
                for i, p in enumerate(base): sk.data[i].co = en(p, w, h, r, c)
            al_hueso(b, "Head"); mallas.append(b)
    for x in mallas: x.parent = arm; m = x.modifiers.new("esqueleto", "ARMATURE"); m.object = arm
    if traia: avisos.append(f"Traía {traia} movimientos suyos: siguen en el archivo original")
    if not all(f"ball_{l}" in arm.data.bones for l in "lr"): avisos.append("No trae punta del pie")
    bpy.ops.object.select_all(action="DESELECT")
    exportar(os.path.abspath(a[1]), False, export_image_format="WEBP", export_image_quality=82)
    print(json.dumps({"triangulos": triangulos(mallas), "antes": antes, "huesos": len(nombres), "como": como, "avisos": avisos}, ensure_ascii=False))
main()
