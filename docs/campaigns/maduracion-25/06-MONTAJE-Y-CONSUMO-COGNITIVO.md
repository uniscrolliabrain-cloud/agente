# Corte 06 — Montaje y consumo cognitivo
2026-12-23. Lectura estática de la rama. NOT_RUN. SHA de blobs, no commits.

## 07–08–11–15 Runtime
apps/server/src/engine/cognition/v2/runtime.ts (ff740f84c68ae752dfaaa0d0f0c41a62c6f260de).
- L86–116,189–192: memoria longitudinal opcional mediante COGNITION_V2_LONGITUDINAL_ENABLED=true; instala tablas y conecta HumanTurnJournal y ContextServing. PreparedRagContext se monta si se suministra RagService. No acredita configuración efectiva OPPO.
- L420–441: historial servidor receipt-bound por persona/digest, recentCompleted con límite 9, presupuesto JSON 24000 bytes; snapshot preparado o selección 8000/4000 según historial inferior a 12000 bytes. Medir continuidad de conversaciones largas y TTFT.
- L510–519: monitor de revocación cada 500 ms, evita solapamiento, aborta ante invalidación/error. Medir consultas durante streaming, preservar revocación.
- L522–545: reserva entregas de card/meta_hint, no longitudinal; prompt incluye segmentos snapshot, perfil, conocimiento profesional, Code y hechos transversales. Datos no son autoridad.
- L547–579: dossier preparado opcional, presupuesto de prompt, registro durable obligatorio con digest antes de inferencia; últimos 20 mensajes como techo adicional. Fast revalida antes de dispatch. No confundir ruta speaker transversal con Fast ordinario.
- L198–: preparación profesional explícita; L668–670 resolución de pins. Falta seguir callers y worker para acreditar frecuencia y consumo Slow.

## 14–19 KnowledgePreparation
apps/server/src/engine/cognition/v2/knowledge.ts (5e326922c1e4cb07246e38ed927590dcc4ceaba1).
- L19–22: lote 10, reposo 5s, firma dossier incluye historia/días/agenda/SOP/tareas.
- L34–56: dossier y company brief; owner comprobado por lectura; tick enumera miembros y prepara brief, miembros secuenciales.
- L60–94: progreso durable por fuente/version/política, cache settled local; indexPending precede preparación; excluye fuentes professional: de preparación general; procesa un lote por vuelta, idempotente.
- L82–87: si prepareSource falla y versión sigue vigente, guarda next:null. Riesgo concreto: fallo transitorio tratado como terminado hasta cambio de versión/política. Probar recuperación de error temporal, estado visible y reintento acotado.
- L90–94: revokeSuperseded tras recorrer fuentes; evaluar latencia con backlog y prioridad de revocación, sin afirmar fuga.
- L96–110: stamp count/max(updated_at), firma diaria y activación SOP; comprueba último dossier como indicador de conjunto. Probar escrituras parciales, eliminación, cambios simultáneos y reinicio.

## 11 Packer longitudinal
apps/server/src/engine/cognition/v2/longitudinal/pack.ts (01dd896cd1a04f39b652bce59b36075ad1be3376).
- L3–24: grupos anchor/brief/narrative/general, prioridad 0–100, máximo 1000 items, presupuesto hasta 64000 bytes.
- L25–40: dedupe por ref, conflicto explícito; orden mandatory, grupo, prioridad, ref serializada.
- L41–70: cláusulas JSON completas, cuotas duras, no redistribución explícita; degraded solo por mandatory omitidos (o envelope imposible). Pérdida de opcionales puede no marcar degraded. En memory.ts los segmentos narrativos tienen prioridad uniforme 50: evaluar desempate por referencia frente a recencia/relevancia.
- Patrimonio histórico localizado en main 990fcbc6: tests/trans05-longitudinal-mounted.test.ts y tests/trans05-pure-longitudinal.test.ts; matriz Trans07 registra 12/12 PASS en tres suites, no reejecutado. app.ts muestra montaje KnowledgePreparation en main indexado; falta confirmar worker y flags efectivos de la rama/instalación.

## Próximo corte
Seguir worker.tick, Slow y HumanTurnJournal; censar productores de eventos, errores, activación y pruebas. Comparar prompt real y snapshot, coste de revalidación, cobertura de conocimiento y recuperación longitudinal. No cambiar código ni flags ni main.
