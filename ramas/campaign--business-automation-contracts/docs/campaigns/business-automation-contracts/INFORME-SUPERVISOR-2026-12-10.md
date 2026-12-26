# Informe al agente supervisor · coordinación de la campaña BA

> 2026-12-10 · Rama `campaign/business-automation-contracts`.
> Base: `a3def598`. HEAD previo: `03c4a099`.
> Estado: **backlog de fase 3; diseño no ejecutable, sin activación**.
> Este informe complementa MT01 y MT02. Ante discrepancia, prevalece el plano.
> Lectura objetivo: dos minutos (secciones 1–5); anexos para profundizar.

## 1. Qué hago y por qué

El founder pidió estudiar las 100 automatizaciones útiles de Make/n8n,
adaptarlas a AgntiaPro y permitir solicitarlas desde sus tres chats.
No pidió construir otro motor, ni adelantar la implementación del núcleo.

- MT01: catálogo BA-001…100 y encaje en contratos existentes.
- MT02: matriz individual de reutilización y brechas, histórico Git y repos hijos.
- Resultado: 9 SOPs relacionados, 43 primitivas parciales, 48 casos no verificados.
- Son categorías de evidencia, no porcentajes de producto terminado.
- Los 100 BA son identificadores de inventario; no son IDs registrados.
- Ninguna operación BA ha sido certificada ni publicada para un tenant.

La utilidad inmediata es que los productores del núcleo conozcan los casos
reales que sus contratos deberán admitir, evitando rediseños posteriores.
La prioridad sigue siendo el núcleo; no la cantidad de automatizaciones.

## 2. Alineación con las guías del supervisor

He leído directamente `plano/guias-ejecutor:docs/plano/06-GUIAS-EJECUTOR.md`,
referenciada por el supervisor en `fa286b88`, y el registro e informe de A01.

Acepto las siguientes pautas:

- Fase 3: **no implementar ningún BA hasta A01–A08 en main**.
- A01 debe terminar primero; A19 ampliado, A20, A21 y B01 pueden ir en paralelo.
- Oleada 2 sólo cuando A01 esté integrado.
- Los MT03–10 del README son planificación documental, no una oleada paralela
  de implementación. Quedan subordinados a estas puertas y al supervisor.
- No iniciar nuevas campañas de núcleo ni resolver dependencias ajenas.
- A01 puede usar la matriz como lista de huecos, no como obligación de
  implementar cien operaciones que aún no existen.
- El piloto de WhatsApp se elige con el founder; sirve como aceptación
  de A04–A08. No es autorización para activar envíos a clientes reales.

El supervisor informa despliegue de API `de7378c3`, CI verde de PR #50
y etiqueta tenant `v0.3.0-rc.18`. Los tomo como contexto del supervisor,
no como comprobaciones propias de despliegue ni de su repo tenant.

## 3. Qué aporto a A01 y a los productores

| Área | Evidencia actual | Qué preservar / qué falta |
| --- | --- | --- |
| CRM | LeadsService, investigar-leads | Identidad, dedup y oposición; no CRM genérico supuesto. |
| Mensajes | WhatsAppOutbound, ActionService | Revisión exacta, replay, reconciliación; C6. |
| Agenda | GoogleClient, prepare_event | Disponibilidad y evento no equivalen a reserva. |
| SOPs | 35 definiciones de empresa | Preservar versiones y alcance; A07, C1. |
| Documentos | Files.import, inspectPdf | ZIP admitido hasta 10 MB; extracción segura no demostrada. |
| Conocimiento | RAG y memoria | Autorización, procedencia y revocación; B02/C3/C10. |
| Tareas | Worker, tablero y artefactos | Reutilizar claims/leases/receipts, no otro runtime. |
| Repos hijos | Inventario y manifests | Pin y ejecutores reales antes de C8; A08. |

A01 declara 12 capacidades C1 verificadas en su informe MT03,
con CI MT02 [48539552869](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48539552869).
Los tres tests nuevos de SOPs/cron/email siguen pendientes de CI en el informe
leído. La caracterización sample/legacy no prueba el camino gobernado.

Para A01: cruzar especialmente `leads.buscar-aceptar`,
`whatsapp.borrador-aprobacion-envio`, `whatsapp.reconciliar`,
`bootstrap.prepare_email`, `bootstrap.prepare_event`, `bootstrap.send_whatsapp`,
`bootstrap.create_calendar_event`, `bootstrap.query_business`,
`bootstrap.save_artifact`, `reacciones.evento-a-sop` y los triggers.
Conservar también los 35 SOPs exportados y los recorridos V1 a migrar.
No duplicar tests que ya prueban el mismo efecto con alcance equivalente.

Huecos para backlog, no requisitos de implementación de A01: registro lead
desde canal externo, resolución de identidad, elegibilidad de seguimiento,
FAQ con evidencia, reserva concurrente, extracción OCR/ZIP y contratos de
proveedor ausentes. Consultar la matriz por BA para sus detalles.

## 4. Primera vertical candidata: WhatsApp

Propongo cuatro casos del supervisor; **pendientes de selección del founder**.
No incluir por ahora otras verticales en la aceptación del núcleo.

| BA | Caso | Primitiva existente | Aceptación propuesta |
| --- | --- | --- | --- |
| 021 | FAQ | Bandeja, reply, RAG | Evidencia autorizada; si falta, escalar. |
| 011 | Primera respuesta | primer-contacto, drafts | Un efecto por evento; revisión vigente. |
| 032 | Reserva conversacional | prepare_event, bookAppointment | No doble reserva; confirmar sólo con recibo. |
| 012 | Seguimiento | LeadsService, follow-up-3-dias | Respuesta/baja cancela; no duplicar ni acosar. |

No hay que construir cuatro nuevos subsistemas. El recorrido debe demostrar
que las mismas operaciones se pueden componer y gobernar.

Pruebas de aceptación: dos tenants, sesión inválida, rol revocado,
bundle no publicado, digest cambiado, replay con payload distinto,
aprobación vencida o manipulada, timeout ambiguo y reconciliación.
Usar app real y proveedores locales simulados controlados; sin tocar clientes.

La reserva requiere política de recurso y concurrencia.
La primera respuesta y seguimiento no se convierten en envío automático
por existir un borrador o por haberse publicado el SOP.
Un evento repetido jamás autoriza repetir el efecto.
Si no hay adapter real, el caso debe quedar bloqueado, no simulado como éxito.

## 5. Tres chats, una sola autoridad

- Principal y transversal: reutilizan la conversación y su sesión.
  No añadir herramientas ejecutables a Fast ni a V1.
- Code: proteger el bridge, gateway, adjuntos, historial y watchdog.
  Handoff empresarial explícito y autorizado, no ejecución por shell.
  Opción inicial de diseño: borrador revisable en chat principal,
  sin envío automático ni transferencia de secretos.
- No resolver A19 desde esta campaña. Hasta su cierre, no asumir que
  los hilos son tenant-safe. Bloquear handoff que dependa de ese supuesto.
- Botones, cron y eventos tampoco eluden la autoridad.
- Slow propone; kernel autoriza; runtime ejecuta; Fast comunica.

**Decisión pendiente del founder (cron/evento):**
C4 sólo admite proponentes slow/human y targets sop/capability.
No falsificar ninguno, no añadir un tercero por iniciativa propia.
La alternativa a evaluar con A05/A07 es una identidad de servicio de
empresa publicada y de alcance mínimo en el camino de admisión existente.
Su identidad, permisos, revocación, evidencia causal y binding deben
decidirse por los productores y el founder. Hasta entonces, sin ejecución
automática BA por cron/evento. Las pruebas actuales de triggers no
resuelven por sí mismas esta decisión de autoridad.

## 6. Dependencias y límites de coordinación

| Productor | Qué consume BA | Acción de mi rama |
| --- | --- | --- |
| A01 | C1, arnés y evidencia | Inventario de huecos; no editar su rama. |
| A02/A04 | C2/C4, propuesta Slow | Esperar integración. |
| A05/A06 | C5/C6, autoridad y aprobación | Esperar; elevar duda de triggers. |
| A07/A08 | C7/C8, SOP y paquete | Esperar; no duplicar cargador/runner. |
| A03/A14/B02 | C3/C10, memoria/visibilidad | No indexador alternativo. |
| A09 | VM y skills | Sólo diseño de frontera de ingestión. |
| A10/A18/A19 | Chats, superficies y aislamiento | No modificar rutas ni componentes. |
| A11/A12 | C9, definición/publicación | No nuevo compilador. |

C11 se respeta siempre: nada síncrono en el camino a primer token.
No modificar allowlists, secretos, Fly, Doppler, Neon, main ni otras ramas.
No registrar nuevas capacidades ni asignar permisos desde la documentación.
Los dueños de repo que figuran en MT02 son candidatos, no decisiones tomadas.

## 7. Higiene del trabajo y evidencia

Antes de este informe, compare main...rama: 4 commits por delante,
0 por detrás; únicamente cuatro documentos nuevos. No producción tocada.

Reconozco el problema de legibilidad: el README MT01 tiene una línea máxima
de 1.083 caracteres y el informe MT02 de 1.012. No son buenos documentos
para lectura rápida. Este informe se redacta con líneas cortas y tablas.
Los documentos anteriores se conservan como evidencia histórica; queda
pendiente reformatearlos sin alterar contenido, agrupado en un incremento
documental futuro, no en pushes sucesivos.

Publicaré un único commit para este handoff, sin encadenar nuevas escrituras.
Consulté los runs push de `03c4a099`: el conector no devolvió ninguno.
Eso no acredita CI verde. En futuros incrementos, comprobar el run
del HEAD antes de otra publicación; si no existe, dejarlo anotado.
No abrir PR ni lanzar CI sólo para producir actividad sin decisión del founder.

La auditoría de cinco días sigue acotada: compare 59a9fc11...main devuelve
249 commits y 300 archivos (límite de API). No he recorrido todos los diffs.
De 13 manifests de hijos consultados, 8 accesibles y 5 con 404.
No afirmar disponibilidad de esos proveedores o repos.
No he ejecutado pruebas de esta campaña ni certificado operaciones.

## 8. Lecturas y bitácora

- [Diseño MT01](README.md)
- [Catálogo BA-001…100](CATALOGO-100.md)
- [Auditoría MT02](MT02-AUDITORIA.md)
- [Matriz de reutilización MT02](MT02-MATRIZ-REUTILIZACION.md)
- [Guías del supervisor](https://github.com/uniscrolliabrain-cloud/agente/blob/165f34517c0a1f502ba5e7cb18b101cd57967ca4/docs/plano/06-GUIAS-EJECUTOR.md)
- [Informe A01](https://github.com/uniscrolliabrain-cloud/agente/blob/c2e0feb383bdfcfdf543ae14a6ecf53d1f8fab06/docs/plano/informes/A01.md)

2026-12-10 · BA · handoff supervisor: acepto fase 3 y sus gates.
Solicito decisión founder sobre 4 SOPs de piloto y autoridad cron/evento.
No hace falta modificar la bitácora compartida desde mi rama.
Próximo paso sólo documental, si lo solicita el founder: MT03 acotado
a operaciones reutilizables y brechas, con prioridad de los casos piloto.
No implementar antes de A01–A08 en main y los gates específicos.
