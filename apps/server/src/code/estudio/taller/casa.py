"""Piezas comunes del estudio para Blender 4.5: bloques redondeados, materiales, puntos, esqueleto y exportar.
En Blender el muñeco mira a -Y, pisa en Z=0 y su izquierda es +X. En el GLB queda mirando a +Z."""
import json, math, os, sys
import bpy, bmesh
from mathutils import Matrix, Vector, Quaternion

def argumentos():
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

def material(nombre, color, rugoso=.75, metal=0.0, brillo=0.0):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    h = color.lstrip("#"); rgb = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb]
    b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Base Color"].default_value = (*lin, 1); b["Roughness"].default_value = rugoso; b["Metallic"].default_value = metal
    if brillo: b["Emission Color"].default_value = (*lin, 1); b["Emission Strength"].default_value = brillo
    m.diffuse_color = (*lin, 1)
    return m

def _objeto(nombre, bm, mat, suave=True):
    malla = bpy.data.meshes.new(nombre); bm.to_mesh(malla); bm.free()
    malla.materials.append(mat)
    for p in malla.polygons: p.use_smooth = suave
    o = bpy.data.objects.new(nombre, malla); bpy.context.scene.collection.objects.link(o)
    return o

def _lugar(bm, centro, giro):
    r = Matrix.Identity(4)
    for eje, g in zip("XYZ", giro): r = Matrix.Rotation(math.radians(g), 4, eje) @ r
    bm.transform(Matrix.Translation(centro) @ r)

def bloque(nombre, medidas, centro, mat, redondeo=.05, giro=(0, 0, 0), cortes=3, afilar=1.0):
    """Caja con cantos redondos. `afilar` estrecha la parte de abajo (1 = recta)."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = afilar if v.co.z < 0 else 1
        v.co = Vector((v.co.x * medidas[0] * k, v.co.y * medidas[1] * k, v.co.z * medidas[2]))
    tope = min(medidas) * .49 * min(1, afilar)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(redondeo, tope), segments=max(1, cortes), profile=.5, affect="EDGES", clamp_overlap=True)
    _lugar(bm, centro, giro); return _objeto(nombre, bm, mat)

def bola(nombre, medidas, centro, mat, giro=(0, 0, 0), lados=12, anillos=8):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=lados, v_segments=anillos, radius=.5)
    bm.transform(Matrix.Diagonal((*medidas, 1))); _lugar(bm, centro, giro); return _objeto(nombre, bm, mat)

def tubo(nombre, a, b, grosor, mat, lados=12, punta=None):
    a, b = Vector(a), Vector(b); d = b - a
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=grosor / 2, radius2=(punta or grosor) / 2, depth=d.length)
    bm.transform(Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4())
    o = _objeto(nombre, bm, mat)
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o

def rueda(nombre, centro, diametro, ancho, goma, llanta, lados=20):
    """Rueda con el eje a lo largo de X y su origen en el centro: gira en X."""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=diametro / 2, radius2=diametro / 2, depth=ancho)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5], offset=min(ancho, diametro) * .22, segments=2, affect="EDGES")
    bm.transform(Matrix.Rotation(math.pi / 2, 4, "Y")); a = _objeto(nombre, bm, goma)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=diametro * .3, radius2=diametro * .3, depth=ancho * 1.08)
    bm.transform(Matrix.Rotation(math.pi / 2, 4, "Y")); o = unir([a, _objeto(nombre + "-llanta", bm, llanta)], nombre)
    o.location = centro; return o

def anillo(nombre, centro, diametro, grosor, mat, lados=28, corte=8):
    """Aro con el eje en X (rueda de bici, tambor de lavadora)."""
    bpy.ops.mesh.primitive_torus_add(major_radius=diametro / 2 - grosor / 2, minor_radius=grosor / 2, major_segments=lados, minor_segments=corte, rotation=(0, math.pi / 2, 0))
    o = bpy.context.object; o.name = o.data.name = nombre; o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); o.location = centro; return o

def unir(objetos, nombre):
    objetos = [o for o in objetos if o]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos: o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    if len(objetos) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = nombre; return o

def eje(o, punto):
    """Lleva el origen de la pieza a su eje de giro."""
    p = Vector(punto) - o.location; o.data.transform(Matrix.Translation(-p)); o.location = Vector(punto); return o

def punto(nombre, sitio, padre=None):
    """Punto con nombre: asiento, mano_izq, camara…"""
    e = bpy.data.objects.new(nombre, None); e.empty_display_size = .06; e.location = sitio
    bpy.context.scene.collection.objects.link(e)
    if padre: colgar(e, padre)
    return e

def colgar(hijo, padre):
    bpy.context.view_layer.update(); m = hijo.matrix_world.copy(); hijo.parent = padre
    hijo.matrix_parent_inverse = padre.matrix_world.inverted(); hijo.matrix_world = m

# ───────── Esqueleto de la casa. Mismos nombres que la biblioteca de Quaternius que ya está en el servidor.
PADRES = {"root": None, "pelvis": "root", "spine_01": "pelvis", "spine_02": "spine_01", "spine_03": "spine_02", "neck_01": "spine_03", "Head": "neck_01"}
for _l in "lr":
    PADRES |= {f"clavicle_{_l}": "spine_03", f"upperarm_{_l}": f"clavicle_{_l}", f"lowerarm_{_l}": f"upperarm_{_l}", f"hand_{_l}": f"lowerarm_{_l}",
               f"thigh_{_l}": "pelvis", f"calf_{_l}": f"thigh_{_l}", f"foot_{_l}": f"calf_{_l}", f"ball_{_l}": f"foot_{_l}"}

def esqueleto(sitios, puntas):
    d = bpy.data.armatures.new("esqueleto"); a = bpy.data.objects.new("esqueleto", d)
    bpy.context.scene.collection.objects.link(a); bpy.context.view_layer.objects.active = a
    bpy.ops.object.mode_set(mode="EDIT")
    for n, p in PADRES.items():
        b = d.edit_bones.new(n); b.head = sitios[n]; b.tail = puntas[n]
        if p: b.parent = d.edit_bones[p]
    bpy.ops.object.mode_set(mode="OBJECT"); return a

def al_hueso(o, *huesos):
    """Pega la pieza a un hueso, o a varios con su peso: al_hueso(o, ("spine_01", .5), ("pelvis", .5))."""
    for h in huesos:
        n, peso = h if isinstance(h, tuple) else (h, 1.0)
        o.vertex_groups.new(name=n).add(range(len(o.data.vertices)), peso, "REPLACE")
    return o

def triangulos(objetos=None):
    return sum(len(p.vertices) - 2 for o in (objetos or bpy.context.scene.objects) if o.type == "MESH" for p in o.data.polygons)

def exportar(ruta, animacion=False, **mas):
    os.makedirs(os.path.dirname(os.path.abspath(ruta)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=ruta, export_format="GLB", export_yup=True, export_animations=animacion, export_morph=True, export_morph_normal=False, export_extras=True, export_def_bones=False, **mas)

def foto(ruta, mirar, desde, lente=50, tam=(540, 675), muestras=16, fondo=(.83, .81, .89)):
    s = bpy.context.scene
    c = bpy.data.objects.get("_camara")
    if not c:
        c = bpy.data.objects.new("_camara", bpy.data.cameras.new("_camara")); s.collection.objects.link(c)
        for n, e, g, col in (("_sol", 3.2, (48, 0, 35), (1, .96, .9)), ("_relleno", 1.1, (60, 0, -70), (.8, .87, 1))):
            l = bpy.data.objects.new(n, bpy.data.lights.new(n, "SUN")); l.data.energy, l.data.color, l.data.angle = e, col, .15
            l.rotation_euler = [math.radians(x) for x in g]; s.collection.objects.link(l)
        w = s.world = bpy.data.worlds.new("_fondo"); w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*fondo, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
        s.render.engine, s.cycles.device, s.cycles.use_denoising = "CYCLES", "CPU", True
        s.view_settings.view_transform = "Standard"; s.render.image_settings.file_format = "PNG"
    c.data.lens = lente; c.location = desde; c.rotation_euler = (Vector(mirar) - Vector(desde)).to_track_quat("-Z", "Y").to_euler()
    s.camera, s.cycles.samples = c, muestras; s.render.resolution_x, s.render.resolution_y = tam
    s.render.filepath = os.path.abspath(ruta); os.makedirs(os.path.dirname(s.render.filepath), exist_ok=True); bpy.ops.render.render(write_still=True)

def hoja(fotos, ruta, columnas=4):
    """Junta fotos en una sola hoja, para mirarlas de una vez."""
    import numpy as np
    im = []
    for f in fotos:
        i = bpy.data.images.load(f); a = np.empty(i.size[0] * i.size[1] * 4, dtype=np.float32); i.pixels.foreach_get(a)
        im.append(a.reshape(i.size[1], i.size[0], 4)[::-1])
    h, w = im[0].shape[:2]; filas = math.ceil(len(im) / columnas); t = np.ones((filas * h, columnas * w, 4), dtype=np.float32)
    for n, a in enumerate(im): y, x = divmod(n, columnas); t[y*h:(y+1)*h, x*w:(x+1)*w] = a
    o = bpy.data.images.new("hoja", columnas * w, filas * h); o.pixels.foreach_set(t[::-1].ravel()); o.filepath_raw = os.path.abspath(ruta); o.file_format = "PNG"; o.save()
