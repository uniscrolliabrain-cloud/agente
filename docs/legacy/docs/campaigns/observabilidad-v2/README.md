# Campaña Observabilidad V2

Rama exclusiva: `campaign/observabilidad-v2`.
Base fija del primer turno: [4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52](https://github.com/uniscrolliabrain-cloud/agente/commit/4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52).
Ventana de arqueología: 2026-12-15 00:00 UTC a la fecha del corte 2026-12-22 16:05 UTC.

**Objetivo:** reparar el observatorio existente, no construir un sistema de observación alternativo. Reusar censo, lentes, bus, recibos, métricas y sondas nativas. Distinguir existencia estática, composición, ejecución, persistencia y resultado real, siempre por SHA, entorno, periodo y cobertura.

El operador personal de Termux/PostgreSQL es un perfil de ejecución de primera clase; el remoto es otro perfil. No retirar invariantes de autoridad, aislamiento, idempotencia ni trazabilidad; no abrir el móvil a Internet para satisfacer el observatorio. No publicar secretos, conversaciones, historias profesionales o documentos; no activar tenants, sondas con efectos ni cambiar infraestructura. El informe de un SHA no representa automáticamente el HEAD.

| MT | Acción | Entregable y criterio de aceptación | Estado |
|---|---|---|---|
| 01 | Censo de commits y contraste con código; primera reparación focal | MT01.md, primer-padre.tsv, regresiones de pruebas: publicar SHA, hallazgos, límites | Parcial: inventario y reparación focal hechos; typecheck/suite global NOT_RUN |
| 02 | Mapa de composición real | Mapa productor→consumidor por perfil: Termux, API, worker de tareas, cognición, Computer, navegador; rutas y flags comprobados | Pendiente |
| 03 | Auditoría de colectores y workflow | Inventario exhaustivo de scripts, fuentes, contrato y consumidor, efectos, cobertura, fallo; reproducir falsos éxitos y NO_DATA | Pendiente |
| 04 | Contrato de evidencia | Identidad SHA/run/env/periodo, estado de cobertura, comparación segura y última publicación vs HEAD; compatibilidad histórica y tests | Pendiente |
| 05 | Kernel, Runtime, persistencia | Señales de decisión/claim/recibo/recovery, readiness por perfil, PostgreSQL local consultado solo en entorno autorizado | Pendiente |
| 06 | Fast, Slow, conocimiento | Señales de salud/lag, proyección y revocación, frescura dossier, latencias separadas; pruebas sin proveedor ficticio presentado como real | Pendiente |
| 07 | Empresa, profesionales, agenda, SOP | Observación de roster publicado, historias validadas, agenda vs ejecuciones, procedimientos y efectos; nunca inferir resultados empresariales de planes | Pendiente |
| 08 | UX y capacidades | Pruebas sobre frontend operativo distinto de WeLabs/fixtures; tiempo hasta contenido visible, terminal, persistencia, instalación y autorización | Pendiente |
| 09 | Infraestructura y seguridad | Perfil local/remote, uso de recursos, firmas y logs saneados, dependencias y exposición efectiva, proveedores efectivamente conectados | Pendiente |
| 10 | Informe diario y certificación | Índice/artefactos/manifest, integración regresión, verificación del SHA exacto, estado explícito de cada fuente, no publicar desde rama experimental | Pendiente |

Los nodos posteriores no son instrucciones para activar efectos; requieren revisión del código del SHA de partida y autorización vigente. No fusionar ni desplegar sin autorización del fundador.
