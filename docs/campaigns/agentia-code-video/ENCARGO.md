# Encargo: ver a Agentia Code editar el vídeo

Instrucción temporal. No es manual canónico.
Para ejecutarlo entero y sin paradas, seguir [CAMPANA-FREEBUFF.md](CAMPANA-FREEBUFF.md), que manda si hay diferencias.
Preparado el 2026-12-25 leyendo `agente` en `33bf31375` y `agntia-video` en `37d740e`. Lo marcado **[comprobar]** no se ha verificado.

## 1. Qué quiere el fundador

Pedir un cambio por el chat y **ver cómo se edita el vídeo, como si lo hiciera una persona**: el cabezal va al punto, el trozo se corta y desaparece, los subtítulos aparecen uno a uno. Todo en el móvil, bajo el chat.

Ejemplo de aceptación: «quita los silencios y ponle subtítulos». Se ven los cortes caer de uno en uno, después los subtítulos creándose sobre la pista y sobre la imagen, y al final una barra resume lo hecho con **Aplicar** y **Deshacer**.

## 2. Diseño

La imagen de referencia la aporta el fundador en su sesión. **No subirla al repositorio: es público y sale su cara.**

De arriba abajo:

1. **Chat:** burbujas blancas con el logotipo y la hora, fondo claro con un toque violeta. Campo de texto como el actual.
2. **Cabecera del panel** oscuro: tirador, icono, nombre del montaje, duración en una pastilla y X redonda.
3. **Reproductor** con barra de progreso en degradado de violeta a dorado.
4. **Regla de tiempo** y **cabezal** violeta que cruza todas las pistas.
5. **Tres pistas** con su nombre fijo a la izquierda:
   - **Vídeo:** fotogramas repetidos, corte seleccionado con borde violeta y número.
   - **Audio:** forma de onda violeta.
   - **Subtítulos:** bloques dorados con su texto.
   - Si hay música, una cuarta pista, solo entonces.
6. **Barra del agente:** logotipo, qué ha hecho, dato real, **Aplicar** (degradado) y **Deshacer**.
7. **Botones:** Subir, Ver, Deshacer y **Exportar** en degradado.

Cambios respecto a la pantalla actual y ajustes sobre la imagen:

- La tira actual estira un solo fotograma y sale una camisa ampliada. Repetir fotogramas con su proporción correcta.
- La lista de archivos (A1…) y los pasos escritos salen de la vista principal: archivos dentro de «Subir», historial al tocar la barra del agente.
- «Deshacer» aparece dos veces en la imagen. Con la barra del agente visible, la suya deshace **todo el encargo**; el botón de abajo deshace **el último paso**. Si no cabe o confunde, ocultar el de abajo mientras se ve la barra.
- Las pistas se desplazan en horizontal, con pellizco para ampliar. Con el panel pequeño se prioriza reproductor y pista de vídeo; el resto se alcanza desplazando.
- Texto legible: 11 px como mínimo y zonas táctiles de 44 px. Comprobar el contraste del texto sobre dorado.
- Reutilizar los colores y componentes de la marca que ya existan. Respetar `prefers-reduced-motion`.

## 3. Qué hay y qué falta

| Pieza | Hoy | Falta |
|---|---|---|
| Panel | `VideoPanel.tsx`, `useCodeVideo.ts`, `code-video.css` | Pistas, regla, cabezal, barra del agente |
| Reproductor | Descarga el MP4 generado entero | Reproducir el montaje sin generarlo |
| Pasos del agente | Frases en memoria (`VideoControl.activity`), se pierden al reiniciar | Cambios reales guardados y reproducibles |
| Deshacer | Último cambio, 20 pasos | Deshacer un encargo completo |
| Transcripción | El motor la hace con Gemini (`/analyze`) | El agente de Code no tiene herramienta para pedirla |
| Tiempo por palabra | No existe | Necesario para subtítulos naturales |
| Estilo de subtítulos | SRT quemado, aspecto básico | Fuente, color, posición, palabra resaltada |
| Forma de onda | No existe para el panel | Picos calculados una vez y guardados |

## 4. Reglas

- Leer `AGENTS.md` de cada repositorio. En `agente`, salir de `antesala` actualizada y abrir PR **hacia `antesala`**, nunca a `main`.
- El motor vive en `agntia-video`. Sus cambios deben ser compatibles con el panel ya publicado: publicar primero el motor y después el panel.
- Pedir permiso antes de tocar claves, servicios o el servidor, y antes de borrar datos.
- No simular nada: lo que se ve son cambios que el motor ha aceptado. Una animación nunca puede enseñar un corte que no existe.
- No añadir otro editor ni otro motor. Consultar primero si algo de las ramas `campaign/cinematic-clip-intelligence` y `campaign/procedural-convergence` del motor sirve; no fusionarlas enteras.

## 5. Fase A: base sólida

1. **Borrar:** montajes completos, con confirmación, y vistas previas antiguas de forma automática (conservar la última vista previa y todas las exportaciones). Hoy no se borra nada y con menos de 5 GB libres se rechazan subidas. Nunca borrar originales sin que el fundador lo pida.
2. **No descargar dos veces:** al exportar, el panel baja el vídeo final para mostrarlo y otra vez al guardar. Mostrar la vista ligera y bajar el final solo al pulsar Guardar.
3. **Subida que sobrevive al cierre:** guardar el identificador de la subida y, al elegir el mismo archivo (nombre, tamaño y fecha), continuar.
4. **Cifras verdaderas:** en la captura del fundador el agente dice «9 segundos» y el panel marca 0:02. Reproducirlo: puede venir de antes del arreglo `1646ef952`. Tras cada cambio, la duración que diga el agente debe ser la que devuelve el motor.

**Hecho cuando:** se borra un montaje, Guardar no repite descarga y el chat y el panel dicen la misma duración.

## 6. Fase B: reproductor instantáneo y pistas

**Motor**
- Copia ligera de cada archivo para el navegador (unos 480 px, fotogramas clave frecuentes, H.264/AAC), creada en segundo plano tras subir.
- Picos de audio por archivo y tiras de fotogramas en una sola imagen, para no lanzar un proceso por miniatura.
- Todo guardado junto al archivo y borrado con él.

**Acceso al vídeo**
- Una etiqueta `<video>` no puede mandar la cabecera de sesión; por eso hoy se descarga entero. Usar una cookie de corta duración, `HttpOnly`, `Secure`, `SameSite=Strict` y limitada a la ruta de vídeo, emitida tras `isFounder`. Volver a comprobar el permiso en cada petición. No poner claves en la dirección. Admitir `Range` y ampliar la lista cerrada de rutas de `app.ts` y `bridge.ts` solo para esto.

**Panel**
- Reproduce los cortes en orden saltando entre archivos ligeros. Dos elementos `<video>` alternos, con el siguiente ya preparado, para que no haya parón.
- Sonido desde el archivo de voz correcto cuando un corte usa `audio_id` y `audio_start`.
- El cabezal, la barra y las pistas comparten un único reloj, el del montaje.
- Subtítulos dibujados encima.
- Se edita también con el dedo: tocar un corte, recortar por los bordes, partir y borrar. Con `revision`; si hay conflicto, recargar y avisar, sin pisar lo del agente.
- Limpieza de voz, mezcla con música y otros efectos que solo aplique FFmpeg no se oirán en directo: indicarlo y mantener **Ver** para la vista fiel.

**Hecho cuando:** en el móvil, un cambio se reproduce en menos de un segundo sin generar vídeo, y los cortes coinciden con la exportación con un margen de un fotograma.

## 7. Fase C: ver los pasos

**Registro de cambios en el motor.** Cada edición guarda: identificador, encargo al que pertenece, autor (agente o persona), revisión anterior y nueva, hora, y la lista de pasos: `cortar`, `quitar`, `mover`, `recortar`, `añadir subtítulo`, `cambiar ajuste`, con sus tiempos.

- Los pasos los **calcula el servidor** comparando el montaje anterior y el nuevo. Así son ciertos aunque el agente cambie todo de una vez, y no cuestan tokens.
- Las herramientas actuales no cambian. El puente añade el identificador de la ejecución como encargo.
- Se conservan al reiniciar. Si el panel estaba cerrado, al abrir muestra el resultado y permite **volver a ver**, sin obligar.

**Reproducción en el panel**
- Por paso: el cabezal viaja al punto, se ilumina el trozo, se corta y se cierra el hueco. Una etiqueta junto al cabezal dice qué hace.
- Unos 600 ms por paso. Con muchos, acelerar para no pasar de unos 12 segundos: los primeros se ven enteros y el resto en ráfaga con contador («24 silencios»).
- Controles: pausa, saltar al final y repetir. Tocar el montaje salta al estado real.
- El encargo sigue avanzando aunque la animación vaya por detrás; mostrarlo si hay retraso.
- **Parar** detiene al agente, no solo la animación.

**Aplicar y Deshacer**
- Los cambios ya están en el montaje al verlos. **Aplicar** significa «me vale»: cierra la barra. Mandar otro mensaje también lo da por bueno. No bloquea ni ejecuta nada.
- **Deshacer** devuelve el montaje a como estaba antes del encargo, en una sola operación. Si después ha editado el fundador, avisar antes de perder sus cambios.
- El dato de la barra («9 segundos») sale del motor: duración final o tiempo quitado, diciendo cuál.

**Hecho cuando:** «quita los silencios» se ve corte a corte, el resultado animado es idéntico al guardado y un toque lo deshace entero.

## 8. Fase D: subtítulos en directo

1. **Transcribir con tiempo por palabra.** Comparar con un vídeo real del fundador una opción local (por ejemplo, faster-whisper) y una por API. Medir precisión en español, duración del proceso en ese servidor y coste, y proponer una. No fiarse de los tiempos por palabra de un modelo generalista sin medirlos.
2. **Herramienta nueva para el agente:** `captions`, que transcribe si hace falta, agrupa en frases cortas y las coloca. Hoy el agente no puede pedir la transcripción.
3. Agrupar en bloques de 1 a 7 palabras, cortando en pausas y puntuación, sin tapar la cara cuando se sepa dónde está.
4. **Se guardan por tandas** según avanza la transcripción, y el panel los pinta al llegar: aparece el bloque en la pista y el texto sobre la imagen.
5. **Tiempos ligados al archivo original**, no solo al montaje: hoy un recorte borra los subtítulos porque sus tiempos dejan de valer. Al cortar, deben moverse o desaparecer con su trozo, conservando las correcciones.
6. **Corregir tocando** el bloque: texto, inicio y final. La corrección del fundador no la sobrescribe el agente.
7. **Estilos:** tres plantillas de marca (limpia, destacada, palabra a palabra), con color, tamaño y posición. Exportar con ASS en lugar de SRT para conservarlos; seguir ofreciendo el SRT.
8. La fuente debe estar instalada en la imagen del motor, que hoy solo lleva DejaVu, para que el panel y la exportación coincidan.

**Hecho cuando:** los subtítulos aparecen de forma progresiva, sobreviven a un recorte, se corrige uno a mano y la exportación se ve como el panel.

## 9. Fase E: más capacidades

Una a una, y solo las que se vean igual en el panel y en la exportación: títulos, zoom suave, transiciones, imágenes encima, velocidad y color. Cada una necesita datos en `Plan`, efecto en FFmpeg, versión en el panel, paso visible y herramienta.

Aparte, que el agente reciba fotogramas para entender la imagen. Requiere un modelo que admita imágenes **[comprobar en el catálogo]** y permiso del fundador, porque salen hacia un proveedor externo.

## 10. Contratos

- `Plan` y `Settings` rechazan campos desconocidos (`StrictModel`). Los nuevos son opcionales y con valor por defecto; los montajes guardados deben seguir abriendo.
- Actualizar a la vez `agntia/models.py`, `typescript/types.ts` y los tipos de `video-control.ts` y `CodeVideo.ts`.
- El límite de concurrencia del servidor importa: copias ligeras, picos y transcripción van en cola y no deben retrasar una exportación ni al resto de la app.

## 11. Pruebas

- Motor: pasos calculados frente a montajes antes y después, deshacer un encargo, conflicto de revisión, subtítulos tras recortar, montaje antiguo y borrado.
- Panel: reloj único, saltos entre cortes, muchos pasos, pausa, panel cerrado y vuelto a abrir.
- Comparar fotogramas del panel y de la exportación en los puntos de corte y con subtítulos.
- Acceso: sin sesión, otra persona, otra empresa, cookie caducada y archivo de otro montaje.
- Navegador a 360 y 412 px de ancho, y **móvil real** antes de dar cada fase por terminada.
- Informar de PASS, FAIL o NOT_RUN. Un agente simulado no cuenta como prueba con el modelo real.

## 12. Decisiones del fundador

Si no dice otra cosa, se aplica la propuesta:

| Decisión | Propuesta |
|---|---|
| Nombre en la barra | «Agentia Code», que es quien edita. En la imagen pone LAIA |
| Significado de Aplicar | «Me vale»; el cambio ya está hecho y se puede deshacer |
| Ritmo | Unos 600 ms por paso, 12 segundos como máximo |
| Transcripción | Local si es precisa y no tarda demasiado; si no, por API |
