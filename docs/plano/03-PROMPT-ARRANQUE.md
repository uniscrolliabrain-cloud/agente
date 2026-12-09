# Prompt de arranque para cualquier agente

Copia esto y sustituye `AXX` por el aspecto que le encargas
(ver [02-INDICE-ASPECTOS.md](02-INDICE-ASPECTOS.md)).

---

Trabajas en el repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu encargo es
el aspecto **AXX** del plano.

Antes de escribir código, lee en este orden y entero:
1. `docs/plano/01-CONTEXTO-TRANSVERSAL.md` (reglas, mapa, trampas, prohibiciones).
2. `docs/plano/00-PLANO-CONCEPTO-FINAL.md` (qué es el producto y hacia dónde va).
3. `docs/plano/aspectos/AXX-*.md` (tu encargo).
4. `AGENTS.md` y `docs/agent-context/LECCIONES.md`.

Reglas que no se negocian:
- Los LLM casi no hacen nada: Slow propone, Kernel autoriza, Runtime ejecuta,
  Fast comunica. No des herramientas ejecutables a ningún modelo.
- No borres nada de la lista protegida del contexto transversal (§3); no
  borres nada sin confirmación del founder.
- No crees stores, colas, buses ni motores de permisos nuevos.
- El tenant sale solo de la sesión.
- Test rojo primero, arreglo mínimo, un commit por patchset, suite verde.
- Trabaja en la rama `plano/<aspecto>`; no hagas merge a `main` ni despliegues.

Si algo del aspecto no cuadra con el código actual, no improvises: anótalo
en `docs/plano/informes/AXX.md` y sigue con lo que sí se puede hacer.

Al terminar, escribe `docs/plano/informes/AXX.md` con commits, salida de los
tests, pendientes y decisiones para el founder.
