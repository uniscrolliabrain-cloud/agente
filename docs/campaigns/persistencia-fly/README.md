# Campaña de persistencia y coste en Fly

Se preparan doce ramas de ejecución para certificar el Store y cada circuito contra PostgreSQL limpio. Se define el coste junto al comportamiento y se ensaya la migración por dominio con una sola fuente escritora en cada fase.

Base de código `c783baed391d7df8bb1568dbeaee0a914629a8f6`. Fuente forense fijada en `26c02d6c42276d393ecd8e0d47b2a2c78eaa4901`. El censo asigna 166 referencias documentales, con solapamientos, a un responsable principal. Son 143 entradas de arranque y persistencia más 8 de UX, 11 de observabilidad y 4 ampliaciones de coste. [Biopsia y política](https://github.com/uniscrolliabrain-cloud/agente/tree/26c02d6c42276d393ecd8e0d47b2a2c78eaa4901/docs/biopsia-minimalismo)

## Lanzamiento

Pasa al agente su enlace de rama y el siguiente mensaje.

> Lee AGENTS.md y docs/campaigns/persistencia-fly/PROMPT.md. Ejecuta el único encargo asignado a esta rama en el README de la campaña. Completa los tres macroturnos y deja los commits y el recibo en esta misma rama.

| Agente | Encargo | Oleada | Prompt | Rama |
| --- | --- | --- | --- | --- |
| AG01 | Arranque y probes | Primera oleada | [AG01.md](AG01.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag01-arranque) |
| AG02 | Store, conexiones y RLS | Primera oleada | [AG02.md](AG02.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag02-store-rls) |
| AG03 | Identidad, membresías y sesiones | Segunda oleada | [AG03.md](AG03.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag03-identidad) |
| AG04 | Eventos, secuencias y auditoría | Primera oleada | [AG04.md](AG04.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag04-eventos-auditoria) |
| AG05 | Workers, colas, leases y SOP | Segunda oleada | [AG05.md](AG05.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag05-workers-runtime) |
| AG06 | Chat, hilos e historial | Segunda oleada | [AG06.md](AG06.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag06-chat-historial) |
| AG07 | Cognición, memoria, RAG y grafo | Segunda oleada | [AG07.md](AG07.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag07-cognicion-rag) |
| AG08 | Proyecciones y carga de workspaces | Segunda oleada | [AG08.md](AG08.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag08-proyecciones-workspaces) |
| AG09 | Observación y coste en reposo | Segunda oleada | [AG09.md](AG09.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag09-observabilidad) |
| AG10 | Inventario, exportación y restauración | Segunda oleada | [AG10.md](AG10.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag10-migracion) |
| AG11 | Medición, fixtures y gates | Primera oleada | [AG11.md](AG11.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag11-medicion) |
| AG12 | Reauditoría independiente y convergencia | Cierre | [AG12.md](AG12.md) | [Abrir rama](https://github.com/uniscrolliabrain-cloud/agente/tree/campaign/persistencia-fly/ag12-reauditoria) |

1. Empiezan AG01, AG02, AG04 y AG11. Acuerdan sus contratos en recibos antes de modificar los puntos de composición compartidos.
2. AG03 y AG05–AG10 pueden medir y probar fixtures desde el inicio. Incorporan los contratos de la primera oleada cuando exista un SHA verde y revisable. La dependencia limita el cableado, con trabajo independiente en paralelo.
3. AG12 integra y reaudita en `campaign/persistencia-fly/cierre` después de que lleguen las entregas. Cada agente deja sus commits en su rama y su SHA final en el recibo. La convergencia se hace de forma serial y comprobable.

[Condiciones vinculantes de cierre](CIERRE.md) · [Encargo común](PROMPT.md) · [Auditoría de partida](AUDITORIA-BASE.md) · [Censo](CENSO.json) · [Infraestructura](INFRA.md) · [Integración y segunda auditoría](CONVERGENCIA.md)
