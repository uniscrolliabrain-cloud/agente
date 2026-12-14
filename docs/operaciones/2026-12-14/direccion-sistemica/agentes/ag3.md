# ag3 · Cuaderno de los 64 ejercicios

Rama `campaign/direccion-sistemica-ag3`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag3/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/web/src/workspaces/company-v2/` y `apps/web/src/api/company-notebook.ts`. Coordina la API compartida de empresa con ag7. Expón a ag2 la navegación y a ag5 y ag6 la fuente versionada.

## Macroturnos

1. **MT01 · Primer incremento.** Traza las ocho categorías y 64 IDs hasta la API. Distingue ejercicio vacío, error y conflicto de versión. Deja código para resolver el primer caso reproducible de carga o guardado.
2. **MT02 · Cableado.** Completa edición, relectura y recuperación del borrador. Expón ID, versión activa y referencia al documento desde el ejercicio. Prepara casos de doble pestaña, recarga, volver al ejercicio y dos empresas con el mismo actor. Conserva la disposición actual del cuaderno.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag3.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

Cada ejercicio se abre, guarda y recupera como documento pequeño. Un conflicto conserva el borrador. Compartir un borrador para un turno es explícito y no lo confirma como método de empresa.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
