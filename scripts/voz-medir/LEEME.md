# Medir la voz propia

Pruebas sueltas del 25 de diciembre de 2026 con las que se midieron la voz y el dictado de [infra/servidor/voz](../../infra/servidor/voz/LICENCIAS.md). Se guardan como estaban: **no forman parte de la app ni de las pruebas automáticas**.

- `muestras/`: la misma frase dicha por 22 voces, para escucharlas y elegir. Voz sintética de Pocket TTS (Kyutai). Las licencias y a quién citar, en el enlace de arriba.
- `pruebas/`: los programas, el audio de prueba `es16.wav` (del modelo Parakeet, de NVIDIA) y `voces.json`, con lo medido: voz, segundos, volumen y silencio al principio y al final en milisegundos.

Los de Python necesitan los modelos instalados con `infra/servidor/voz/instalar.sh` y la voz escuchando en el puerto 8931 (8932 en `cortas.py`). `voces.py` y `cortas.py` se lanzan desde la carpeta que contiene `modelos/`, y `voces.py` escribe en `../muestras` en WAV; aquí están en OGG para que pesen menos.
