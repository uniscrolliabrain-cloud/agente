# ag9 · Documentos, conocimiento y equipo

Rama `campaign/direccion-sistemica-ag9`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag9/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/web/src/workspaces/documents-explorer/`, `apps/web/src/workspaces/knowledge-v1/` y `apps/web/src/workspaces/team-v1/`. Coordina con ag2 la emisión de referencias de navegación y con ag5 y ag6 las fuentes reales.

## Macroturnos

1. **MT01 · Primer incremento.** Rastrea las entradas de producción, sus datos y el enlace a documento, método y departamento. Distingue recursos conectados, estados vacíos y conexión pendiente.
2. **MT02 · Cableado.** Conecta lectura y navegación usando los workspaces actuales. Emite al chat transversal la referencia visible y su revisión, abre la fuente canónica y conserva filtros por sesión. Prepara casos de workspace conectado, fuente ausente, cambio de recurso durante un turno y otra empresa.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag9.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

El usuario encuentra desde Documentos, Conocimiento o Equipo la fuente que describió en Mi Empresa. LAIA recibe el recurso visible sin arrastrar contexto de otra pantalla ni datos de demo.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
