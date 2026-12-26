# Capacidades, hijos y contratos

Los hijos aportan operaciones de software. El padre registra capacidades, gobierna autoridad, compone SOPs y proyecta resultados. No instalar por simetría ni crear cognición, memoria, identidad o SOP empresarial paralelos en cada hijo. Referentes profesionales no son permisos.

| Vertical | Referente | Resultado objetivo / integración candidata |
|---|---|---|
| Clientes | LAIA | CRM, tickets, SLA |
| Ventas | Marcos | Leads, dedupe, propuesta; Maps/Places si procede |
| Marketing | Marcos | Campañas y métricas |
| Redes | Marcos | Adaptación/publicación autorizada; Meta/LinkedIn |
| Comunicación | LAIA | Borradores y mensajes; Gmail/WhatsApp |
| Gestoría | Juan | Expedientes, borradores administrativos |
| Finanzas | Antonio | Facturas, conciliación, caja; banca/ERP según contrato |
| Legal | Juan | Cláusulas y expedientes; revisión/firma gobernada |
| Seguros | Juan | Pólizas, riesgos, vencimientos |
| Formación | Juan | Cursos, competencias y evaluación |
| Branding | Pedro | Tokens, brandbook y activos |
| Diseño | Pedro | Composición y exportación |
| Vídeo | Pedro | Transcodificación, edición, subtítulos |
| IAMotion | Pedro | Activos, movimiento, composición y UX |
| IADev | Pedro | Grafo de código, símbolos, inventario, contexto y patchsets |
| Ciberseguridad | Pedro | Inspección autorizada, hallazgos, remedio/retest |
| Sandbox | Pedro | Checkpoints, CAS, Git/Docker, presupuestos y ejecución aislada |
| WebStudio | Pedro | Diseño y producción web |

Primeros 16: catálogo AGNTES; últimos dos: ampliación técnica CODE. Nombres de rutas exactas y exports deben obtenerse del hijo; no inventar APIs. Estado de cada operación: pendiente hasta probar productor, contrato, consumidor y receipt. Ciberseguridad figura como tgz en package.json de main, no acredita wiring completo. IAMotion y Vídeo tienen contratos comunicados: [IAMotion](https://github.com/uniscrolliabrain-cloud/agntia-iamotion/blob/b4aa5e48fd658f6d0571a27560099dfef5ab5ebd/docs/AGNTIA-INTEGRATION.md), [Vídeo](https://github.com/uniscrolliabrain-cloud/agntia-video/blob/c7b75534f88a4f0a565ff8b826a164f89bfabd18/docs/AGNTIA-INTEGRATION.md). Otros contratos por localizar.

## Contrato de instalación obligatorio por hijo

Cada repositorio debe mantener docs/AGNTIA-INTEGRATION.md o equivalente: SHA y distribución reproducible (package, tgz, servicio o API según realidad), export/símbolo, versiones, comandos, licencia, capacidades disponibles y pendientes, schemas, configuración sin secretos, dependencias y permisos, timeout/retry/unknown, trazabilidad, prueba positiva/negativa, destino de datos y consumidor en padre, rollback. Contrastar léxico con IDs nativos; alias versionados, no enums duplicados. Fijar versión/lockfile y probar instalación desde checkout limpio antes de registrar.

Flujo: operación real → pin/version → adapter/handler → capability nativa → policy → runtime/SOP padre → resultado/receipt → persistencia/evento → grafo/Observer/vista. Conservar tenant, actor causal, correlación, aprobación, intento, procedencia y digest/versiones. Sin ejecución autónoma del hijo, credenciales globales ni éxito inventado. No todo trabajo humano o lectura requiere SOP.
