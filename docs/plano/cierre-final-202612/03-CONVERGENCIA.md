# Coordinación, bitácora y convergencia

Rama común: plano/cierre-final-convergencia. Cinco ramas acumulativas dedicadas, 7 MT cada una. Coordinador: AG1 en función integradora (no sustituye a Claude). Antes de cada MT: fetch main, rama propia y convergencia, revisar cambios de Claude y reservas. No rebase de commits publicados; merge de main en carril solo tras revisar hunk y coordinar conflictos, sin force. Publicar patchsets en carril. No mezclar candidatos ajenos dentro de carriles salvo dependencia concreta aprobada y registrada.

## Bitácora única
plano/cierre-final-convergencia:docs/plano/cierre-final-202612/BITACORA.md. Consultar con git fetch origin plano/cierre-final-convergencia y git show FETCH_HEAD:docs/plano/cierre-final-202612/BITACORA.md. Escribir solo append mediante API GitHub o worktree separado a partir de la punta remota, push fast-forward sin force; si hay carrera, releer y reaplicar append. No incluir cambios de bitácora en commits de carril. Reserva: hora UTC, AG/MT, ruta/símbolo, motivo, estado, SHA; liberar al publicar. Peticiones y respuestas con productor, consumidor, contrato, criterio, bloqueo y próximo responsable. No bloquear toda la campaña por una petición.

## Integración
AG1 recoge candidatos por SHA y revisa manifiesto de blobs, historial de cada carril, diferencias de main/Claude, duplicados y conflictos. Cada incorporación preserva padres y código vigente; cambios posteriores se recuperan explícitamente. No hacer merge a ciegas; si el kernel de Claude no está certificado, no marcar el circuito integrado certificado. Bitácora se conserva. Integración progresiva a convergencia cuando haya entrega, congelación final después de MT07 de todos. Verificar los 35 informes, pruebas descubiertas, scope excluido y dependencias. La rama común no coincide con los patrones push actuales de CI; los carriles sí, incluso documentación salvo exclusión histórica. Convergencia requiere workflow_dispatch manual (no se modifica CI); coordinador usa CI del SHA exacto y gates faltantes. Si CI no puede ejecutarse, NOT_RUN y no certificado.

## Gates
Node22, pnpm install --frozen-lockfile, pnpm typecheck, pnpm exec tsc --noEmit, pnpm --filter @agente/web typecheck, pnpm test, pnpm test:capacidades, pnpm test:arquitectura; pnpm audit:layers, audit:bridges, audit:anchors, audit:console, audit:tenant-default, audit:idempotency, audit:contracts y audit:coherence; pnpm verify:slice --only smoke; pnpm verify:server-dist, pnpm test:code-pmv, pnpm test:computer, QA canónica web, PG17 RLS real y pgvector cuando proceda, C11 y tres empresas. Ejecutar sin red/efectos en fixtures, conservar logs sanitizados. No aceptar skips como PASS. No asumir fallos históricos sin evidencia. Si falla, arreglo focal por dueño, nuevo SHA y repetición de gates.

## Salida
Informe B11 conjunto con 35 entregas, cobertura de lo_que_falta, riesgos, decisiones, exclusiones y gates. Reconciliar último main (incluido Claude), certificar SHA exacto, preparar fast-forward sin force. Founder autoriza merge final y cualquier despliegue. No repetir autorización de una campaña anterior como si fuera de esta. Jardinería solo después.

## Revisión 2 — 2026-12-12
Leer [UPDATE-KERNEL.md](UPDATE-KERNEL.md), vinculante. C4/C5, procedure v2, task operation, package-tools y puente Slow presentes. No reconstruir. Conservar 35 MT, ledgers y reservas. K-REV01 listado pendiente, Claude dueño. Distinguir admisión de efecto confirmado; riesgos K-REC02/03/K-SEC04/K-C8-05 requieren pruebas. No activar producción.
