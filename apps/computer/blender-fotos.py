"""Fotos de un modelo 3D para revisarlo: frente, lado, tres cuartos y espalda. Uso: blender-fotos modelo.glb [carpeta] [fotograma]"""
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
if not args:
    sys.exit(__doc__)
model, out = os.path.abspath(args[0]), os.path.abspath(args[1] if len(args) > 1 else ".")
kind = os.path.splitext(model)[1].lower()
if kind == ".blend":
    bpy.ops.wm.open_mainfile(filepath=model, use_scripts=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    load = {".glb": bpy.ops.import_scene.gltf, ".gltf": bpy.ops.import_scene.gltf, ".fbx": bpy.ops.import_scene.fbx, ".obj": bpy.ops.wm.obj_import}.get(kind)
    if not load:
        sys.exit("Solo .glb, .gltf, .fbx, .obj y .blend")
    load(filepath=model)
scene = bpy.context.scene
scene.frame_set(int(args[2]) if len(args) > 2 else scene.frame_start)
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()
points = []
for o in scene.objects:
    if o.type == "MESH" and not o.hide_render and "glTF_not_exported" not in [c.name for c in o.users_collection]:
        e = o.evaluated_get(graph)
        points += [e.matrix_world @ v.co for v in e.data.vertices]
if not points:
    sys.exit("El archivo no tiene ninguna pieza que fotografiar")
low, high = (Vector([f(p[i] for p in points) for i in range(3)]) for f in (min, max))
middle, size = (low + high) / 2, max((high - low).length, 1e-4)
for o in [o for o in scene.objects if o.type in ("CAMERA", "LIGHT")]:
    bpy.data.objects.remove(o)
camera = bpy.data.objects.new("foto", bpy.data.cameras.new("foto"))
camera.data.type, camera.data.ortho_scale, camera.data.clip_end = "ORTHO", size * 1.1, size * 20
sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
sun.data.energy = 3
for o in (camera, sun):
    scene.collection.objects.link(o)
scene.camera = camera
world = scene.world = bpy.data.worlds.new("fondo")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (.75, .78, .82, 1)
r = scene.render
r.engine, scene.cycles.device, scene.cycles.samples = "CYCLES", "CPU", 24
r.resolution_x, r.resolution_y, r.resolution_percentage, r.image_settings.file_format = 720, 720, 100, "PNG"
scene.view_settings.view_transform = "Standard"
os.makedirs(out, exist_ok=True)
base = os.path.splitext(os.path.basename(model))[0]
# En Blender el frente mira hacia -Y.
for name, turn in (("frente", 0), ("tres-cuartos", 40), ("lado", 90), ("espalda", 180)):
    angle = math.radians(turn)
    camera.location = middle + Vector((math.sin(angle), -math.cos(angle), .08)) * size * 3
    camera.rotation_euler = (middle - camera.location).to_track_quat("-Z", "Y").to_euler()
    sun.rotation_euler = (math.radians(50), 0, angle - math.radians(35))
    r.filepath = os.path.join(out, f"{base}-{name}.png")
    bpy.ops.render.render(write_still=True)
    print("foto", r.filepath)
meshes = [o for o in scene.objects if o.type == "MESH"]
print("datos", {"vertices": sum(len(o.data.vertices) for o in meshes), "materiales": len(bpy.data.materials), "huesos": sum(len(a.bones) for a in bpy.data.armatures), "animaciones": [a.name for a in bpy.data.actions], "alto": round(high.z - low.z, 3)})
