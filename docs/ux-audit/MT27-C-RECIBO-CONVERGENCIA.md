# MT27-C — Recibo de convergencia MT00–MT26

Fecha: 2026-12-16. Mandato: [MT27-C-MISION-CODEX](MT27-C-MISION-CODEX.md). Rama `campaign/ux-convergencia-mt26`, PR #149.

## Procedencia

Base inicial `2a8feb920`; durante el trabajo entró en main el PR #148 (chat) y se integró (`a5c387da4`). Los seis HEAD coincidían con los del mandato.

| Rama | HEAD | Merge local |
|---|---|---|
| ux/product-base | 4a926b97d | 5f876d582 |
| ux/work-organizer | 0db6f8d2d | 63ef1f117 |
| ux/metrics | 4586a0717 | f4182bf37 |
| ux/decisions-receipts | bb8c0ed0b | 402a08ff2 |
| ux/documents-knowledge | aa00c0ef1 | 6669ac263 |
| ux/navigation | e0908252f | 95f8dbbe4 |
| ux-audit (documentación) | a2de71f82 | incluida |

No hubo conflictos entre ramas. No se descartó ninguna entrega. No se incluyó ninguna otra rama `ux/*` ni PR abierto.

## Defectos encontrados y corregidos

| Ámbito | Defecto | Corrección |
|---|---|---|
| Pruebas | `apps/web/tests` no lo ejecutaban ni `pnpm test`, ni el gate, ni la CI | Incluidas en `pnpm test` y en `gate-report`; `pnpm test:web` para ejecutarlas solas |
| Conocimiento | `library.ts` no compilaba | Tipo de relación explícito |
| Conocimiento | El contenido abierto se borraba y reaparecía cada 15 s al revalidar | Se conserva mientras la fuente lo confirma y se retira cuando deja de hacerlo |
| Tareas | Perdidos el filtro por persona y los nombres | Nombres desde `GET /api/agent/roles`, ya existente; sin nombre se muestra «Con responsable», nunca el identificador |
| Tareas | Dos buscadores según la vista, tres búsquedas distintas y fechas en bruto | Un buscador y una sola lógica (`product/work/model`) |
| Buscador | Resultados de la consulta anterior visibles un instante; petición sin cancelar; excluía los espacios piloto | Resultados ligados a su consulta, cancelación y `isPilotSpace`; añadidos los destinos conectados que faltaban |
| Métricas | Un ratio parcial parecía tasa global; importe parcial vacío daba 0; filas sin fecha o periodo inválido daban cero completo | Devuelven «sin dato» con su cobertura |
| Métricas | Porcentajes e importes sin unidad | `measureLabel` |
| Métricas | Se perdió el aviso de consulta recortada | «Hay más registros de los consultados» |
| Documentos | El lector aceptaba contenido sin revisión, de otro formato o de otro tamaño | `previewable`: misma revisión, formato y tamaño, con límite |
| Documentos | Filtro con formatos repetidos («Imagen» dos veces) | Filtro por formato visible |
| Recibos | Un registro que se citaba a sí mismo constaba como confirmado | Exige evidencia distinta del propio registro |
| Revisiones | Digests e identificadores en primer plano y errores de esquema en bruto | Se reutiliza `DecisionCard`; los datos técnicos quedan plegados |

## Capacidades

| Capacidad | Estado |
|---|---|
| Tablero y listas de Tareas | Conectada, solo lectura |
| Indicadores de Analítica (5) | Conectada; registros consultados, no totales globales |
| Documentos: buscar, filtrar, ordenar, ficha | Conectada, solo metadatos |
| Buscador global | Conectada; abre la sección, no el registro exacto |
| Rechazar una revisión con `DecisionCard` | Conectada al contrato existente; aprobar sigue sin ofrecerse |
| Conocimiento | Parcial: construido y probado, pero el espacio solo se abre con `VITE_KNOWLEDGE_PILOT` o `VITE_CONNECTION_PILOT`, que el despliegue público no define |
| Operaciones de bloques del editor | Parcial: solo en la demo |
| Mover trabajos | No conectada: falta contrato de planificación con revisión |
| Vista previa de documentos | No conectada: falta un puerto de contenido autorizado que entregue la revisión |
| `ReceiptCard`, controlador de decisiones, borradores e historial, relaciones, favoritos y recientes | No conectadas: sin fuente o consumidor acreditado |

## Pruebas

| Comprobación | Resultado |
|---|---|
| `pnpm test:web` | PASS, 97 de 97 (baseline de main: 44) |
| `tsc --noEmit` raíz y web; build web | PASS |
| `audit:` layers, bridges, anchors, console, tenant-default, idempotency, contracts | PASS |
| Recorrido en navegador con servidor real y dos empresas, escritorio 1280 y móvil 390 | PASS, 83 comprobaciones |
| Errores, permisos, respuesta tardía, teclado, cambio de empresa, demo, revisiones y conocimiento | PASS, 15 comprobaciones; revisiones y conocimiento con respuestas simuladas |
| `qa-canonical-web.mjs` en configuración de producción y de demo | PASS |
| CI sobre `0c9b9c8de`: suite completa | PASS: 2202 pasan, 0 fallan, 29 SKIP, 5 TODO; capacidades 110 de 110 y arquitectura 35 de 35 |
| Certificación del observatorio (`certificar`) sobre `0c9b9c8de` | PASS |
| Lector de pantalla, Safari y datos productivos | NOT_RUN |

## Integración y despliegue

- PR #149 fusionado en main: `c94793dba52fc6ccb55017868e7a348fccb76cd9`.
- CI de main sobre ese SHA: suite completa e integración con red y Docker, PASS.
- Workflow «Vercel canonical web» (ejecución 49926712533): PASS. `https://www.agntiapro.com/version.json` sirve ese SHA, la API responde y el recorrido de navegador pasó antes de publicar y de nuevo sobre el dominio público.
- Ese recorrido usa respuestas de prueba: no se ha entrado con una cuenta real en producción (NOT_RUN).
- La API no se ha desplegado: no hay cambios de servidor.

## Observaciones fuera de alcance

- `globalSearch` (servidor) no separa palabras: la expresión `/\\s+/` busca una barra invertida literal, así que «presupuesto Rizos» solo encuentra esa frase exacta. Es un cambio de backend y no se ha tocado.
- El buscador devuelve entregables de agentes y los envía a Documentos, que lista archivos registrados: pueden no aparecer allí.
- `notebook-model` y `product/editor` conservan operaciones parecidas. No se unificaron para no interferir con el PR #144, que modifica el cuaderno.
- «Workers Builds: agente» (Cloudflare) falla en las ramas y pasa en main.

## Rollback

Revertir el merge del PR #149 en main. No hay migraciones, endpoints, permisos ni cambios de servidor.

## Reanudación

MT27 funcional (conversación contextual) parte de main ya integrado. Antes de escribir código conviene decidir los PR #144 y #146: el #144 ya aporta contexto de pantalla a los dos chats y se solapa con MT27.
