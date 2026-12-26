# ag7 · Definición de empresa y compilación revisable

Rama `campaign/direccion-sistemica-ag7`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag7/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/server/src/company-routes.ts` y los componentes existentes de definición y publicación empresarial en `apps/server/src/engine/business/`. Reutiliza contratos publicados. Coordina el cuaderno y sus referencias con ag3.

## Macroturnos

1. **MT01 · Primer incremento.** Contrasta los documentos del cuaderno con la definición de empresa, organización, procesos y estado de compilación. Identifica los campos que el founder puede confirmar y la diferencia entre un dato ausente y una decisión.
2. **MT02 · Cableado.** Conecta una versión humana con una vista previa del compilador, incluyendo fuente, revisión, entradas, validaciones y diferencias. Ofrece corrección desde el documento de origen. Prepara casos de relectura, vista previa incompleta, revisión obsoleta y otro tenant.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag7.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

Una versión humana produce una comparación reproducible y trazable que se puede revisar. La vista previa se detiene antes de la publicación y conserva la configuración efectiva.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
