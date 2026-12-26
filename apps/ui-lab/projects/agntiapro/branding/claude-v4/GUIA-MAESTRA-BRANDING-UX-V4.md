# AgntiaPro: Guía Maestra de Branding y UX V4

**Vigente desde el 20-12-2026.** Sustituye a la V2 y la V3 en estilo visual; esas guías se conservan como historia.
Referencias visuales: `docs/manual/ux-estilo/referencias/` (33 capturas y mockups aprobados por el responsable). Análisis detallado: `docs/manual/ux-estilo/01-SISTEMA.md`.
Contexto: herramienta privada en desarrollo (dogfooding en el móvil del responsable). Prioridad: estética que guste y pantallas que funcionen, una a una y validadas por el responsable.

## 1. ADN
- **Calma ejecutiva:** blanco con aire, una onda lavanda suave y un solo foco por pantalla.
- **Ciruela, morado y oro.** El ciruela para el texto, el morado para la marca y el oro para la decisión. El morado nunca satura: si una pantalla «se pasa de morado», se baja a lavanda.
- **El agente propone y la persona decide.** Cada pantalla de trabajo termina con dos acciones: secundaria lavanda y principal dorada.
- **Evidencia visible:** las líneas de tiempo con ✓ y ⏱ cuentan lo que pasó; las cifras salen de datos reales.

## 2. Tokens canónicos
Mismos nombres `--ag-*` que hoy (`apps/web/src/design-system/agntia-tokens.css` y `apps/ui-lab/src/design-system/agntia-tokens.css`); **cambian los valores** y se añaden los nuevos.

| Token | V2 | **V4** | Uso |
|---|---|---|---|
| `--ag-paper` | #fdfcfe | **#ffffff** | fondo de la app |
| `--ag-surface` | #ffffff | #ffffff | tarjetas |
| `--ag-soft` | #f5f3f9 | **#f6f3fb** | secundarios, notas y burbuja del usuario |
| `--ag-ink` | #242421 | **#2a1638** | texto y títulos (ciruela) |
| `--ag-muted` | #6e6c66 | **#857f88** | texto secundario (gris cálido) |
| `--ag-line` | #eae6f0 | **#ebe4f3** | bordes de 1 px |
| `--ag-violet` | #6550dd | **#7a3fd0** | marca, enlaces y estado en proceso |
| `--ag-lilac` | #f0ecfc | **#efe8f8** | botón secundario, activo del menú y chips |
| `--ag-gold` | #b49665 | **#c9a13a** | acento dorado (CTA, activo y bandas) |
| `--ag-gold-deep` | — | **#b8862a** | extremo del degradado del CTA |
| `--ag-gold-soft` | — | **#fbf0c9** | banda de estado y banda económica |
| `--ag-ok` | — | **#22a55e** / fondo `#e7f6ec` | ✓ y en línea |
| `--ag-warn` | — | **#d9a514** / fondo `#fcf1cf` | ⏱, pendiente y aviso |
| `--ag-off` | — | **#9a96a0** / fondo `#eeeeee` | sin respuesta o fuera de turno |
| `--ag-danger` | — | **#f06a5f** | colgar e irreversibles |
| `--ag-wave` | — | **linear-gradient(#f1ecf9, transparent)** | onda de cabecera y de pie |
| `--ag-glass` | — | **rgba(255,255,255,.72) + blur(16px)** | cabeceras flotantes y barra de llamada |
| `--ag-brand-grad` | — | **#7a3fd0 → #e9c08e** | solo el logo, los avatares y el botón circular del compositor |

## 3. Tipografía
- **Manrope** (ya cargada): toda la interfaz. Títulos de pantalla de 28 px/700, saludos y KPIs de 40 px/700 con cifras tabulares, cuerpo de 16–17 px/400 con interlineado de 1,5, etiquetas de 13–14 px y versalitas de 12 px con tracking .14em («EN DIRECTO», «PESTAÑAS»).
- **Fraunces** (ya cargada): solo como acento editorial, en las iniciales de los avatares, las cabeceras «Agntia News» o «Laia» y los títulos de las hojas («Compartir en»).

## 4. Geometría y profundidad
- Radios: píldora de 999 px (botones, chips y compositor), 24 px (tarjetas principales y modales), 16 px (filas, ítems del menú y miniaturas) y 10 px (casillas OTP).
- Sombra única suave: `0 8px 24px rgba(42,22,56,.06)`. Sin sombras duras ni bordes gruesos.
- Espaciado de base 4: márgenes de pantalla de 24 px, separación entre tarjetas de 16 px y padding de tarjeta de 20–24 px.

## 5. Componentes canónicos
1. **Botones:**
   - Primario: degradado dorado, texto blanco 600 y 52 px de alto.
   - Secundario: `--ag-lilac` con texto ciruela.
   - Terciario: texto morado.
   - Destructivo: coral.
   - Siempre en pareja secundario + primario al pie de las pantallas de trabajo.
2. **Cabecera de app:** «‹», el logo, el título de 28 px, el subtítulo «Actor · área · momento» y «⋮». Va sobre la onda lavanda.
3. **Tarjeta con banda:** banda dorada suave con icono en círculo blanco y chip de referencia; debajo, filas clave–valor y la fila total de 40 px.
4. **Línea de tiempo de evidencias:** ✓ verde unido por un trazo lavanda de 2 px, ⏱ ámbar y hora opcional en gris.
5. **Nota del agente:** tarjeta lavanda con el avatar o icono del agente («LAIA hizo el seguimiento…»).
6. **KPI:** 3 cifras con divisores verticales y una banda dorada suave con el resultado económico.
7. **Chip de estado:** punto de color sobre fondo suave (ok, warn, info lavanda y off).
8. **Ficha de persona o empleado:** avatar (logo o inicial en Fraunces), nombre, rol y una línea de estado con punto.
9. **Compositor:** píldora con «+», el placeholder, 🎙 y un botón circular con `--ag-brand-grad` (enviar, voz o detener).
10. **Barra inferior:** Inicio · Apps · LAIA (logo central) · Mensajes · Tareas. El activo va en ciruela 600; el resto, en `--ag-muted`.
11. **Menú lateral:**
    - «PESTAÑAS» (reordenables), «MÁS» y **«CHATS PARALELOS»**.
    - Pie fijo con ⚙ · Buscar · ✎ Nuevo chat (dorado).
    - El activo va con fondo `--ag-lilac` y radio de 16 px.
12. **Chat:**
    - El mensaje del usuario va como tarjeta lavanda; la respuesta, como texto corrido sin burbuja.
    - Pasos de herramienta en una lista compacta gris, y «Pensando ···» en morado.
    - Los errores van en una tarjeta con «Reintentar», nunca como texto del asistente.
13. **Solicitud de permiso:** avatar con anillo dorado, la píldora «🔒 esperando permiso», la ficha del objeto, la lista de verificación y Denegar/Permitir.
14. **Contenidos (News, Reels, Cursos y Formación):** chips de filtro (activo dorado), tarjeta héroe con ondas morado-dorado y miniaturas de radio 16.

## 6. Iconografía e ilustración
- Iconos de línea de 1,75 px a 24 px (el set actual), en ciruela o `--ag-muted`. Los iconos de estado van en un círculo de 40 px con fondo semántico suave.
- Única ilustración decorativa: **ondas fluidas morado-dorado** sobre lavanda (héroes y miniaturas). Nada de fotos de stock genéricas en la interfaz de trabajo.

## 7. Motion
- Entrada de pantalla: fundido más un desplazamiento de 8 px en 220 ms con `cubic-bezier(.2,.8,.2,1)`. Las listas entran en cascada con 30 ms entre elementos y un máximo de 8.
- Estados en vivo: pulso suave del punto verde y ondas concéntricas del avatar en la llamada.
- Respetar `prefers-reduced-motion`: sin desplazamientos ni pulsos.

## 8. Método de trabajo (vigente)
1. **Una pantalla cada vez.** Se aplica, se despliega en dev, el responsable valida en su móvil y después va la siguiente.
2. Orden:
   - Tokens globales.
   - Barra inferior, cabecera, compositor y menú lateral.
   - Chat.
   - Inicio.
   - Equipo.
   - Pantallas de app (permiso, presupuesto, campaña…).
   - Contenidos.
3. **Adaptar antes que crear:** primero se reestilan las pantallas existentes; las nuevas solo se crean con datos reales o con un estado vacío honesto.
4. Cada pantalla: `pnpm typecheck`, pruebas de la web y captura móvil comparada con su referencia. Informe breve en `docs/manual/ux-estilo/`.
5. Agntia Code no se toca salvo petición expresa.

## 9. Precedencia
Esta V4 > `docs/manual/ux-estilo/01-SISTEMA.md` (detalle) > V3 y V2 (historia). Ante una duda visual, manda la referencia aprobada en `docs/manual/ux-estilo/referencias/`.
