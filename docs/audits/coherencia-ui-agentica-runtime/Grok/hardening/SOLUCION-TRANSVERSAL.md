# Solución transversal — sin romper la coherencia de la inteligencia distribuida

La inteligencia no está en un agente. Está en cómo se relacionan las piezas: propuesta, autoridad, ejecución, evidencia y presentación. Los problemas encontrados son rupturas de esa relación. La solución no es fusionar nada ni crear un orquestador nuevo. Es hacer que las relaciones existentes se conserven y se puedan ver cuando importan.

## Principios que no se tocan

- Kernel sigue siendo la frontera de autoridad. Un texto del modelo, un censo o una proyección de UI no conceden autoridad.
- Runtime sigue ejecutando contratos admitidos y produce evidencia. No se convierte en cerebro.
- Los ledgers especializados (conversación, operaciones, cognición, recibos, memoria) no se fusionan. Se correlacionan cuando la causalidad lo requiere.
- Los agentes siguen siendo composiciones efímeras de capacidades, SOPs y contexto. No se convierten en runtimes persistentes independientes.
- La UI es superficie de percepción y explicación, no fuente de verdad.

## Cambios mínimos propuestos (por frontera)

### 1. Presentación del chat
- Hacer viajar un motivo tipado mínimo (admitido / denegado / ejecutado / incierto / sin ruta / sin recibo) hasta la proyección del chat cuando la correlación exista.
- Mostrar ese motivo junto a la afirmación del modelo, no solo después y condicionalmente.
- El `detail` de `describeChatError` se muestra cuando existe; el mensaje genérico queda como fallback.

### 2. Descubrimiento de capacidades
- Proyección de descubrimiento tipada (inputs, outputs, precondiciones, riesgo) a partir del contrato vivo. Sin conceder autoridad.
- Preservar schemas en el puente de workspaces.
- Separar `tenantAvailable`, `roleEligible` y `currentlyAuthorized` para el planner. La autorización fresca sigue en ejecución.

### 3. Admisión vs ejecución
- Compartir la validación de ruta gobernada (`governedSopPath`) entre compilador, admisión y ejecutor. Rechazar antes de encolar lo que no tiene ruta.
- Exponer explícitamente los circuitos de administración incompletos (patrones, comandos de workspace) con estados tipados, en lugar de dejarlos invisibles.

### 4. Observabilidad / censo
- Sustituir el booleano `executor` por campos separados (`genericExecutorPresent`, `specialRouteDeclared`, `supportedInProfile`, `blockedReason`…).
- Modelar `present | absent | unknown`. No convertir ausencia de fuente en “sin huérfanos”.
- El censo sigue siendo descriptivo. No se usa como permiso.

### 5. Correlación de evidencia
- Cuando el modelo afirma algo ya cubierto por un recibo anterior, enlazar visualmente a ese recibo.
- Proyectar, de forma no autoritativa, las piezas relevantes del turno (capacidades propuestas, resultado de admisión, estado de recibo). El usuario abre el detalle si quiere.

## Qué no se hace

- No se crea un `TenantExecutionEnvelope` universal ni un timeline único.
- No se fusionan ledgers.
- No se retiran modos legacy ni se cambian feature flags sin evidencia y autorización.
- No se convierte ninguna proyección de UI o de censo en autoridad.
- No se implementa nada de esto en esta fase. Primero evidencia reproducible y autorización.

## Resultado esperado

Un turno se puede seguir de punta a punta: lo que el modelo afirmó, lo que Slow propuso, lo que Kernel admitió o denegó, lo que Runtime ejecutó (o no), qué evidencia quedó y qué se mostró al usuario. La inteligencia sigue estando en las relaciones. La superficie deja de ocultarlas.
