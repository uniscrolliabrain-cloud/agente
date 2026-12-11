# MT09 · Marketing, comercio, RRHH, operaciones y activación por empresa

> 2026-12-11 · Fase 3, diseño documental.
> Main observado: d5cb375cac2804f620bc09340081599b6a0c8298.
> HEAD BA previo: 86e5cbbddfcbc18b9f11bb3ac8a14c1c3fec6107.
> Alcance: BA-041…050, BA-061…070 y BA-081…100.
> No instalar, publicar, activar, desplegar ni cambiar contratos.

## 1. Resumen para supervisor

Se completa el mapa funcional de los 100 BA: 40 en MT07, 20 en MT08
y 40 en MT09. Sólo cuatro casos piloto tienen composición detallada
en MT03/04. Los demás son backlog de reutilización y brechas, no SOPs
ejecutables ni cien nuevas capacidades certificadas.

El catálogo debe servir a la definición de cada empresa, no convertirse
en un paquete monolítico. Una empresa selecciona únicamente los procesos
que necesita y cuyos ejecutores y políticas están certificados.
A08 es dueño de instalación C8; A11/A12 de definición y compilación C9.
No crear instalador BA, marketplace, registro, permisos ni estados nuevos.
Las cinco ramas de ejecución de fase 1 conservan sus responsabilidades.
La autorización de integración directa AG1–AG5 no se extiende a BA.

## 2. Evidencia y corrección de MT07

Main conserva los contratos descritos en MT08. Se leyó directamente:

- packages/domain/src/business-schema.ts: businessSchemaV2Schema.
  Define entidades, campos tipados, estados y relaciones con cardinalidad.
  Estados/relaciones V2 todavía marcados PENDING en el instalador.
  Esto resuelve la localización pendiente de MT07, no su cableado real.
- docs/plano/aspectos/A11-modelo-procesos.md y A12-compilador-empresa.md.
  C9 reúne vocabulario existente y compila definición a plan revisable.
  Dry-run, digest, aprobación y BuildApplier; no crear otro compilador.
- docs/plano/aspectos/A16-agenda-empleados.md: agenda de empleados
  digitales desde SOPs y definición de empresa. No equivale a RRHH laboral.
- packages/domain/src/capability-package.ts: contrato C8 existente.
- packages/domain/src/child-selection.ts: selección editorial con pin.
- engine/capabilities/child-bindings.ts: reconciliación de selección
  y publicación, sólo lectura; no instala ni verifica ejecutores.
- engine/capabilities/domain-publication.ts: valida dominio, histórico,
  bundle, versiones, léxico y digests. Relee publicación; falla ante cambio.
- engine/capabilities/registry.ts: modos published/tenant/legacy y caché
  por tenant. Published/tenant obligan runner governed_v2.
- engine/workspaces/governed-command-map.ts: BINDINGS vacío.
  Comando declarado en workspace no constituye permiso ni ejecutabilidad.
- docs/inventario/05-paquetes.md: 34 módulos y 3 demos documentados,
  comandos inertes y discrepancia scaffold/implemented.
  El inventario es de 2026-12-09; no se recontaron todos los módulos.
  No tratar contratos descriptivos como disponibilidad productiva.

## 3. Repos hijos contrastados

| Repo | SHA main | Evidencia documental |
| --- | --- | --- |
| agntia-marketing | 79f46b9e72bd0d7e3ffcdf431cd22d8c03d0537b | SDK pack/verify; proveedores pendientes. |
| agntia-redes | f6832d377a6cc84fadb33e157ae3f6ae417c2bd3 | exports dist, verify:install. |
| agntia-formacion | c0298d351b9a924c14ed8f5b99813e2516c85206 | documentation_only, sin manifest raíz. |

Se leyó docs/integration/AGENTE-INSTALL-HANDOFF-2026-12-03.md
en cada commit. No se ejecutaron scripts de instalación ni tests.
Marketing declara 23 DONE, 15 PARTIAL y 4 BLOCKED en su handoff;
son cifras del hijo, no capacidades verificadas por BA.
Redes dispone de install:parent descrito, no ejecutarlo contra el padre.
Formación no prueba LMS conectado; reutilizar materiales/academias
donde corresponda, sin afirmar un LMS laboral instalado.
No recorrer exhaustivamente sus fuentes o ramas implica no certificar
exports, dependencias, ejecución ni proveedores.
No se localizó un dueño canónico para ecommerce, logística o RRHH.
A11/A12 y founder deben decidir antes de crear módulos o paquetes nuevos.
No imponer nuevas familias de taxonomía por estas necesidades.

## 4. Marketing y reputación · BA-041…050

Datos candidatos: campaña, audiencia, finalidad, plantilla, contenido,
canal/cuenta, programación, publicación, métrica y revisión.
Fuentes: marketing/redes candidatos, proveedor autorizado y CRM.
No crear otra base de contactos ni reutilizar el envío de alta Resend
como herramienta de marketing masivo.

| BA | Reutilizar / brecha específica |
| --- | --- |
| 041 | O06/O07/O11; G calendario editorial y publicación real autorizada. |
| 042 | O10/O11; G formato y reglas de cada canal. |
| 043 | read_web/save_artifact; G procedencia y derechos de contenido. |
| 044 | GMB stub descrito; G adapter Google Business Profile certificado. |
| 045 | Redes candidato; G lectura/respuesta a comentarios, revisión exacta. |
| 046 | O04/O06/O09; G solicitud neutral y elegibilidad. |
| 047 | G proveedores de menciones/reseñas, cursor y dedup. |
| 048 | O04/O06/O07; G segmentación, bajas, límites y entrega. |
| 049 | Marketing candidato; G métricas Ads, cuenta, periodo y moneda. |
| 050 | read_web/llm_generate/save_artifact; G fuentes y evidencia vigente. |

Publicación, edición y retirada son efectos distintos.
Borrador por IA no prueba disponibilidad de publicación.
No inferir consentimiento de perfil público, ni crear audiencia de
personas sin fuente y finalidad autorizadas.
BA-046: solicitar reseña a todos los elegibles según política neutral,
sin filtrar por satisfacción ni condicionar recompensa a valoración.
Mantener oposición y límites de contacto definidos en MT07.
Métricas: periodo, zona, fuente, moneda, cobertura y definición.
No presentar estimaciones de atribución como ingresos confirmados.
No modificar presupuesto Ads: BA-049 sólo analiza gasto.

## 5. Ecommerce y logística · BA-061…070

Datos candidatos: producto/SKU, variante, precio, stock por ubicación,
pedido, línea, expedición, entrega, devolución y compra.
Fuente maestra debe decidirse por entidad: tienda, almacén o ERP.
No crear carrito, TPV, pasarela ni gestor de inventario BA paralelo.
Los workspaces declarativos y Stripe stub no prueban estos recorridos.

| BA | Reutilizar / brecha específica |
| --- | --- |
| 061 | G catálogo, SKU/variante, delta y conflictos de fuente. |
| 062 | G stock/precio versionados, unidades y proveedor real. |
| 063 | G snapshot inventario y alerta con umbral publicado. |
| 064 | G webhook pedido autenticado, dedup y FSM de preparación. |
| 065 | O04/O06/O09; G carrito vigente y contacto autorizado. |
| 066 | G etiqueta de transporte, dirección y coste revisados. |
| 067 | G tracking carrier, eventos monotónicos y recibos. |
| 068 | G devolución/RMA, stock y reembolso separado. |
| 069 | G demanda, proveedor y propuesta de compra revisable. |
| 070 | G histórico SKU, rotación, periodo y cobertura. |

Stock físico, reservado, disponible y en tránsito no son equivalentes.
Usar contrato de unidades y exclusión/CAS del propietario.
No decrementar stock dos veces al recibir webhook duplicado.
Precio no se calcula por LLM. Divisas e impuestos según MT08.
El pedido aceptado no prueba pago, expedición ni entrega.
La etiqueta creada no prueba que el transportista recogió el paquete.
No completar una devolución hasta evidencia de recepción/estado.
Reembolso es otro efecto financiero aprobado; no hacerlo desde RMA.
Recuperación de carrito exige finalidad y permiso de canal; no mensaje
automático si el pedido ya fue completado o el cliente se opuso.
No prometer integración Shopify/WooCommerce/ERP sin binding real.

## 6. RRHH y equipos · BA-081…090

Datos candidatos: candidato, vacante, empleado, jornada, turno,
ausencia, formación, documento y solicitud de acceso.
No confundir actor digital, usuario del producto y empleado laboral.
B04/C9 describen organización; A16 agenda del empleado digital.
No equivalen a sistema de nómina, ATS ni registro de jornada.

| BA | Reutilizar / brecha específica |
| --- | --- |
| 081 | Files; G candidatura, vacante, base autorizada y retención. |
| 082 | MT08 extracción; G CV tipado y minimización. |
| 083 | O13/O14; G entrevista y candidato autorizado. |
| 084 | Tareas/artefactos; G checklist laboral y permisos separados. |
| 085 | G saldo, solicitud, regla y aprobación de ausencia. |
| 086 | G registro laboral, corrección y privacidad. |
| 087 | A16 como contexto; G turnos humanos y restricciones laborales. |
| 088 | MT08 documentos; G vencimientos y notificación restringida. |
| 089 | SOPs academias; G matrícula interna y progreso real. |
| 090 | Identidad/roles existentes; G revocación y baja laboral coordinadas. |

Candidaturas: extraer hechos necesarios con evidencia y revisión.
No inferir atributos sensibles ni decidir contratación por score opaco.
No registrar información privada como memoria general de la empresa.
Acceso a CV/ausencia/documentos sólo por política y ámbito pertinente.
No asumir que guardar un documento acredita aptitud o permiso laboral.
Horarios: zona, duración, descanso y reglas publicadas por propietario.
No aplicar agenda digital a empleados humanos por analogía.
Offboarding: revocación por proveedor y rol autorizados, recibo por acceso;
no borrar históricos, archivos ni cuenta sin procedimiento específico.
No automatizar sanciones, despidos o nóminas como efecto del LLM.

## 7. Operaciones y dirección · BA-091…100

Datos candidatos: tarea, asignación, aprobación, KPI, informe,
compra, incidente, copia y restauración.
Reutilizar runtime, worker, Observer, tareas y analítica existentes.
AG1 tiene propiedad exclusiva de worker/service según coordinación.

| BA | Reutilizar / brecha específica |
| --- | --- |
| 091 | read_mail_thread/llm_generate; G extracción tipada a tarea gobernada. |
| 092 | Tareas y B04; G disponibilidad/rol y CAS de asignación. |
| 093 | C5/C6 y acciones existentes; no motor de aprobaciones BA. |
| 094 | Tareas/cartera; G regla de plazo y alerta durable. |
| 095 | Integraciones; G fuente maestra, cursor, versiones y anti-bucle. |
| 096 | Ventas/finanzas candidatos; G orden de compra y presupuesto. |
| 097 | resumen-negocio/resumen-academia; G cobertura e informe diario. |
| 098 | Analítica y eventos; G definición KPI publicada y unidades. |
| 099 | Observer/salud; G regla de alerta, dedup y ruta autorizada. |
| 100 | Backup/rollback del producto; G handler y restore aislado certificado. |

Un correo puede sugerir tarea, no conceder permiso para ejecutarla.
Asignación valida actor, ámbito, capacidad y disponibilidad.
Aprobación de compra no autoriza pago; separar efectos y recibos.
KPI usa reloj, fuente y definición versionada; no confundir cero con
ausencia de datos, ni estimaciones con métricas observadas.
Observabilidad: no enviar datos sensibles ni secreto en alertas.
Backup creado no demuestra restaurabilidad: validar checksum, integridad,
cobertura, RPO/RTO definidos por propietario y restore en entorno aislado.
No ejecutar restore sobre producción ni tocar infraestructura en BA.
MT02 no localizó backup-routes.ts; no afirmar ese handler real.

## 8. Instalación selectiva: contrato y puertas

La siguiente secuencia es diseño de consumo, no un instalador nuevo.
A08 define el mecanismo real y A11/A12 la publicación por empresa.

### 8.1 · Inventario y selección

child-inventory tiene 16 repos canónicos; compileChildSelection exige
tenantId/revision y hasta 16 selecciones con repo, prioridad, commit de
40 hex y versión. No duplicar repo ni prioridad.
El pin debe coincidir con inventory manifest-observed.
Devuelve manifest-pinned, authority:none, installable:false,
operationsVerified:0. No representa instalación ni concesión.

### 8.2 · Validación de paquete

C8 manifest estricto: packageName, version, contractVersion:1, origin,
capabilities (1–200 contratos). executors es mapa exacto por ID.
validateCapabilityPackage rechaza ID duplicado, ejecutor ausente
o extra. Forma válida no garantiza semántica, procedencia ni seguridad.
A08 debe verificar artefacto fijado, dependencias, contratos/digests
y export en consumidor limpio. No cargar código arbitrario o desde URL.
El ejecutor recibe sólo tenantId, actorId, idempotencyKey y signal,
devuelve output y externalRef opcional. No recibe credenciales del cliente
ni decide autoridad; binding de proveedor por infraestructura autorizada.
No convertir externalRef en confirmación. A07/A08 resuelven outcome.

### 8.3 · Registro, conexión y publicación

El registro no activa una capacidad para todos los tenants.
Conector configurado no demuestra operación instalada.
Conexión validada no demuestra efecto certificado.
C1 prueba el recorrido con dos empresas y modo explícito.
C9 reúne roles, permisos, ontología, SOPs, eventos y bundle de empresa.
A12 compila a plan revisable/digest y aplica por mecanismo aprobado.
No publicar los 100 BA por defecto ni introducir active=true accidental.
No asignar capacidades por nombre de persona, taxonomía o workspace.
Los IDs editoriales BA y O no son IDs de registro.

child-bindings reconcilia selección fijada con bundle publicado;
comprueba SHA, versión, capabilityId y contractDigest, relee bundle fresco
y vuelve a autorizar. Devuelve authority:none, installable:false,
implementationVerified:false. No usarlo como instalador.
La publicación vigente, historial y bundle deben coincidir por digest.
C5/C6 siguen siendo necesarios para cada operación; activar un SOP
no preaprueba sus efectos externos ni resuelve identidad cron/evento.

### 8.4 · Ejemplo de selección, no configuración

Empresa de servicios: FAQ, primera respuesta y propuesta de cita.
Sólo si los cuatro gates de canal/identidad/conocimiento/agenda están
cubiertos; seguimiento queda fuera hasta adaptación y triggers.
Empresa comercial: podría seleccionar captación, pipeline y documentos
con permisos específicos. No incluir marketing por asociación.
Tercera empresa sin paquete/bundle publicado: denegación, no fallback.

Estos ejemplos no seleccionan tenant real ni autorizan piloto.
No crear JSON de instalación que pueda ejecutarse por accidente.

### 8.5 · Actualización, revocación y rollback

Versionar paquete/contrato y SOP. Recompilar plan, revisar diferencias,
probar compatibilidad, aprobar publicación y revalidar ejecución.
No sustituir executor tras revisión de otro digest.
Una tarea en curso conserva causalidad y recibos; si fence revocado,
bloquear siguientes efectos y conciliar los ya despachados.
Desactivar no revierte mensajes, reservas, pagos ni publicaciones.
Rollback de software no es rollback de datos; usar mecanismos existentes
y aprobación específica. No restaurar publicación retirada sin revisión.
No modificar flags, secretos ni conectar cuentas desde BA.

## 9. Aceptación complementaria

Todos pendientes. C1 con app real y dos empresas, proveedor controlado;
no duplicar tests de MT04–08 ni bloquear oleada 2 por este backlog.

| Caso | Invariante |
| --- | --- |
| M01 | Publicación con revisión antigua no se despacha. |
| M02 | Solicitud de reseña no discrimina por satisfacción. |
| M03 | Oposición o finalidad inválida impide envío de campaña. |
| M04 | Métrica sin cobertura no se presenta como cero confirmado. |
| E01 | Webhook pedido duplicado no cambia stock dos veces. |
| E02 | SKU y versión conflictivos no sobrescriben fuente maestra. |
| E03 | Etiqueta creada no se presenta como envío entregado. |
| E04 | Devolución no ejecuta reembolso sin otra autoridad. |
| H01 | CV ajeno o privado no se recupera por rol no autorizado. |
| H02 | Extracción CV no decide contratación ni inventa atributos. |
| H03 | Agenda digital no se usa como jornada laboral. |
| H04 | Baja laboral no borra evidencia ni promete revocación sin recibo. |
| N01 | Tarea desde mensaje no ejecuta efecto antes de C5. |
| N02 | Compra aprobada no habilita pago. |
| N03 | KPI conserva unidad, periodo y cobertura. |
| N04 | Backup sin restore comprobado no se certifica. |
| P01 | Paquete con executor faltante/extra no se registra. |
| P02 | Pin versión/SHA/digest no coincidente se rechaza. |
| P03 | Empresa A activa operación, empresa B no: sólo A ejecuta. |
| P04 | Conexión revocada después de aprobar: no efecto nuevo. |
| P05 | Bundle cambia durante espera: fence bloquea reanudación. |
| P06 | Comando declarado en workspace sin binding no se ejecuta. |
| P07 | Desactivación mantiene recibos, sin falsa reversión. |
| P08 | Paquete instalado sin publicación no admite operación. |

24 escenarios propuestos, no ejecutados.
IDs M/E/H/N/P son editoriales locales, no nombres de test existentes.

## 10. Cierre MT09 y handoff

Los 100 BA quedan mapeados a las diez familias en MT07–09.
No significa 100 SOPs definidos campo a campo: cuatro piloto detallados.
No se cambia clasificación D/P/U de MT02 sin evidencia certificada.
Los 40 restantes se mapearon, no se instalaron.

Dependencias: A08/C8, A11–A12/C9, A05–A07/C5–C7, B08 conectores,
A14/C10, A19/A10 chats, B04 organización y A16 agenda digital.
Founder decide responsables ecommerce/RRHH/logística, piloto, perfil reserva,
autoridad cron/evento y modalidad de handoff Code.
La selección de empresa no sustituye decisiones de seguridad.

No se ejecutaron pruebas, clon real, CI local, proveedores ni despliegue.
No se verificó estado live de conectores ni todos los fuentes de hijos.
Se mantienen las puertas del supervisor; ninguna implementación BA
hasta A01–A08 en main y auditoría con clon real, más dependencias por caso.
Un solo incremento documental en nuestra rama.
MT10: consolidación, trazabilidad, informe de cierre para supervisor
y plan de convergencia; no merge ni activación sin autorización.
