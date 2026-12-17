# MT42 — Recibo de convergencia MT28–MT41

Fecha: 2026-12-17. Mandatos: [MT35](MT35-MISION-SEGUNDA-CONVERGENCIA.md) y [MT42](MT42-MISION-CIERRES-FUNCIONALES.md). Rama `campaign/ux-convergencia-mt42`, desde main `441c7eeb1`.

## Resultado

Las diez ramas están integradas y probadas. La mayor parte son lecturas: no hay rutas, permisos, migraciones ni cambios de servidor. La novedad visible es que **Equipo** deja de decir «Todavía no conectado».

## Procedencia

Los diez HEAD coinciden con los del mandato MT42.

| Rama | HEAD | Merge |
|---|---|---|
| ux/conversation-communications (MT28) | b1b574f65 | dad5b80b7 |
| ux/company-learning (MT29, 30, 39) | c7955ffa9 | bf7ecca7c |
| ux/procedures (MT31) | 136729441 | ae5e0e12e |
| ux/code-observation (MT32, 33) | 453ef2e42 | b6e684473 |
| ux/composition (MT34) | 7e7a19e9a | 00e39a2ee |
| ux/closure-receipts (MT36) | 4b349ca6b | e795030e8 |
| ux/closure-documents (MT37) | 1f7c046a7 | e1556213f |
| ux/closure-editor (MT38) | 8a9d13822 | 0a357ce4e |
| ux/closure-navigation (MT40) | 49f58c094 | 438987b62 |
| ux/closure-work (MT41) | 484262451 | 38b74c94f |

Los archivos modificados son los de `git diff --stat 441c7eeb1...campaign/ux-convergencia-mt42`; todos están en `apps/web`, `apps/ui-lab`, `tests/conexion` y `docs/ux-audit`.

## Conflictos y defectos resueltos

| Ámbito | Problema | Solución |
|---|---|---|
| Agntia Code | La biblioteca de MT32 repetía la pantalla de ejecuciones de PR155, que además encarga y decide | **Descartado `CodeWorkLibrary.tsx`.** La pantalla gobernada recibe de MT32 la validación de la respuesta, la búsqueda y las etiquetas de evidencia |
| Agntia Code | Al abrir ejecuciones o campañas se desmontaba el chat | El chat permanece montado |
| Equipo | Sin aspecto propio, lector dentro del componente y dos archivos que solo diferían en mayúsculas | Mismas tarjetas que el resto del espacio, lector puro y `TeamDirectory.tsx` |
| Navegación | «Accesos rápidos» restaba altura al menú y ocultaba Analítica | Va al final de la lista, sin entradas repetidas |
| Navegación | Al cambiar de empresa, la vista heredada entraba en los recientes de la nueva | Solo cuenta lo que se abre después |
| WhatsApp | Se perdía el motivo de una conexión sin configurar | Se conserva ese aviso; los demás errores no se muestran en bruto |
| Recibos | Todas las operaciones se titulaban igual | El título incluye la capacidad |
| Agenda | «Hora transcurrida» solo cambiaba al recargar | Se actualiza cada minuto |
| Cartera | Fechas en bruto | Fecha legible |
| Editor | No compilaba con el verificador raíz | Importaciones con extensión |
| UI Lab | Fallaba en main desde PR151 por un ejemplo sin actualizar | Corregido |

Código duplicado retirado: la biblioteca de trabajos de MT32, y la historia, el reordenado y la inserción propios de `notebook-model`, que ahora usa `product/editor`.

### Pruebas existentes modificadas

Ninguna se ha eliminado. Cambian dos expectativas porque cambia el producto:

- `pilot-navigation.test.ts` y `qa-canonical-web.mjs`: Equipo pasa de «no conectado» a conectado, y el control de navegador exige ahora que lea `/api/company` y `/api/agent-personas`.
- `qa-canonical-web.mjs`: exigía que el redactor de WhatsApp estuviera deshabilitado. MT28 lo retira, y ahora se exige que no exista ningún campo de respuesta.

## Matriz por unidad

Todas están construidas. «Navegador» significa recorrido con servidor real, dos empresas y dos personas.

| Unidad | Consumidor | Fuente | En la interfaz | Prueba | Qué falta |
|---|---|---|---|---|---|
| P01 Presentación | Espacios conectados, Apps | — | Parcial | Tests | Presentación de resultados en el chat |
| P02 KPIs | Analítica | `/api/analytics/overview` | Sí, 5 indicadores | Tests y navegador | Importes, series y comparaciones; son registros consultados, no totales |
| P03 Kanban | Tareas | `/api/agent/tasks` | Sí, solo lectura | Navegador, con paginación | Mover y crear: falta puerto de planificación con revisión |
| P04 Agenda | Tareas › Calendario | `nextRunAt` | Sí | Navegador | Citas y vencimientos: no hay fuente. Solo abarca los registros cargados |
| P05 Decisiones y recibos | Revisiones, Observabilidad | Censo de efectos | Rechazo sí; recibos tras piloto | Tests | Evidencia externa para confirmar un efecto |
| P06 Documentos | Documentos | `/api/documents` | Metadatos | Tests y navegador | **Bloqueo:** contenido con permiso y revisión verificables |
| P07 Editor | Mi Empresa | `/api/company/notebook` | Sí | Navegador, 19 de 19 | Dictado: conservado, sin probar con micrófono |
| P08 Navegación | Menú, buscador | Navegador, por empresa y persona | Sí | Navegador | Sincronizar entre dispositivos; los chats fijados no se migran |
| P09 Conversación | Chat | Chat canónico | Sí, sin contexto de pantalla | Suite | **Bloqueo:** depende de PR144 |
| P10 Comunicaciones | WhatsApp | `/api/whatsapp/*` | Lectura | Tests y control público | La entrada no identifica la cuenta; responder sigue deshabilitado |
| P11 Conocimiento | Conocimiento | Cognición | Tras piloto | Tests | Activarlo es decisión aparte |
| P12 Directorio | Equipo, Cartera | `/api/company`, `/api/agent-personas`, `/api/portfolio/projects` | Sí | **Aislamiento certificado** y navegador | Clientes verificados; editar |
| P13 Formación | Formación | Catálogo del producto | Sí, catálogo completo | Navegador | No hay vídeos. La biblioteca dura la sesión |
| P14 Procedimientos | Tareas › Automatizaciones | `/api/chat-sop-catalog` | Lectura, hasta 50 | Navegador, con 403 | Editar, publicar y ejecutar. Un procedimiento activo no consta como ejecutable |
| P15 Desarrollo | Agntia Code | `/api/agent/code-work`, `/api/agent/code-campaigns` | Sí | Control público con respuestas simuladas | Ejecución real con motor: no probada |
| P16 Observabilidad | Observabilidad | `/api/observation` | Tras piloto | Tests | Recorrido con datos reales |
| P17 Composición | Apps | `ViewEnvelope` | Lectura | Tests | Desde el chat no está conectada; formularios deshabilitados |

`product/learning/progress.ts`, los controladores de movimiento y de decisión y los borradores del editor siguen sin consumidor.

## Las 198 capacidades

Clasificación por lectura de código y recorrido, según lo que ve una cuenta real en la web publicada. **No es una certificación individual.**

Conectadas 17 · Parciales 60 · Construidas tras piloto 31 · No conectadas 86 · Diferidas 4.

| Unidad | Conectada | Parcial | Tras piloto | No conectada | Diferida |
|---|---|---|---|---|---|
| P01 | AP08 | AN14 AC18 | OB28 | CH03 CH04 ME20 | — |
| P02 | — | CM01 AN01 AN02 AN03 AN04 AN05 AN06 AN07 AN08 AN09 AN10 AN11 AN12 AN13 | OB14 OB21 | ES06 CH05 CA10 EQ06 ME14 | — |
| P03 | TA01 | CM03 TA02 TA04 TA05 | — | ES01 ES02 ES03 ES05 ES08 TA03 EQ05 EQ14 CA07 | — |
| P04 | — | CM05 TA06 CA06 | OB10 | ES04 ES07 CA09 EQ07 KN07 KN09 | — |
| P05 | AC08 AC09 | CM02 CH07 CH10 TA07 CO05 | OB18 | CM04 ES09 CH06 TA08 CO04 CO07 AC10 AC12 AC13 | — |
| P06 | DO01 | DO02 CH08 | — | DO03 DO04 DO07 DO08 DO11 AC06 CA12 | — |
| P07 | ME01 ME02 ME03 ME04 ME05 | — | — | KN04 KN08 CA05 ME16 ME17 | — |
| P08 | FO02 | AP01 AP02 AP03 AP04 AP05 AP07 FO03 DO06 CA02 CA03 EQ04 | KN03 OB02 | DO05 KN10 AN18 | — |
| P09 | CH01 CH02 AC02 | CH09 ME07 AC07 AC11 | — | FO07 KN11 EQ13 OB27 | CH11 |
| P10 | — | CO01 CO02 CO08 | — | CO03 CO06 | CO09 CO10 |
| P11 | — | ME06 | KN01 KN02 KN06 | KN05 KN12 KN13 KN14 DO09 DO10 ME08 ME09 | — |
| P12 | EQ01 | CM06 CA01 EQ02 EQ03 EQ08 | — | CA04 CA08 CA11 EQ09 EQ10 EQ12 EQ15 ME10 ME11 ME12 ME13 | — |
| P13 | — | FO01 FO06 | — | FO04 FO05 AC16 | — |
| P14 | — | TA09 | OB16 OB17 OB24 | EQ11 ME15 ME18 ME19 | TA10 |
| P15 | AC01 AC04 | AC03 AC05 | OB23 | AC14 AC15 AC17 | — |
| P16 | — | — | OB01 OB03 OB04 OB05 OB06 OB07 OB08 OB09 OB11 OB12 OB13 OB15 OB19 OB20 OB22 OB25 OB26 | — | — |
| P17 | — | AP06 | — | CM07 AN15 AN16 AN17 | — |

## Evidencia de aislamiento

`tests/conexion/team-space-isolation.test.ts`, con la aplicación y las políticas reales: cada empresa lista solo a sus miembros (propietario y empleada), una respuesta de otra empresa se rechaza, no se puede cambiar a una empresa ajena, la pertenencia retirada corta la lectura al momento y sin sesión no hay datos. `ag01-persona-selection-r3` cubre que una identidad de otra empresa no aparece.

En navegador: un cambio de empresa con la lectura a medias no deja datos de la anterior, y las preferencias usan una clave por empresa y persona.

## Pruebas

| Comprobación | Resultado |
|---|---|
| Suite completa, sobre la unión con Equipo conectado | PASS: 2313 pasan, 0 fallan, 29 omitidas y 5 pendientes |
| `pnpm test:web` | PASS, 130 de 130. Las pruebas de MT28–MT41 se han ejecutado por primera vez |
| Tipos (raíz, web y UI Lab) y compilación | PASS |
| `audit:` layers, bridges, anchors, console, tenant-default, idempotency, contracts, coherence | PASS |
| Navegador con servidor real, 1280 y 390: dos empresas y dos personas, cambio a mitad de petición, 403, red caída, sin almacenamiento, paginación y recarga | PASS, 109 de 109 |
| Editor con servidor real: bloques, deshacer, autoguardado, recarga y conflicto entre pestañas | PASS, 19 de 19 |
| `qa-canonical-web.mjs`, producción y demo | PASS |
| CI, certificación independiente y despliegue | Ver «Integración y despliegue» |
| Cuenta real en producción, lector de pantalla, Safari, dictado y voz | NOT_RUN |

Los datos de los recorridos se sembraron para la prueba; no son datos de producción.

## PR abiertos

- **#144** aporta contexto de pantalla al chat y otro `RealTeam`. No se ha fusionado. Choca con esta rama en `LivePortfolio.tsx` y `TeamWorkspace.tsx`: al retomarlo, conservar `TeamDirectory` y traer solo el contexto.
- **#146** y **#147** no se han tocado. PR155 y PR156 ya cubren la ejecución y las campañas que también propone #147.

## Bloqueos de infraestructura

1. Contenido documental: `/api/files/:id/content` no comprueba permisos como el catálogo ni devuelve revisión.
2. Planificación editable: no existe un puerto con revisión.
3. Bandeja: la entrada no incluye la cuenta receptora.
4. Recibos: no hay evidencia externa enlazada.

## Vuelta atrás

Revertir el merge del PR en main y dejar que se publique la web. No hay migraciones ni cambios de servidor. Las preferencias guardadas en el navegador son inocuas.

## Integración y despliegue

Pendiente en el momento de escribir esta versión.
