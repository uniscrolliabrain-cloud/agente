# El Estudio

Doce herramientas para crear dentro de Agntia Code. Se abre con el botón **+** y **Estudio**. Las usa la persona con botones y Agntia Code con los mismos mandos.

Cómo se usa cada una, qué falta y el inventario están en el repositorio `Agntia-gaming`, carpeta `estudio-creativo`.

## Dónde está

- **Pantalla:** `apps/web/src/workspaces/code-v1/estudio/`
- **Motor:** `apps/server/src/code/estudio/`, dentro del puente de Agntia Code
- **Lo común:** `packages/domain/src/estudio/`. Pinta igual en el móvil y en el archivo que sale
- **Lo que pide llave:** `apps/server/src/estudio-app.ts`. El motor no tiene ninguna

## Encenderlo

Sin estas variables el Estudio no aparece en el menú.

| Variable | Dónde va | Para qué |
|---|---|---|
| `ESTUDIO_ENABLED=1` | Puente de Agntia Code | Enciende el Estudio |
| `ESTUDIO_NAVEGADOR_URL` | Puente | Dirección interna del navegador aislado |
| `ESTUDIO_NAVEGADOR_TOKEN` | Puente y navegador | La llave entre los dos. Al menos 32 letras |
| `ESTUDIO_IA=1` | App | Dibujos, vídeos y canciones (mesa de DJ) con IA por OpenRouter. Cuesta dinero: sin ella salen «En preparación» |
| `NANOGPT_API_KEY` | App | Muñecos 3D, arreglos y vídeos que hablan, por NanoGPT. También vale `NANO_GPT_API_KEY`. Se lee al arrancar la app: hay que reiniciarla en el servidor. El puente tiene que estar construido con el Estudio del 29-12-2026 o posterior |

1. Construir la imagen del puente con `apps/computer/Dockerfile.code-service`. Ya trae FFmpeg y el pintor.
2. Arrancar `apps/worker` en su contenedor, sin claves y sin puertos hacia fuera.
3. Poner las variables y reiniciar el puente.

Para apagarlo, quita `ESTUDIO_ENABLED`. Los proyectos se quedan guardados.

## Dibujar y filmar con IA

La lista de modelos y sus precios está en `packages/domain/src/estudio/ia.ts`. El primero, el más barato, sale puesto.

- **Imagen:** Flux 3 Klein, Muse Image 2, Nano Banana 3 y GPT Image 2.6. En Imagen y en cada plano del Guion.
- **Vídeo:** Grok Imagine y Muse Video 2. En Motion.
- El precio se ve antes de pedirlo. Tope de 5 dólares al día.
- El chat solo puede pedir el dibujo más barato y clips de Grok de hasta 6 segundos.

## Muñecos 3D con IA

En **Personajes → Con IA**. Los modelos y sus precios están en `packages/domain/src/estudio/nano.ts`.

1. **El dibujo.** Una foto, o se dibuja desde una frase, de cuerpo entero y con los brazos separados.
2. **El muñeco.** Idol Max Turbo sale puesto: es el más barato y ya trae huesos. También Hyper3D, TRELLIS 2, tres de Tripo y Meshy. Se pueden comparar varios con el mismo dibujo.
3. **Arreglos de pago.** Poner huesos, aligerar, pintar, dar movimientos y separar en piezas.
4. **Prepararlo, gratis.** Blender (`taller/adapta.py`) le pone nuestros nombres de huesos, su tamaño, los brazos a 45 grados, 15.000 triángulos como mucho y una boca con 15 formas y 4 gestos. El modelo tiene que traer huesos.

En **Actuar**: 17 movimientos, 5 caras, adónde mira, actuaciones en cadena y una voz que mueve la boca. La boca sigue el sonido, no las letras.

En **Motion → Que hable o actúe**: vídeos para cine con LongCat, HeyGen, Kling, OmniHuman, LatentSync, VEED, DreamActor, Wan y Seedance. Son vídeo: no mueven a un muñeco del juego.

- Cada compra dice su precio y pide un sí. El tope de 5 dólares al día cuenta para todo.
- Lo que NanoGPT cobra de verdad queda en Trabajos. En los vídeos el precio de antes es un cálculo.
- Si el catálogo dice que ha subido más de un 25 %, no se pide.
- El chat solo puede pedir el dibujo más barato y muñecos de Idol. Lo demás es del dueño, con el botón.
- Los modelos Hunyuan no están: su licencia no vale en la Unión Europea.
- La llave solo viaja a `nano-gpt.com`. El archivo hecho se baja sin ella.

## Control

El botón **Control** enseña lo que hay en `agntia-gaming`: qué toca hoy, el plan, piezas, movimientos, lo que falta, descargas, recetas, equipo, utensilios y puntos de control. De cada cosa dice quién, dónde, cuándo y cómo. Solo lee. Para cambiar algo, su botón deja escrito el encargo en el chat.

## Reglas que no se saltan

- Solo entra el dueño.
- Un trabajo pesado a la vez. Cada uno apunta su tiempo y su memoria.
- El navegador solo abre webs públicas. Direcciones internas, nunca.
- Un archivo que se está usando no se borra.
- Lo que no funciona se ve como «En preparación».

## Render 3D

Una tarjeta del Estudio, aparte de los proyectos de Agntia Code. No usa IA de pago.

| Pieza | Dónde |
| --- | --- |
| Escena y cambios permitidos | `packages/domain/src/render.ts` |
| Proyectos, permisos y piezas | `apps/server/src/render/estudio.ts` |
| Rutas `/api/render`, chat y procedimientos | `apps/server/src/render/index.ts` |
| Pantalla y visor | `apps/web/src/workspaces/estudio-v1/render/` |
| Motor con Blender | repositorio privado `agntia-render`, en su propio proceso |

- **Una sola escena.** La pantalla y los agentes mandan los mismos cambios, escritos como datos: poner, cambiar, copiar, quitar, luz y cámara. Un agente no manda código ni órdenes. Si un cambio no vale, no se aplica ninguno.
- **Permisos.** Entra quien dirige la empresa y las personas a las que abra la puerta. Un agente empieza en «Nada»; su persona le da «Ver» o «Crear», y solo llega a los proyectos de esa persona. Aprobar, borrar, compartir y cambiar permisos es de personas. Los procedimientos usan `render.ver`, `render.editar` y `render.crear` con el mismo permiso.
- **Piezas.** Se comprueba el sha256 de cada archivo con el recibo del motor antes de guardarlo en Drive, en «Agntia Render / proyecto». Si algo no cuadra, la pieza sale como «No ha salido». Borrar un proyecto no borra lo que hay en Drive.
- **Si la app se reinicia** mientras se hace una pieza, se recoge al volver a abrir el proyecto.
- **Encenderlo.** `AGNTIA_RENDER_URL` (solo `http://127.0.0.1`) y `AGNTIA_RENDER_KEY`. `AGNTIA_RENDER=off` lo apaga. Sin eso se montan escenas, y hacer la pieza contesta que el motor está apagado.
- **Con palabras o con una foto.** Dos modelos del propio servidor, sin IA de pago: Qwen3.5-4B GLB-3D-Coder Q4 (unas palabras) y TripoSR Q8 (una foto). `POST /api/render/:id/encargos` con `pide` o con `foto`, un PNG sin fondo. No tocan la escena: dan una pieza aparte, que pasa por Blender y acaba en Drive como las demás. Los botones solo salen si el motor dice que el modelo está puesto.
- **La foto se recorta en el móvil** (`recorta.ts`), antes de mandarla: se ve cómo queda y se toca lo que sobre. Hace falta un fondo liso.
- **De una en una.** El motor tiene una sola cola: nunca trabajan a la vez un modelo y Blender. Con palabras tarda unos 20 minutos y no siempre acierta; el encargo se pasa antes al inglés con un modelo del mismo servidor; con foto, unos 5. Si no hay memoria libre, espera.
- **Lo que escribe el modelo no toca la app.** Su código corre en una caja del servidor sin red, sin llaves y con tope de memoria y tiempo. De ahí solo sale un GLB.
- **Los agentes** lo piden con `render_pedir`, con el permiso «Crear».
- **Sin conectar:** Kaggle y Colab. El motor los anuncia como no conectados y rechaza los encargos para ellos.
- **Blender con GPU** (solo el fundador, en «Dónde se hacen»). No pasa por el motor ni por su cola: Agntia Code maneja un Blender abierto en otra máquina.
  - La app da una orden con una clave de un solo uso, que dura 20 minutos. Se pega en un cuaderno de Kaggle o en la terminal de una máquina Linux alquilada. Baja [`maquina.py`](../../apps/web/public/gpu/maquina.py), que instala Blender y [MCP for Blender](https://github.com/ahujasid/mcp-for-blender), con versión y huella fijas.
  - La máquina llama siempre; nadie entra en ella y no se abre ningún puerto. La cola está en `apps/server/src/code/gpu.ts` y la puerta en `apps/server/src/gpu.ts` (`/api/gpu` para la persona, `/api/gpu-maquina` para la máquina).
  - Agntia Code ve las herramientas `get_scene_info`, `execute_blender_code`, `look` y `guardar_en_drive` solo mientras la máquina está lista. Las que llaman a servicios de pago no pasan.
  - El código corre en esa máquina, en el modo seguro de MCP for Blender, sin las llaves que tenga la máquina. El modo seguro es un freno, no una caja cerrada: no pongas nada tuyo en ella.
  - Colab sin pagar prohíbe manejarlo desde fuera ([sus normas](https://research.google.com/colaboratory/faq.html)): no se ofrece en la pantalla.
  - Lo hecho va a «Agntia Render / Blender en GPU». Se guarda también al desconectar, a las 6 horas o tras 2 horas sin uso. A los 30 minutos sin uso llega un aviso. Nada de esto apaga una máquina alquilada: se apaga en su web.
  - Con la máquina conectada, un encargo de Agntia Code puede durar 90 minutos, y cada orden 25.
