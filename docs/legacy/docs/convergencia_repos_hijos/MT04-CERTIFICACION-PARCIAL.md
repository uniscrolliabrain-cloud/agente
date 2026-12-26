# MT04 — Certificación parcial y bloqueos operativos
Fecha 2026-12-13. CI del commit 94695bb: [run 49145096132](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49145096132), frozen install PASS, typecheck PASS, 89/89 pruebas PASS, dist PASS. No certifica diez instalaciones productivas.
## Dependencias
- AG01: proveedor de delegación de un uso y conexión autorizada; no se localizó implementación en main buscando GovernedReadGrant. La auditoría concurrente D045 identifica incompatibilidad de revisión de external_write en AuthorityGate/runner. Impacta Cyber y Vídeo; no eludirla.
- AG04: SDK firmado, artefacto, resolución de caso y autorización; lectura solamente.
- AG05: artefactos, productor y lector de publicación aprobada. Posible colisión de nombres @agntia/domain con otros hijos.
- AG06: CI hijo produjo artefacto 16674904919; descargado fuera del repo. Aún no vendorizado. Resolver proyecto autorizado y D045.
- AG08: SDK vendorizado y prueba instalada; no se localizó productor de snapshot autorizado en main.
- AG09: SDK vendorizado y prueba vertical sintética; no se localizó productor de redes-approved-projections en main. No usar membresía sola para conceder acceso a recursos.
## Criterios de cierre
No confundir catálogo estático, registro, publicación, autorización, despacho y recibo. No usar fixtures de tests como datos de producción. Cada puerto debe enlazar a la fuente canónica del padre, y verificar revisión, tenant, actor y permisos vigentes. No activar ni desplegar. Los bloqueos de núcleo se remiten a la campaña de núcleo, sin reescribirla aquí.
