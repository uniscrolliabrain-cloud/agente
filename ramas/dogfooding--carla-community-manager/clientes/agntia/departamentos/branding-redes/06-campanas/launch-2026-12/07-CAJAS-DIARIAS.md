# Bandeja de publicaciones para el founder

Cada día Dxx tiene README, queue.json y referencias a carpetas de piezas por canal. Las carpetas se crean con piezas reales; no duplicar medios en cada canal si el asset canónico puede referenciarse. Paquete mínimo: post.md (copy final, CTA, hashtags opcionales), brief.json (tenant, brand, channel, accountRef, sourceRefs, revision, formato, claims, voiceProfile, estado), media-manifest.json (rutas, hashes, licencia, alt/subtítulos), publicar.md (pasos, horario propuesto, enlace, checklist), receipt.json solo al registrar resultado real. 

Estados: draft -> needs_media -> review -> approved -> ready -> scheduled/manual_pending -> published_verified o published_human_reported, outcome_unknown, rejected. No marcar ready si faltan medios requeridos, cuenta, autorización o revisión. Hashtags no obligatorios, evitar spam. Si no existe UI, GitHub es staging documental; no es store runtime, ni agenda durable.

Cada caja diaria incluye orden sugerido, canal, paquete y estado real. El founder puede copiar el texto y descargar medios; registrar URL real. Si Buffer programa un post, no repetir manualmente salvo reconciliación. 14 días de stock no implican publicar simultáneamente todo el inventario.
