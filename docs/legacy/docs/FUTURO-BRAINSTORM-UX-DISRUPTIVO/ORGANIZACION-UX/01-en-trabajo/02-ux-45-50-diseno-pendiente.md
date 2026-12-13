# UX 45–50 — recap de las seis decisiones nuevas y sus conexiones reales

**Fuente:** conversación del fundador 2026-12-03; contraste estático con `campaign/code-ux-redesign`. Estado global: **especificadas, no verificadas como implementadas**.

| ID | Capacidad | Base de código relacionada | Falta concretar de diseño |
|---|---|---|---|
| 45 | Screenshot accionable | `MobileChatActions.tsx` (cámara/adjuntos), `ChatComposerUX.tsx` | Selección de zona, contexto de origen, intención voz/texto, destino (imagen/proyecto/chat/SOP), confirmación/recibos |
| 46 | Botón de identidades | `TopBarV2.tsx`, `MobileChatActions.tsx` | Ciclo de 4–6 iconos configurable; toque corto ejecutar, larga ~2 s cambiar una sola vez, reinicio a tuerca al salir, feedback y accesibilidad |
| 47 | Lectura inmersiva de LAIA | `ChatPanelUX.tsx`, `ChatComposerUX.tsx`, `MessageListUX.tsx` | Solo durante respuesta: contenido tipo ebook, controles mínimos semitransparentes, mini cuadrado expandible, teclado al tocar, restauración al terminar; no modificar chat normal |
| 48 | Selección múltiple discontinua | `MessageBubbleUX.tsx`, `MessageListUX.tsx` | Rangos de palabras y párrafos, ítems sueltos de listas y mensajes distantes, acumulación, contador, salida a prompt/chat/proyecto, referencias originales; historial más allá de 50 mensajes |
| 49 | Dos franjas acordeón | `AppShell.tsx`, `TopBarV2.tsx`, `useRailSwipe.ts` | Jerarquía menú/submenú, plegar ambas, ocultar por swipe hacia arriba, indicador de apertura, estado sin pérdida de workspace |
| 50 | Entrada escénica de workspace | `ChatPanelUX.tsx` (FLIP como precedente), `AppShell.tsx` | Pantalla máxima primero, navegación plegada inicialmente y aparición diferida, sin salto de contenido, reduced motion |

## Reglas transversales
- **No asumir que hay seis funcionalidades implementadas**: se hallaron bases técnicas, no pruebas de los flujos exactos.
- **Acciones contextualizadas:** usar identificadores de mensaje/componente cuando existan; píxeles solos no ejecutan funciones. Kernel/Runtime autorizan acciones reales.
- **Ergonomía:** pulgar en zona baja, evitar desplazamiento innecesario y preservar lectura.
- **Gestos:** prevenir colisiones entre selección, scroll, drag y pulsación larga; alternativa accesible sin gesto.
- **Estados:** diferenciar exploración, selección, edición de prompt, confirmación, ejecución y resultado.
- **Orden sugerido para diseño:** 47 y 49/50 (estructura visual), 48 (selección), 45 (captura), 46 (control), pero sin imponer roadmap.
