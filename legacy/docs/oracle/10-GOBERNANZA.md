# 10 — Gobierno, observabilidad y seguridad

## Invariantes de ejecución
Deny-by-default, fail-closed, identidad efectiva, separación de autoridad y representación, tenant+owner en fronteras privadas, minimización, idempotencia, causalidad, evidencia, reconciliación de unknown, presupuestos, cancelación, revocación transitiva y recuperación. El mismo kernel es autoridad. La documentación de seguridad existente contiene mecanismos y límites históricos; no asumir que la existencia de RLS prueba aislamiento. Cognition V2 documenta bloqueo de modo compartido no certificado. Ningún proceso transversal con bypass de RLS o credenciales universales.

## Amenazas y mitigaciones a verificar
| Amenaza | Control y prueba |
|---|---|
| Reidentificación por rareza o cruce | Generalización, supresión, evaluación adversarial y control de consultas sucesivas |
| Fuga por embedding, cache, logs, trazas o métricas | Scope previo al retrieval; clasificación y tests de egress; no etiquetas sensibles |
| Prompt injection en web/documentos | Tratar como datos, esquemas y políticas de destino independientes |
| Envenenamiento de biblioteca | Fuentes autorizadas, revisión, contraejemplos, historial y revocación |
| Confusión de actor/tenant | Identidad efectiva fresca; probar mismo owner en dos tenants |
| Confusión de ficción y evidencia | Estados epistémicos y receipts; Presenter no inventa |
| Colisión, concurrencia o publicación doble | Idempotencia, lease/fence, digest, replay/reconciliación |
| Revocación durante consulta o job | Revalidación antes de dispatch y publicación, invalidación cache/índice |
| Acceso del administrador por curiosidad | Separación de funciones, justificación, auditoría y revisión; sin superconsulta |
| Manipulación por optimización | Propósitos explícitos, límites, revisión humana, pruebas de efectos |
| Copia de IP / derechos dudosos | Registro de licencia, revisión y cuarentena |
| Escalada automática de propuesta | Kernel revalida; catálogo candidato no ejecuta |
| Agotamiento por ingestión predictiva | Cuotas, backpressure, circuit breaker, límites de lotes, TTL y pausa |

## Observabilidad
Reutilizar circuitos VIVA, sinks y evidencia cognitiva. Métricas candidatas: latencia Fast/Slow, tokens/coste por propósito, freshness y revisiones por fuente, queue age, rechazo de egress por clase agregada, tiempo de revocación, fallos de retrieval, recall/grounding, incertidumbre, tasa de excepción, utilidad de patrones, cobertura de fuentes, lag de proyecciones. No contar datos privados en etiquetas globales de cardinalidad alta. Separar telemetry operacional de datos para conocimiento. Registrar accepted/exported/dropped/pending/unknown según contrato real de sink, no fingir entrega.

## Operación segura
Kill switch por flujo (ingestión externa, derivación, publicación, consulta, redistribución), default off para egress; rollback de revisiones; procedimiento para incidentes de privacidad, retirada de acceso y reconciliación. Pruebas de restore, borrado, rotación, failover y retención. Si gate crítico falla, detener publicación, conservar trabajo independiente seguro. No confundir test sintético con permiso productivo. No autorizar acciones de alto impacto, vigilancia personal o sanciones automatizadas mediante el Oráculo.

