# Modelar en 3D
- Hay Blender 4.5 sin pantalla: `blender -b --factory-startup --python-exit-code 1 --python guion.py`. No hay tarjeta gráfica: usa Cycles en CPU con pocas muestras.
- Guarda siempre el guion, el `.blend` y el `.glb` en una carpeta con el nombre del personaje.
- `blender-fotos personaje.glb fotos` hace cuatro fotos (frente, tres cuartos, lado y espalda) y da los datos del modelo. Con un tercer número, en ese fotograma.
- Mira las fotos antes de decir que está hecho y corrige lo que se vea mal. El personaje mira hacia -Y y apoya los pies en Z=0.
