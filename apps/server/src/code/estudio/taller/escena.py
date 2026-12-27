"""Foto de una escena del Estudio con Blender, sin pantalla y sin gráfica.
Uso: blender -b --disable-autoexec -P escena.py -- escena.json salida.png"""
import json, math, sys
import bpy
from mathutils import Matrix, Vector

e = json.load(open(sys.argv[sys.argv.index("--") + 1], encoding="utf8")); sale = sys.argv[sys.argv.index("--") + 2]
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
def lin(h): return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))]
# En la pantalla Y es arriba; en Blender lo es Z.
EJES = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def punto(v): return EJES @ Vector(v)
def sitio(p):
    g = [math.radians(x) for x in p["giro"]]
    r = Matrix.Rotation(g[2], 4, "Z") @ Matrix.Rotation(g[1], 4, "Y") @ Matrix.Rotation(g[0], 4, "X")
    return EJES @ Matrix.Translation(p["pos"]) @ r @ Matrix.Diagonal((*p["escala"], 1)) @ EJES.inverted()
def mira(o, de, a): o.location = punto(de); o.rotation_euler = (punto(a) - punto(de)).to_track_quat("-Z", "Y").to_euler()

for p in e["piezas"]:
    antes = set(bpy.data.objects); M = sitio(p)
    if p.get("ruta"):
        bpy.ops.import_scene.gltf(filepath=p["ruta"])
        for o in set(bpy.data.objects) - antes:
            if o.name.startswith("Icosphere") and not o.data.materials: bpy.data.objects.remove(o); continue
            if o.parent is None: o.matrix_world = M @ o.matrix_world
    else:
        f = p["forma"]
        if f == "cubo": bpy.ops.mesh.primitive_cube_add(size=1)
        elif f == "esfera": bpy.ops.mesh.primitive_uv_sphere_add(radius=.5, segments=48, ring_count=24); bpy.ops.object.shade_smooth()
        elif f == "cilindro": bpy.ops.mesh.primitive_cylinder_add(radius=.5, depth=1, vertices=48)
        else: bpy.ops.mesh.primitive_plane_add(size=1)
        o = bpy.context.object; o.matrix_world = M; m = bpy.data.materials.new(p["nombre"]); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"].inputs; b["Base Color"].default_value = (*lin(p["color"]), 1); b["Roughness"].default_value = .6; o.data.materials.append(m)
for l in e["luces"]:
    sol = l["tipo"] == "sol"; d = bpy.data.lights.new("luz", "SUN" if sol else "POINT"); d.color = lin(l["color"]); d.energy = l["fuerza"] * (3 if sol else 120)
    if sol: d.angle = math.radians(4)
    else: d.shadow_soft_size = .3
    o = bpy.data.objects.new("luz", d); s.collection.objects.link(o); mira(o, l["pos"], (0, 0, 0))
c = bpy.data.cameras.new("camara"); c.sensor_fit = "VERTICAL"; c.angle = math.radians(e["camara"]["angulo"]); o = bpy.data.objects.new("camara", c); s.collection.objects.link(o); mira(o, e["camara"]["pos"], e["camara"]["mira"]); s.camera = o
s.world = bpy.data.worlds.new("mundo"); s.world.use_nodes = True; w = s.world.node_tree; n = w.nodes["Background"].inputs; n[0].default_value = (*lin(e["fondo"]), 1); n[1].default_value = .6
r = s.render; r.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = e["muestras"]; s.cycles.use_denoising = True; r.threads_mode = "FIXED"; r.threads = 3
r.resolution_x, r.resolution_y = e["ancho"], e["alto"]; r.image_settings.file_format = "PNG"; r.filepath = sale; s.view_settings.view_transform = "Standard"
bpy.ops.render.render(write_still=True)
