# Plan futuro de ejecución — sólo tras autorización
No interferir con cierre ni abrir PR ahora. Leer AGENTS.md actualizado, comprobar SHA, resolver Juan Finanzas y decidir si se admite excepción de fondo. En cada MT: evidencia, patch mínimo si se autoriza código, test, receipt y transición; sin test declarar NOT_RUN. No usar informes históricos como autorización.
 
| Macroturno | Entregable | Gate y transición |
|---|---|---|
| MT01 auditoría dinámica | cotejar símbolos, montajes y tests del SHA futuro, registro de identidad Juan | validar propietario/posición, rutas y diferencias; si no, bloquear MT02 |
| MT02 ADR y contratos | decidir registro declarativo + Store, schemas, API/roles, presupuesto, migración si hace falta | revisión autoridad/persistencia; deny-by-default |
| MT03 trigger gobernado | puente dueAt en mantenimiento existente; propuesta sistema → gate → operation; opt-in/kill switch | minuto perdido, DST Canarias, 2 workers, reinicio, revocación, scope y ausencia de gasto no autorizado |
| MT04 adaptadores base | SNPSAP + F&T/FSTP con fixtures y pruebas de esquema, paginación, límites y términos | cada oportunidad con ID y links; 429, cambios, no cierre por error, determinismo |
| MT05 fuentes España | BOE, BOC, agencias, CCAA y cabildos; catalog seed import | manifest de 26 documentos, alias y conteo real, conservación sin falsas convocatorias |
| MT06 27 países | portales únicos UE, descubrimiento regional/idiomas; adaptadores por familia | cada país expected/approved/blocked visible y evidencia, no prometer acceso automático |
| MT07 cascade y consorcios | proyectos FSTP, CORDIS, Eureka, EIC/EIT, EEN; partner map | distinguir fondos globales/per-beneficiario/contratos; no correo |
| MT08 resto internacional y privado | extraer familias de directorios y fuentes de catálogo, ayudas creativas y compute | altas autorizadas, estado/terms/hosts registrados; no dilución/compromisos |
| MT09 normalización y elegibilidad | expediente estructurado, reglas 3/4 valores, prioridad 1–10, proyección/RAG | evidencia por campo, fechas contradictorias, dos monedas, desconocidos, dobles ediciones |
| MT10 persona y UX | relación con Juan aprobada, read-only vistas, digest y alertas internas | sin grants implícitos, tenant cross deny, recap fiable de disponibilidad |
| MT11 escala y observabilidad | simulación 1.000 llamadas/records, métricas/replay, costes y health | sin impacto del chat; p95 medir antes/después, límites, reinicio y DLQ |
| MT12 certificación | pruebas focales, arquitectura, typecheck, gate, PG real y handoff | pruebas reales sin operar producción; revisar antesala, PR separado sólo si fundador lo autoriza |
 
## Pruebas que deben existir
Fixtures API oficial y documentos públicos/licencia (sin PII); idempotencia misma página/slot; deadlines date-only y DST; publicación de nueva edición y prórroga; conflicto de primarias; traducción sin cambiar cifra; descarga maliciosa, redirección y SSRF/DNS rebinding; prompt injection; 429/retry, captcha, error parser, página incompleta; rollback, interruption tras commit, dos workers, lease stale, cancelación, replay; tenant cruzado/rol suspendido/trigger stale, no ejecución al apagar, no gasto sin grant ni perfil privado en URL. Elegibilidad desconocida produce NEEDS_INFO, no falso positivo; monto global no se confunde con máximo solicitante. Digest dedupe y partial source report. Pruebas de PG/RLS bajo dos empresas sintéticas y cuenta service sin BYPASSRLS; PGlite no certifica producción.
 
## Gating y aceptación producto
1. Censo inicial de semillas >100 candidatas y 27 Estados representados en fuentes, original de 402 pistas preservado con conteo real; cada fuente tiene estado (candidate/active/blocked) y reason. El objetivo >1.000 oportunidades únicas se mide tras deduplicar por edición; no gate artificial de cantidad si no existen elegibles.
2. Cobertura diaria de fuentes activas críticas, resto de política aprobada; cada fallo visible, catch-up tras reinicio. Ningún agente trabaja fuera de permiso y ningún envío automático. Coste medido y límite que corta. Historial de revisiones trazable.
3. Juan recibe una lectura diaria y alertas internas sólo materiales; no duplica alertas existentes; cada recomendación tiene primarias y evidencia. Un clic llega a bases. Listas filtrables y segmentadas por financiación.
4. Typecheck y tests según CONTRIBUTING.md: pnpm typecheck, pnpm --filter @agente/web typecheck si afecta UI, pnpm test:capacidades, pnpm test:arquitectura, pnpm test y pnpm gate. Ver comandos vigentes; tests focales de cron, worker, authority, RLS, browser, RAG, knowledge capture; no producción. CI de antesala sólo bajo autorización. 
5. Persistencia y despliegue certificados por SHA exacto. No merge ni producción sin responsable. Rollback: desactivar trigger/rol/regla de financiación, pausar cola dedicada lógicamente, conservar datos/evidencia, revertir publicación de capacidades conforme a compatibilidad y revisar tareas pendientes; no borrar otras.
 
## Estado entrega documental
Auditoría estática y fuentes principales consultadas; todos los adaptadores, implementación, pruebas funcionales y despliegue NOT_RUN. No se modifican archivos de código ni el catálogo hijo. No se ha instalado ninguna capacidad, concedido rol ni programado automatización real. La siguiente tarea depende de autorización explícita y de resolver la identidad de Juan Finanzas.
