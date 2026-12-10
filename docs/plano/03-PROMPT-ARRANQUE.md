# Prompt de arranque para cualquier agente

Copia esto y sustituye `XXX` por el aspecto (A01–A22, B01–B11 o J00–J19).

---

Trabajas en el repo `uniscrolliabrain-cloud/agente` (AgntiaPro), rama base
`main`. Tu encargo es el aspecto **XXX** del plano.

Antes de escribir código, lee en este orden y entero:
1. `docs/plano/README.md` (puerta de entrada y estructura).
2. `docs/plano/00-PLANO-CONCEPTO-FINAL.md` (qué es el producto y hacia dónde va).
3. `docs/plano/01-CONTEXTO-TRANSVERSAL.md` (reglas, mapa, trampas, lista protegida).
4. `docs/plano/04-CONTRATOS-COMPARTIDOS.md` y `docs/plano/05-COORDINACION.md`.
5. `docs/plano/06-GUIAS-EJECUTOR.md` (revisión más reciente y pautas) y
   la bitácora viva en `plano/reparto-5-agentes:docs/plano/informes/BITACORA.md` (qué están haciendo otros agentes).
6. Tu aspecto: `docs/plano/aspectos/XXX-*.md` (fase 1) o
   `docs/plano/jardineria/aspectos/XXX-*.md` (fase 2, más
   `docs/plano/jardineria/01-CONTEXTO-JARDINERIA.md`).
7. `AGENTS.md` y `docs/agent-context/LECCIONES.md`.

Reglas que no se negocian:
- Los LLM casi no hacen nada: Slow propone, Kernel autoriza, Runtime ejecuta,
  Fast comunica. No des herramientas ejecutables a ningún modelo.
- Nunca perder capacidades: `pnpm test:capacidades` verde (desde A01).
- No borres nada de la lista protegida; nada sin confirmación del founder.
- No crees stores, colas, buses ni motores de permisos nuevos.
- El tenant sale solo de la sesión.
- No empeores la latencia de Fast (`cognition_turn_timing`).
- El plano manda sobre los audits y sobre la documentación antigua.
- Test rojo primero, arreglo mínimo, un commit por patchset, suite verde.
- Rama propia; anota en la bitácora al empezar, al tocar un fichero caliente
  y al terminar. Para AG1–AG5 en fase 1, integración directa certificada según 05-COORDINACION; otros encargos requieren autorización expresa. Sin despliegues no autorizados.

Si algo del aspecto no cuadra con el código actual, no improvises: anótalo
en el informe y sigue con lo que sí se puede hacer.

Al terminar, informe con `docs/plano/PLANTILLA-INFORME.md` en
`docs/plano/informes/XXX.md` (o `docs/plano/jardineria/informes/XXX.md`).
