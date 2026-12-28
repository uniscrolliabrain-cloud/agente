# Gate 6 — Puente de memoria: proyecciones autorizadas, no fusión de almacenes

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.
Dependencias: Gates 2–5 y Gate 7. El bus durable y sus consumidores deben estar verificados antes de consolidar proyecciones.

## Invariante arquitectónico

Slow propone; Kernel autoriza; Runtime ejecuta; Fast comunica. Las personalidades pueden recordar una experiencia ejecutada por Runtime en su nombre, pero no adquieren por ello autoridad, credenciales ni escritura autónoma. La memoria registra quién propuso, quién autorizó, qué ejecutor actuó, qué efecto se probó y qué actor puede conocerlo.

## Registros que deben permanecer diferenciados

El código contiene rutas de memoria con responsabilidades distintas: `MemoryService`, Cognition V2 `FiveMemories`, `professional-memories` y registros separados como Elia, Agntia Code y Gonzo/juego. La campaña no debe afirmar que son “tres memorias” sin inventariar sus stores, adaptadores, proyecciones y lectores actuales.

**No se propone una fusión física ni una memoria global.** La fuente de verdad del hecho operativo es el evento/receipt durable con su procedencia; las memorias son proyecciones tipadas para recuperar conocimiento según finalidad y política. La misma fuente puede alimentar vistas diferentes sin copiar indiscriminadamente datos privados.

## Contrato

1. **Mapa antes del puente:** inventariar por cada memoria: writer, store, schema/version, reader, retrieval, embeddings, tenant/actor scope, retención, revocación y tests. Marcar si está implementada, montada, llamada y probada.
2. **Hecho canónico:** la evidencia de ejecución permanece en receipt/evento durable. Una memoria puede resumirlo, nunca sustituirlo ni aumentar su nivel epistemológico.
3. **Cinco memorias conservan su semántica:** working, semantic, episodic, procedural y autobiographical no se aplanan. No se presupone que todo hecho se escribe en las cinco.
4. **Visibilidad por política:** private, actor, team, company u otro scope solo cuando el contrato lo soporte y el Kernel lo autorice. Ser empleado/agente de la misma empresa no concede lectura de memoria privada de otro.
5. **Promesa de herramienta honesta:** `remember_fact` debe declarar el scope real de escritura/lectura. Si escribe privado, no prometer “lo recordarán todos”. Si es compartido, exigir autorización y prueba de que los lectores lo recuperan.
6. **Recuperación entre actores:** compartir solo hechos permitidos por política, con autor, fecha, fuente, estado epistemológico y receipt enlazado. La recuperación no transforma “reported”, “hypothesis” o “unknown” en “verified”.
7. **Recall degradado:** si RAG/embeddings falla, la respuesta debe recibir señal de baja confianza y fuente degradada; no devolver una lista vacía indistinguible de “no existe”.
8. **Revocación y olvido:** aplicar la política por tipo de dato. Mantener tombstones mínimos cuando sean necesarios para impedir resurrección/replay, sin conservar payload personal que deba borrarse. Auditoría legal y derecho de supresión se reconcilian por diseño; no se promete borrar eventos indiscriminadamente ni conservarlos todos.
9. **Registros separados:** Elia, Code y Gonzo/juego siguen separados. Solo cruza una referencia/resultado expresamente permitido; no se copia vida, prompt, historial ni memoria completa.

## Escenario de aceptación

Juan actualiza una ficha. Días después, Laia puede recuperar qué cambió, quién lo cambió, cuándo, valor anterior/nuevo si está permitido, qué receipt lo acredita y por qué su política permite leerlo. Si el dato es privado o revocado, Laia no lo ve. Si solo existe un evento reported o unknown, lo presenta con ese estado.

## Puertas de aceptación

- Dos actores con el mismo texto no colapsan atribución.
- Un actor no puede leer una memoria privada ajena ni por búsqueda vectorial, ni RAG, ni dossier, ni resumen.
- El lector ve autor, fuente, fecha, epistemic y estado de efecto.
- La revocación invalida proyecciones/cachés y bloquea replay/resurrección.
- Caída de retrieval produce señal explícita de degradación.
- Los registros Code/juego/Elia no se mezclan por defecto.
- No se crean nuevas tablas ni un almacén global hasta demostrar que los adaptadores actuales no pueden cumplir el contrato.

## No hacer

No copiar todo a todos; no fusionar físicamente stores; no usar embeddings como autorización; no tratar memoria como prueba; no borrar el bus para satisfacer olvido; no saltarse el análisis legal de retención.

**Cierre:** una experiencia puede recuperarse por otro actor únicamente cuando la fuente, el scope y la política lo permiten, conservando procedencia y verdad epistemológica.
