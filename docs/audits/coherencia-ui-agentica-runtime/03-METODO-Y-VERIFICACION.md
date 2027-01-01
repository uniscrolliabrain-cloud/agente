# 03 — Método de auditoría y matriz de verificación

## 1. Principio

Auditar la coherencia de AgntiaPro significa verificar la cooperación entre componentes distribuidos, no imponerles una estructura monolítica. La inspección debe partir de los contratos y de la intención del diseño, y seguir los recorridos reales.

## 2. Orden obligatorio de investigación

1. **Baseline:** registrar SHA actual de main, ramas relevantes, configuración efectiva y estado de cambios. No reutilizar evidencia de un SHA antiguo como si describiera el presente.
2. **Mapa de dominios:** identificar chat, cognición, memoria, identidad, tenant, capacidades, SOPs, Runtime, workers, efectos, recibos, UI y servicios externos.
3. **Propiedad:** para cada dato/estado, identificar quién lo crea, quién lo modifica, quién lo valida, quién lo conserva y quién lo proyecta.
4. **Contratos:** localizar tipos, schemas, APIs, eventos, políticas, versionado y garantías documentadas.
5. **Rutas:** seguir una muestra de operaciones reales desde superficie hasta resultado, incluyendo rutas de lectura, cognición y efectos por separado.
6. **Configuración:** resolver feature flags, backend local/remoto, legacy/governed, tenant, publicación de bundles y perfiles de ejecución.
7. **Verificación:** ejecutar pruebas focales solo en entorno seguro; usar pruebas estáticas cuando no sea posible ejecutar y etiquetarlas como tales.
8. **Hallazgo:** registrar únicamente la violación concreta de un contrato o invariante aplicable. Si falta información, dejar una pregunta o brecha de cobertura.
9. **Propuesta:** describir el cambio mínimo que restaura la garantía sin duplicar subsistemas.
10. **Revisión:** comprobar consumidores y compatibilidad antes de recomendar cambios de contrato.

## 3. Cinco dimensiones de coherencia

### A. Cognitiva
- ¿Percepción, atención, contexto, memoria, RAG, razonamiento y verificación se conectan con procedencia?
- ¿Se distingue memoria, hipótesis, predicción, decisión y evidencia?
- ¿Un feed/timeline declara claramente su alcance (global, personal, hilo, turno, tarea)?
- ¿Se conserva la autonomía de subsistemas cognitivos cuando no necesitan autoridad operativa?

### B. Identidad y tenant
- ¿Se distingue humano autenticado, agente/persona representado, principal autorizado y ejecutor?
- ¿Se resuelven tenant, proyecto, workspace y entorno según contratos explícitos?
- ¿Las delegaciones tienen alcance, vigencia y revocación?
- ¿Los workers y reintentos recuperan el contexto autorizado correcto?
- ¿Las ontologías y bundles se vinculan al propietario y versión que realmente los gobierna?

### C. Computacional
- ¿Los consumidores de una capacidad comparten contrato y versión?
- ¿Se distingue capacidad disponible, publicada, habilitada, visible y autorizada?
- ¿Los modos local/remoto/legacy/governed prometen garantías documentadas?
- ¿Los fallos, timeouts, reintentos e idempotencia se manejan según la semántica de cada operación?
- ¿Hay duplicación real de lógica o solo varias superficies de una capacidad común?

### D. Operativa y evidencia
- ¿Se identifica el ledger propietario de cada efecto?
- ¿Los eventos y recibos se relacionan cuando deben describir una misma operación?
- ¿Un resultado incierto se reconcilia antes de repetir un efecto?
- ¿La UI distingue progreso de generación, admisión, ejecución y confirmación?
- ¿La memoria consume resultados con procedencia y política apropiadas?

### E. Experiencial
- ¿Cada panel explica qué está mostrando y cuál es su alcance?
- ¿Se distingue estado en vivo, caché, resumen, feed global y evidencia causal?
- ¿La interfaz conserva la pluralidad de superficies sin duplicar autoridad?
- ¿El usuario puede abrir detalle bajo demanda sin tener que ver toda la complejidad interna?

## 4. Matriz de recorridos a inspeccionar

| Recorrido | Qué seguir | Error que sí se busca |
|---|---|---|
| Chat → cognición | mensaje, contexto, memoria, modo, respuesta | contexto equivocado o procedencia perdida |
| Slow → propuesta | intención, razonamiento resumido, estructura | propuesta sin contexto o contrato |
| Propuesta → Kernel | actor, tenant, policy, delegación | autoridad inferida o bypass real |
| Kernel → Runtime | decisión, claims, capability, versión | ejecución distinta de lo autorizado |
| SOP → capacidad | composición, inputs, dependencias | doble ejecución o contrato incompatible |
| Worker → reanudación | claim, lease, retry, DLQ | pérdida de contexto/autoridad o duplicado |
| Efecto → recibo | proveedor, resultado, reconciliación | éxito afirmado sin prueba suficiente |
| Evento → memoria | procedencia, sensibilidad, vigencia | aprendizaje de hipótesis como hecho |
| Feed → UI | alcance, cursor, filtros, frescura | atribución falsa o estado desfasado |
| Agente externo → plataforma | SDK/API/MCP/A2A, identidad, grants | acceso fuera de scope o contrato inconsistente |

No todos los recorridos deben compartir el mismo envelope ni el mismo ledger. Deben compartir únicamente los contratos e invariantes que les correspondan.

## 5. Escenarios adversariales que deben probarse

- Dos tenants o scopes concurrentes, si el entorno de prueba los soporta.
- Worker reanudado sin request HTTP.
- Cambio o revocación de persona, rol, delegación o capacidad.
- Bundle/version cambiado entre propuesta y ejecución.
- Pérdida de conexión antes y después del despacho externo.
- Timeout con resultado externo incierto.
- Evento duplicado, retrasado o fuera de orden.
- Feed global visible mientras cambia el hilo activo.
- Dos superficies que invocan la misma capacidad.
- Memoria derivada de hipótesis, borradores o resultados no confirmados.
- Cambio de configuración durante streaming o ejecución.
- Backends local/remoto con perfiles de garantía diferentes.

Los tests deben demostrar tanto fallos como comportamientos deliberados. Un escenario no cubierto es brecha de certificación, no defecto confirmado.

## 6. Formato de hallazgo

Cada registro futuro debe usar:

```text
ID:
Categoría: cognitiva | identidad/tenant | computacional | operativa | UI
Clase: hecho | defecto demostrado | riesgo | cobertura | decisión | pregunta
SHA:
Rutas y símbolos:
Contrato/invariante aplicable:
Flujo real:
Configuración y modo:
Comportamiento observado:
Comportamiento esperado y fuente de esa expectativa:
Reproducción/evidencia:
Impacto:
Confianza:
Alternativas/explicaciones deliberadas descartadas:
Cambio mínimo propuesto:
Pruebas de aceptación:
Consumidores afectados:
```

Si no se conoce el contrato esperado, no se puede declarar un bug. Si no se ha ejecutado, no escribir “reproducido”. Si una alternativa es compatible con la arquitectura, explicarla.

## 7. Restricciones de implementación

Esta campaña es de auditoría. No:
- reescribir Kernel, Runtime, cognición o memoria;
- introducir un orquestador o EventBus paralelo;
- fusionar ledgers por conveniencia;
- imponer un timeline universal;
- retirar legacy o cambiar feature flags sin evidencia y autorización;
- cambiar el modelo de tenant o persona;
- migrar datos;
- modificar código productivo.

El resultado de esta fase debe ser un mapa fiel y una lista corta de violaciones demostradas, no un catálogo inflado de refactors hipotéticos.
