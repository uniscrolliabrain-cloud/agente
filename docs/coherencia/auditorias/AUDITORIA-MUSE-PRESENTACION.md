# Auditoría Muse — Presentación y recuperación conversacional

2026-12-28. Solo lectura, sin ejecutar nada.

Bien cerrado: LivePresenter con evidencia revocable (si un origen deja de estar disponible, el resumen no se entrega; se declara ayuda, no prueba); dossier reconstruido por firma, Fast solo lee; vistas con fuente y vacío honesto; launcher honesto en código sobre datos sintéticos.

Hallazgos:
- **P-01 Alta CONFIRMED**: tres Presenters, tres semánticas (kernel por rol+confidence, transversal determinista con cadena proposal→decision→receipt, LivePresenter cognitivo). Presentación no es una capacidad, son tres.
- **P-02 Alta CONFIRMED**: el dossier entra por presupuesto y por regex de palabras gatillo, no por relevancia. Sin gatillo, el detalle no viaja aunque exista.
- **P-03 Media**: persona por defecto Laia también en dossier.
- **P-04 Media CONFIRMED**: recuperación entre actores solo Laia y solo resúmenes (`teamMemories` exclusivo, summariesOnly). Juan no recupera experiencia de Marcos por dossier; la otra vía es búsqueda textual del dueño en chats.
- **P-05 Media CONFIRMED**: `remember_fact` promete "lo recordarán todos los agentes" pero escribe en memoria V2 que no entra en MemoryService ni en dossier. Promesa transversal, fontanería no.
- **P-06 Media PARTIAL**: dossier por firma diaria/stamps; cambio a media mañana puede no entrar; frescura no mostrada al modelo.
- **P-07 Media**: resolver de vistas por primera regex que casa, sin desambiguación.
- **P-08 Media**: launcher 35 apps con superficie demo por categoría; enumeración real vs demo PARTIAL.
- **P-09/P-10 Baja**: recortes silenciosos en briefs; LivePresenter depende de que Slow llegue, sin señal de cuántas veces no entrega.

Qué llega: chat Fast = snapshot + dossier recortado + entrega si existe. ViewSpec = datos reales acotados con fuente. Launcher = identidad visual, datos sintéticos. Transversal = solo hechos encadenados, la vista más honesta y más estrecha.
