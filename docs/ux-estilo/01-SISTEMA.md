# 01. Sistema de diseño (borrador v0, a partir de 2 fotos)

Referencia: `referencias/01-code-inicio-movil-REFERENCIA.jpg`, la interfaz de Agntia Code que gusta al responsable.
Contraste: `referencias/02-chat-actual-movil-ANTES.jpg`, el chat normal actual.
Se ampliará con los mockups que lleguen. No hace falta exactitud de píxel y se modera el morado.

## Principios
1. **Calma y aire.** Fondo blanco liso, mucho espacio vacío y un solo foco por pantalla (la identidad de LAIA y el compositor).
2. **Menos cromo.** Fuera la fila de iconos de apps bajo la cabecera, la onda decorativa de fondo y los botones con círculo y borde en la cabecera: allí van iconos sueltos.
3. **Un solo color de marca.** Morado con degradado arena solo en el logo y en el estado activo. Se elimina el dorado/ocre como color de acción (el «+» dorado y el anillo dorado de LAIA).
4. **Jerarquía por tipografía, no por cajas.** Título grande y oscuro, y subtítulo gris cálido.

## Tokens propuestos (aproximados, se ajustarán)
| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#FFFFFF` | fondo de la app |
| `--surface-muted` | `#F6F5F8` | fondos suaves y burbuja del usuario |
| `--border` | `#E6E3EA` | bordes de 1 px (compositor y separadores) |
| `--text` | `#22162E` | títulos (morado casi negro, como «LAIA») |
| `--text-muted` | `#8A8580` | subtítulos, placeholders y etiquetas de navegación (gris cálido) |
| `--brand` | `#7A3FD0` | acento de marca, moderado |
| `--brand-soft` | `#EFE8F8` | fondo del botón Enviar y de los estados activos suaves |
| `--brand-grad` | `#7A3FD0 → #E9C08E` | solo en el logo e ilustraciones |
| `--ok` | `#22C55E` | punto de estado conectado |
| `--radius-pill` | `999px` | compositor, botones redondos y selector de espacio |
| `--radius-card` | `16px` | tarjetas y burbujas |
| `--shadow-soft` | `0 8px 24px rgba(40,20,60,.06)` | compositor y barra inferior |

Tipografía: sans geométrica (la actual sirve). Título de bienvenida de 40–48 px en peso 700 con tracking −1 %; cuerpo de 16–17 px; etiquetas de navegación de 13–14 px.

## Componentes
- **Cabecera:** ☰, el punto de estado con «Agntia Pro ▾», y después 🔔 (badge oscuro con «99+»), + (nuevo chat) y ⚙. Iconos de 24 px sin fondo y altura de unos 56 px.
- **Pantalla vacía del chat:** logo centrado, nombre del interlocutor («LAIA» o el empleado activo) y saludo en gris. «Opciones» va como enlace discreto arriba a la derecha.
- **Compositor:** una sola línea tipo píldora con borde de 1 px y sombra suave, con 📎 y 🎙 a la izquierda y el botón Enviar circular en `--brand-soft` con flecha `--brand`. Crece hacia arriba al escribir varias líneas.
- **Barra inferior:** Inicio · Apps · LAIA (logo en el centro, sin anillo) · Mensajes · Tareas. Activo en `--text` y peso 600; inactivo en `--text-muted`.
- **Burbuja del usuario:** `--surface-muted`, radio de 16 px y sin borde. La respuesta del asistente va sin burbuja, en texto corrido.
- **Errores en el chat:** tarjeta discreta con «Reintentar» y «Ver motivo», nunca como texto suelto que parezca una respuesta (ver la foto 02).

## Qué cambia frente al chat actual (foto 02)
| Actual | Nuevo |
|---|---|
| Cabecera con 4 botones circulares con borde y «+» dorado | Iconos sueltos y «+» neutro |
| Fila de 9 iconos de apps bajo la cabecera | Se retira; las apps se abren desde «Apps» |
| Onda morada de fondo | Fondo liso |
| Compositor de dos filas con el botón gris | Píldora de una fila con el botón de marca suave |
| LAIA con anillo dorado y etiqueta dorada | Logo limpio y etiqueta oscura en peso 600 |
| Error mostrado como si fuera texto del asistente | Tarjeta de error con reintento |

## Pendiente
- Recibir el resto de mockups y fijar la paleta definitiva (el morado, moderado).
- Escritorio: la barra lateral y el panel transversal todavía no tienen referencia.
- Siguiente informe: `02-INVENTARIO.md` (dónde viven hoy estos estilos en `apps/web`).
