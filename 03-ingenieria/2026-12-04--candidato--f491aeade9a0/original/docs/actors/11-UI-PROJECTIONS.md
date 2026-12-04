# Proyecciones UI y patchsets propuestos
Estado: contrato aislado; ninguna interfaz existente modificada.
## Landing
apps/web/src/landing/Landing.jsx: conservar arrays, textos, retratos, orden, animaciones y laiaReply. Futuro adapter agrega identityId explícito por entrada, sin alterar render. Gate: igualdad de contenido y capturas antes/después. No convertir demo en chat real.
## UI Lab
apps/ui-lab/src/team-v1/TeamCard.tsx: sustituir lookup por nombre solo tras inventario de assets y tabla explícita de IDs. company-v2/company-data.ts, documents-explorer/model.ts y knowledge-v1/model.ts: mantener datasets, añadir referencias explícitas; preservar humanos y simulación. Gate: paridad de rutas, contenido y screenshots.
## App real
apps/web/src/components/team/data.ts: no unir por nombre. Resolver tenantId/personaId desde fuente autorizada; identidad global opcional hasta migración. No consumir datos editoriales como presencia real. Mi Empresa, Agntia Code y demás workspaces deben recibir proyección servida por VIVA, no leer filesystem de clientes.
## Contrato
actorCardSchema distingue editorial, simulation y operational. Evidencia referenciada no significa evidencia comprobada. Consumidor operativo debe verificar scope y receipt mediante VIVA. selectActorCard opera sobre colección previamente aislada; rechaza duplicados en vez de elegir arbitrariamente.
## Orden
1. VIVA acuerda identificadores y contratos servidos.
2. Tabla explícita de correspondencias y pruebas de paridad.
3. Adapter de landing y UI Lab sin cambios visuales.
4. Proyección operativa autorizada y pruebas de aislamiento.
5. Habilitación por workspace aprobada.
No ejecutar estos patchsets durante trabajo paralelo sin coordinación.
