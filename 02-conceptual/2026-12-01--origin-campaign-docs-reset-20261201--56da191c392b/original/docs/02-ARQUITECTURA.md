# Arquitectura e invariantes

**Slow propone → Kernel valida y autoriza → Runtime ejecuta → Fast comunica.** Esta regla prevalece sobre metáforas de agentes. Un evento, agenda, comando humano o lectura autorizada puede iniciar trabajo sin LLM. No crear un framework multiagente paralelo.

- Kernel: autoridad explícita, deny-by-default, fail-closed, tenant y actor causal, aprobación vinculada al contenido, revocación, idempotencia, snapshot/replay y auditoría. Persona y rol profesional no son grants.
- Runtime: capacidades tipadas, SOP/skill/pipeline cuando hay composición, colas durables, estados, leases, checkpoints, timeout, retry, circuit breaker, DLQ y reconciliación de efectos desconocidos. No repetir efectos externos ambiguos. Los hijos son software invocado por handlers, no autoridades.
- Bus append-only: causalidad y correlación; no transportar todos los datos indiscriminadamente. Grafo multicapa, workspace cognitivo y cards organizan conocimiento, no autoridad.
- Cognition: Slow interpreta y propone; JEV evalúa semántica sin conceder permisos; atención y RAG recuperan contexto autorizado; memorias episódica, semántica, procedimental, autobiográfica y de trabajo conservan procedencia y revisión. Fast comunica sin herramientas ni propuestas operativas. Observer observa independientemente. TRAINING propone mejoras gobernadas, nunca autoactiva procedimientos.
- Identidad fractal: arquetipo → identidad → instancia → asignación → contexto → representación. Reutilizar servicios y registros existentes, no duplicar PersonaRegistry. Humanos y representaciones digitales son distintos de memberships y actores autenticados.
- Representación: app/metaapp/workspace/view/component y entidades de dominio referenciadas mediante IDs nativos versionados. Served views autorizadas; estado empty/forbidden/stale/unavailable explícito. UI Lab no es verdad operativa.

## Circuito causal

Tenant/empresa → actor autenticado/membership → asignación → dominio/entidad → intención/command → capacidad publicada → política/aprobación → runner/SOP → operación padre/hijo/proveedor → persistencia/receipt → evento causal cuando proceda → cognición/Observer → vista autorizada → comunicación. Preservar correlación, versión, procedencia, aprobación, intento, resultado y evidencia. No crear un mega-schema paralelo: resolver los campos reales desde los contratos nativos.

La compilación empresarial produce artefactos declarativos validados (organización, dominios, capacidades, SOPs, vistas), no modifica libremente el kernel. Reutilizar las 18 taxonomías de Agntia Demo y 9 dominios como referencia, diferenciándolas de la ontología cromática de Cognition (8 familias, 6 polos, 3 pares, 10 dimensiones). El dato sintético, la hipótesis, el forecast y el hecho verificado tienen estados distintos. Falta de datos no equivale a cero.

Referencias: [README original](../legacy/README-original.md), [Cognition V2](https://github.com/uniscrolliabrain-cloud/agente/blob/8257d6699eaca2b2951cefc3ac360e49405b1a7a/docs/implementation/cognition-v2/CAMPAIGN-STATUS.md), [mandato AGNTES](https://github.com/uniscrolliabrain-cloud/agente/blob/bd5d63b3/docs/agntes/README.md).
