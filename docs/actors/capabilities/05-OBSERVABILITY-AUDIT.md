# Observabilidad — inventario de 18 superficies
Fuente be4db95e55b6a9b7e4a381b924b797256013fdcd, apps/ui-lab/src/observability-v1/ObservabilityApp.tsx. Sin backend, métricas ni comandos; exportar traza muestra aviso. Chats de investigación son fixtures. 0 ms y 00 no son mediciones.
- trazas (Trazas): correlación causal, turno, recibo
- thoughts (Trazas): registro cognitivo, atención, procedencia
- contexto (Trazas): snapshot, segmentos, tokens, exclusiones
- entregas (Trazas): lease, fence, render, ack
- fast (Cognición): prompt registrado, latencia, eventos
- slow (Cognición): job durable, intentos, presupuesto, fallo
- jev (Cognición): clasificación, probabilidades, recibo
- tarjetas (Cognición): evidencia, epistemia, revisión
- rag (Cognición): recuperación, descarte, vigencia
- grafo (Cognición): aristas, vecinos, profundidad, procedencia
- memoria (Cognición): segmentos, retención, purga
- kernel (Plataforma): turnos, decisiones, cierre
- bus (Plataforma): secuencia, causalidad, cursores
- metricas (Plataforma): latencia, saturación, SLO
- alertas (Plataforma): readiness, workers, preflight
- rls (Seguridad): identidad, aislamiento, políticas
- egress (Seguridad): permisos de salida, cuotas, caducidad
- auditoria (Seguridad): hash, cadena, límites
## Conocimiento propuesto
Pedro K5 diagnóstico, aislamiento y seguridad; Marcos K4 ejecución y reconciliación; LAIA K3 explicación de estado con evidencia; Antonio K3 coste y uso; Juan K3 auditoría administrativa; Ana K2 estado y privacidad. No acceso automático a prompts, memoria, secretos ni trazas de otros tenants. No atribuir pensamientos privados a partir de logs. Observer no autoridad. Diferenciar ausente, no medido, degradado y cero medido.
## Contratos VIVA contrastados
representation-ontology.ts da5df268: superficies app/metaapp/workspace/view/component; contains, represents, supports-intent, offers-interaction; contención acíclica. represents no admite actor ni event directamente: usar evidencia declarada cuando corresponda; no inventar relaciones. discoverRepresentations devuelve authority none. representation-publication.ts 64dfa448: scope tenant/actor, digest aprobado, revisión monotónica, transacción, evento ui.representation.published y registros de revisión/activo. No certifica wiring ni acceso a datos. No publicar ontología desde ACTORS.
## SOPs candidatos
Investigar traza, reconciliar entrega incierta, diagnosticar job, comprobar vigencia RAG, revisar arista, revisar aislamiento, investigar alerta, verificar evidencia, evaluar coste. Separar consulta de remediación; autorización independiente, no reintento ciego, no exponer secretos.
## Cobertura
106/106 superficies nominales inventariadas inicialmente (34+18+54); no auditoría exhaustiva de subcomponentes, contratos backend ni permisos. 217 declaraciones/216 IDs según inventario anterior, pendiente revalidación automática. Próximo crosswalk léxico y ontológico con bindings candidatos, no nuevos enums. Sin tests ejecutados ni cambios runtime/UI.
