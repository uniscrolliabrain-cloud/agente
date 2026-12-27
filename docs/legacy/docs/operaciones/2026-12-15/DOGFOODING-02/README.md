# DOGFOODING-02 — Cierre efectivo C8
Fecha 2026-12-15. Continuación de DOGFOODING-01, no reinicio.
Base padre fijada: d7426827ef56c045edf758ff16ef615af4b02ae5. Rama común de lanzamiento y recepción: `campaign/dogfooding-02/cierre`.

## Objetivo
Cerrar las capacidades reales pendientes, instalar distribuciones verificadas en el padre y demostrar ejecución gobernada, con recibos, desde LAIA y profesionales. El estado anterior no equivale a producción: 8/9 hijos fusionados, AG7 y AG11 convergidos, AG12 pendiente, 42/48 recibos localizados en el último inventario. Cloudflare Workers Build falla y sus logs no estaban accesibles. No certificar ni desplegar sin evidencia.

## Topología única de coordinación
Los doce leen este mismo punto de partida. Para evitar carreras, cada agente trabaja en su rama privada `campaign/dogfooding-02/agXX` en el repo asignado, creada desde el SHA real de base verificado; los hijos parten de main actual (AG06 recupera la rama anterior tras comparar). AG07/11/12 parten del commit de lanzamiento de la rama común, no de las ramas antiguas. No hacer pushes concurrentes de código a la rama común. Al final cada agente entrega en **esta misma rama común del padre** su informe final y un manifiesto de commits/PRs con repo, rama, SHA completo y evidencias. Los commits de hijos permanecen en su repositorio y se referencian por SHA/PR; Git no fusiona historiales de repos distintos como si fueran el mismo. Los tres carriles nativos se incorporan a la común mediante PR reconciliado. El orquestador integra las entregas y serializa merges. No sobrescribir informes ajenos; actualizar con lease o reintentar tras conflicto.

## Cuatro macroturnos obligatorios
MT01: biopsia de código, base real, inventario exportado, faltantes y primer cambio ejecutable. MT02: implementación y tests focales; publicar commits. MT03: artefactos, verificación de consumo/host y ejecución o prueba integrada. MT04: cierre de defectos, regresiones, handoff reproducible, PR y recibo final. Si existe bloqueo, dejar código útil y estado NOT_RUN/BLOCKED, no inventar resultado.

## Contratos de campaña
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. C8 existente, manifest y ejecutores paritarios; deny-by-default, fail-closed, identidad tenant/actor, permisos frescos, idempotencia, cancelación, revocación, evidencia y no secretos. No nuevos motores, no nuevas features fuera de misión, no sustituir lógica del hijo en el padre. No otorgar permisos automáticamente. Sin producción, envíos, publicación, cobros o efectos externos no autorizados. No desactivar tests, no falsear digests ni ampliar allowlists para pasar CI.

## Propiedad y dependencias
AG01–10 son responsables de sus capacidades y artefactos; AG07 toca solo integración nativa Google y sus pruebas. AG11 único escritor de composición central, vendor, lockfile raíz y pins. AG12 único escritor de proyección cognitiva, recibos y evidencia; cualquier cambio central lo solicita a AG11. Cambios transversales requieren handoff explícito y revisión. AG11 recibe artefactos en MT02/03; AG12 recibe inventario exacto y estado de registro, publicación y autorización de AG11; no esperar hasta el final para comunicar contratos.

## Gate final
Verificar código y artefacto por SHA, consumo limpio, manifests/digests, registro, bundle, roles, claims, aislamiento, revocación, cancelación, idempotencia y recibos; API/worker con la misma composición; CI completo, diagnóstico Cloudflare, aceptación LAIA con pruebas seguras y autorización explícita para cualquier prueba real. Main y despliegue solo después de revisión del orquestador. No confundir candidato, instalado, publicado, autorizado, ejecutado y certificado.
