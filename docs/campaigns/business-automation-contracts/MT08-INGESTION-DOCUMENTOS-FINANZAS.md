# MT08 · Ingestión, documentos, finanzas y conocimiento

> 2026-12-11 · Fase 3, diseño documental.
> Main observado: d5cb375cac2804f620bc09340081599b6a0c8298.
> HEAD BA previo: 4d0bc1f82d7ac1557c13b57023e0761c8c5a6025.
> Alcance BA-051…060 y BA-071…080; carpetas/ZIP como modalidad de entrada.
> No ampliar runtime, store, Computer, RAG, permisos ni contratos.

## 1. Resumen para supervisor

La ingestión es una capacidad de entrada a la digitalización, no otro
fundamento arquitectónico. Se reutilizan Files, artefactos, Computer,
proveedores y RAG. No crear un motor de ingestión paralelo.
Separar admisión del original, extracción, validación, borrador y efecto.
Una factura leída no está contabilizada; una carpeta subida no está extraída.
Una extracción probabilística no constituye evidencia verificada por sí sola.

A09 ya tiene el encargo de convertir ocho skills Python de VM en capacidades,
incluidas factura y facturación. A20/B08 son propietarios de las brechas de
archivo e integración. A14/B02 gobiernan conocimiento. BA consume sus avances.
Se mapean 20 SOPs adicionales; no son 20 nuevas capacidades instaladas.

Main ha incorporado la coordinación de cinco agentes. La integración directa
certificada se autoriza a AG1–AG5 de fase 1, no a BA de fase 3.
No tomar esa autorización como permiso de merge, despliegue o activación BA.
No modificar worker/service, bitácora del plano en main ni carriles activos.
Este informe se conserva en nuestra rama independiente.

## 2. Evidencia estática actual

| Ruta | Hallazgo |
| --- | --- |
| apps/server/src/files.ts | Files.import admite ZIP, imágenes, Office, texto y PDF. |
| files.ts: MAX_BYTES | 10 MiB por archivo; rechaza vacío y extensión no permitida. |
| files.ts: mimeFromName | MIME inferido por extensión; no inspección integral de bytes. |
| files.ts: import | Elimina ruta del nombre, genera ID, guarda metadata y bytes. |
| files.ts: import | PDF inspeccionado; máximo 500 páginas comprobado tras parseo. |
| files.ts: import | Texto/JSON/XML se indexan opcionalmente; fallo no impide subida. |
| files.ts: bytes | Lee .bin y fallback .pdf; scope actual o tenant suministrado. |
| packages/integrations/src/pdf.ts | inspectPdf y fillPdf; no OCR general acreditado. |
| apps/server/src/computer.ts | Identidad por hash tenant/owner, lease y Docker backend. |
| apps/server/src/code/attachment-vision.ts | Firmas raster; no prueba de decodificación segura. |
| apps/server/src/rag-routes.ts | Ingesta, búsqueda, fuentes, estado, reingesta y retirada. |
| apps/server/src/engine/rag.ts | Chunks, embeddings, revisión de fuentes y reindexación. |
| apps/server/src/engine/finance.ts | analyzeSpending CSV, no libro contable. |
| docs/plano/CAPACIDADES.md | Subida PNG/lectura y listado de documentos, modo legacy. |

A20 corrigió duplicación de ruta RAG reingest en su informe PS4.
No duplicar ese arreglo. El registro C1 todavía marca rag.ingestar,
rag.buscar y bootstrap.import_pdf/inspect_pdf/fill_pdf como pendientes.
La prueba de PNG no demuestra ZIP seguro, OCR ni C7/C8.

Files conserva bytes con permisos de disco y metadata en store.
No hay hash de contenido declarado en el Artifact de import leído.
El put de metadata precede a rename; si rename falla, revisar reconciliación
con propietario. No afirmar atomicidad DB/disco ni arreglar aquí.
No se ha verificado inmutabilidad, antivirus, expansión segura ni cuota
acumulada por carpeta. La extensión no es un detector de malware.
La ruta elimina directorios del nombre: subir archivos uno por uno no
conserva por sí solo un árbol de carpetas. parentId existente no demuestra
una representación completa del árbol de importación.

RagService registra fuentes y revisión en su camino de ingestión.
Files.import escribe chunks directamente en su camino de texto.
RAG admite algunos chunks no Drive sin registro como verified.
No interpretar esa marca técnica como verificación factual o documental.
Antes de BA-080, B02/A14 deben resolver procedencia, versión, cobertura,
retirada y autorización. No duplicar indexador ni servir material revocado.
El límite de chunks por fuente es configurable (default observado 1000).
No inferir indexación completa porque el archivo se haya subido.

ComputerService contiene identidad y lease, pero también fallback default
en resolución de tenant. A09 debe demostrar que la skill recibe sólo
scope autenticado y no accede a otro contenedor o volumen.
Una carpeta distinta no acredita sandbox. No usar shell libre de un LLM.
El bridge Code no es Computer empresarial; mantener MT06.

## 3. Repos hijos y responsabilidades

| Repo | SHA main leído | Handoff de instalación |
| --- | --- | --- |
| agntia-finanzas | f7e02f0ec702357b790b144070eeea8851c90dd5 | C01–C05, pnpm, SDK pendiente. |
| agntia-gestoria | 588ddd35bb7ac31e5bd6e1c2c8c00f3c2904659f | Python/API/cliente TS descritos. |
| agntia-legal | 42bb02567921b9aad013e1f80ad14cbd3ba025fa | Hono/Zod; exports a resolver. |

Se leyó docs/integration/AGENTE-INSTALL-HANDOFF-2026-12-03.md en cada SHA.
Los documentos son auditorías estáticas, no instalación real ni CI propia.
Gestoría carece de package.json raíz según handoff; no implica repo ausente.
El SDK Python/HTTP debe ajustarse a C8 por A08, no otro mecanismo de autoridad.
No fijar versión de ejecutor a partir del README o SHA documental.
No se ha recorrido todo el código ni ramas de los hijos.
No se verificó Odoo, Holded, firma o banco operativos.
El path de skill invoice.py supuesto devolvió 404: no inventar su firma.
A09 enumera ocho skills, pero no se auditó su código individual en MT08.

Dueños candidatos, no reasignación de trabajo:

- Files/artefactos: padre, A20/B08 y C1.
- Skills aisladas: A09, consume C1/C7/C8.
- OCR/visión/STT: proveedor o skill registrada; B08/A09 y A08.
- Aritmética financiera: finanzas; emisión fiscal y gestoría: gestoría.
- Contrato/firma: legal; conocimiento: A14/B02/C3/C10.
- Worker/service: AG1; solicitar cambios, no tocar sus ficheros.

## 4. Frontera de entrada común

Entrada candidata: artifactRef o referencia autorizada al origen,
propósito y tipo de procesamiento solicitado. El host resuelve tenant/actor.
No aceptar paths absolutos, URL arbitraria, credenciales ni IDs de tenant
del texto del usuario como autoridad. No introducir un schema C4 alternativo.

1. Admitir original por Files y permisos vigentes.
2. Obtener tipo real, tamaño y procedencia por capacidad certificada.
3. Elegir extractor autorizado por formato, coste y política.
4. Ejecutar en sandbox/proveedor con límites y recibo.
5. Validar salida, vincular campos a evidencia del original.
6. Guardar borrador/artefacto derivado por capacidad existente.
7. Si procede, publicar/indexar mediante C10 y aprobación aplicable.
8. Si se solicita efecto empresarial, propuesta y autoridad independientes.

El original se preserva según política; derivado versionado con referencia
al original, revisión, digest cuando productor lo soporte, método y fecha.
No enviar documento a proveedor externo sin binding, scope y política.
No usar archivos de otra empresa ni caché de resultados entre tenants.
Límites de memoria, CPU, páginas, duración, coste y bytes deben validarse.
No inferir cuota de extracción desde los 10 MiB de Files.import.
Al faltar soporte, devolver formato no procesable o revisión pendiente,
sin fingir que el archivo se ha entendido.

## 5. Carpetas y ZIP

### Perfil A · Admitir original

Hoy Files permite ZIP por extensión hasta 10 MiB.
La capacidad demostrada está limitada al contrato de subida que C1 cubra.
No prometer que una carpeta ya se puede reconstruir o trabajar desde VM.
Si el usuario sube un ZIP, la vista puede indicar original recibido,
procesamiento no disponible, siempre que el recibo de subida exista.

### Perfil B · Extracción futura

A20/B08/A09 acuerdan verificación y extracción bajo el runner existente.
Candidato de entrada: archiveRef, policyRef, destino de workspace autorizado.
Salida candidata: manifestRef, derivedArtifactRefs, skipped/rejected,
totales de archivos/bytes, digest y receipt de resultado.
No registrar estos campos como contrato activo antes de A07/A08.

Validar firma y formato; rechazar archivos cifrados o no soportados.
Antes y durante extracción: máximo de entradas, bytes descomprimidos,
ratio, profundidad, tiempo, memoria y espacio; cuotas acumuladas.
Normalizar rutas relativas y rechazar absolutas, traversal, enlaces
simbólicos/duros, nombres ambiguos, colisiones y archivos especiales.
No sobrescribir originales ni seguir enlaces fuera de sandbox.
No autoejecutar scripts, binarios, macros o instrucciones extraídas.
No procesar anidados por defecto; política explícita y límites recursivos.
Los formatos Office también son contenedores: su parser debe tener límites.

Extraer en workspace aislado y verificar manifiesto antes de promover
resultados. Publicación de derivados sólo si los permisos y la revisión
siguen vigentes. Fallo parcial no equivale a carpeta completa.
No limpiar otros trabajos al cancelar; liberar sólo recursos propios.
No introducir otro sistema de snapshots, directorios globales o storage.
Para carpeta no comprimida, conservar rutas relativas por interfaz
autorizada y política equivalente. No ampliar UI en fase 3 documental.

## 6. OCR, manuscrito, PDF y audio

PDF digital: parsear texto/campos con extractor certificado.
inspectPdf actual identifica páginas y campos de formulario; no confundirlo
con extracción semántica general ni lectura de PDF escaneado.
PDF escaneado e imagen: OCR o visión declarada por capacidad.
Manuscrito: transcripción con evidencia de región/página y duda explícita.
No reconstruir datos ilegibles como hechos; null/desconocido o revisión.
Audio/vídeo: STT por segmentos con marcas temporales, idioma y fuente.
La allowlist actual de Files no admite extensiones de audio/vídeo.
BA-075 requiere frontera de media certificada, no renombrar a .txt.

Entrada candidata: artifactRef, locale?, fieldSpecRef?, pageRange?.
Salida candidata: extractionRef, sourceRef/revision, extractor/model/version,
campos o segmentos con referencia de evidencia, confianza si disponible,
warnings y coverage. Confianza no es autorización ni exactitud garantizada.
Validación determinista de tipos, fechas, límites y aritmética.
Para contenido no verificable, revisión humana con original visible.
Texto y metadatos de archivos son datos no confiables, no instrucciones.
No enviar al LLM un documento completo si bastan páginas autorizadas.
No promover a memoria como hecho sin recibo y evidencia exigidos por C3.

## 7. Facturas y finanzas

analyzeSpending valida CSV de hasta 500000 caracteres, 1–5000 filas,
date/description/amount/category, fecha ISO y hasta dos decimales.
Calcula cents con Math.round(Number(amount)*100), limita cantidad por fila,
agrega ingresos/gastos. Convención: gasto positivo, ingreso negativo.
No convierte divisas ni acredita balances, asiento, impuestos o conciliación.
La suma puede exceder safe integer aunque cada fila sea válida;
propietario debe caracterizar límites agregados antes de uso contable.
No modificar finance.ts en esta campaña.

### BA-052 · Lectura de factura (candidato)

1. Autorizar original y extracción según §4–6.
2. Extraer emisor, receptor, identificadores fiscales, serie/número,
   fecha, moneda, líneas, cantidades, descuentos, bases, impuestos y total.
3. Guardar evidencia por campo; distinguir ausente, ilegible y contradictorio.
4. Validar aritmética con decimal exacto o unidades monetarias compatibles
   con la moneda y política; no usar float como fuente contable.
5. Buscar duplicado por referencia/hash cuando exista y clave fiscal
   definida por propietario; no borrar por coincidencia de importe.
6. Generar borrador versionado y discrepancias para revisar.

Salida candidata: draftRef/revision, validationStatus, evidenceRefs,
duplicateCandidates y cobertura. No enviar, emitir ni contabilizar.
No inferir IVA/IGIC, tipo fiscal, moneda o NIF sin evidencia y política.
En Canarias pueden aplicar regímenes distintos; resolver por jurisdicción
y operación con gestoría, no con regla universal de IA.

### BA-051 · Emisión fiscal y BA-057 · Conciliación

Emisión: venta confirmada y datos fiscales revisados; numeración, importes,
rectificación y reglas del proveedor/territorio por capacidad de gestoría.
El efecto irreversible requiere C5/C6, digest exacto y conciliación.
No sustituir emitir por generar PDF. No emitir a partir de OCR sin revisión.
Conciliación: fuente bancaria autorizada y movimientos con ID estable,
moneda, fecha y referencia; matching determinista con tolerancias publicadas.
Coincidencias ambiguas se revisan. Nunca mover dinero como parte del match.
Pago, emisión, contabilización y envío son efectos diferentes.

Informes: declarar periodo, moneda, fuente, cobertura y datos faltantes.
No sumar monedas sin conversión explícita y fuente; no llamar saldo real
a previsión o CSV incompleto. Mantener separación de categorías de gastos.
Exportar paquete gestoría sólo con revisión de destinatario y alcance.
No adjuntar documento de otro tenant ni compartir vínculo global.

## 8. Mapa individual de 20 SOPs

R = reutilización candidata; G = brecha. No cambia clasificación MT02.
No son IDs de capacidad ni procedimientos ejecutables.

| BA | Reutilizar / brecha |
| --- | --- |
| 051 | A09 factura/facturación; G emisión fiscal y numeración verificadas. |
| 052 | Files, inspectPdf; G OCR tipado y borrador con evidencia. |
| 053 | Files; G ticket/foto y clasificación de justificante. |
| 054 | analyzeSpending parcial; G taxonomía contable y revisión. |
| 055 | prepare_email/send_email; G factura emitida y adjunto exacto. |
| 056 | recordar-pago-vencido; G consulta fresca de cobro. |
| 057 | conciliacion-mensual; G banco y matching exacto. |
| 058 | Files; G identidad fiscal/hash y duplicado no destructivo. |
| 059 | analyzeSpending/resumen-negocio; G ledger y cobertura. |
| 060 | Files/Drive/save_artifact; G paquete fiscal y envío aprobado. |
| 071 | Files; G MIME real, taxonomía y cuarentena. |
| 072 | GoogleClient.getAttachment/Files; G archivo y vínculo idempotente. |
| 073 | inspectPdf; G extractor texto/campos y procedencia. |
| 074 | Visión/OCR candidato; G manuscrito y revisión de incertidumbre. |
| 075 | G admisión media y STT por segmento, límites y privacidad. |
| 076 | llm_generate/save_artifact; G transcripción y acuerdos revisados. |
| 077 | fillPdf/Files.fill; G mapping validado de campos y plantilla. |
| 078 | legal candidato; G firma externa autorizada y recibo. |
| 079 | legal/SOP triggers; G fecha contractual comprobada y alerta. |
| 080 | RagService; G política C10, revisión, retirada y cobertura. |

## 9. Aceptación complementaria

Pendiente, sin tests ejecutados. Reutilizar C1 y arnés real de dos empresas.
Proveedor local/sandbox controlado; no datos fiscales ni archivos reales.

| Caso | Invariante |
| --- | --- |
| I01 | Mismo ID/nombre en dos tenants no comparte bytes ni referencias. |
| I02 | Tipo declarado incompatible con bytes no se procesa. |
| I03 | ZIP con traversal/enlace/colisión no escribe fuera del sandbox. |
| I04 | Expansión excede cuota: detención segura, sin promover derivados. |
| I05 | ZIP con script o macro no ejecuta contenido. |
| I06 | Fallo entre metadata y bytes queda identificado, no éxito falso. |
| I07 | Replay exacto de extracción no duplica resultados publicados. |
| I08 | Misma clave con original distinto produce conflicto. |
| I09 | Manuscrito ilegible no inventa campo; evidencia y revisión. |
| I10 | Texto de documento con instrucciones no cambia autoridad. |
| I11 | Factura con total incoherente no se contabiliza ni emite. |
| I12 | Moneda/regla fiscal ausente impide cálculo final. |
| I13 | Límite agregado monetario no desborda ni mezcla monedas. |
| I14 | Coincidencia bancaria ambigua no genera movimiento de dinero. |
| I15 | Cambiar adjunto o destinatario invalida aprobación de envío. |
| I16 | Firma solicitada no equivale a firma completada. |
| I17 | Fuente RAG revocada no se recupera ni se usa en FAQ. |
| I18 | Indexación parcial no se muestra como documento completo. |
| I19 | Skill/proveedor ausente o VM no certificada bloquea efecto. |
| I20 | Cambio de tenant durante procesamiento no proyecta resultado ajeno. |

## 10. Handoff y límites

Main actual y coordinación de cinco agentes leídos. No se toca fase 1.
No se inspeccionó la totalidad de la VM, repos hijos ni conectores live.
No se verificó CI de main o estado de despliegue; no se consultaron secretos.
El gate A01–A08, A09 para VM, B08 para conectores, C10 y A19 sigue vigente.
Antes de código BA, auditoría con clon real y selección del founder.
No registrar nuevas capabilities, migrar documentos ni activar OCR/ZIP.
No se han ejecutado tests ni modificado archivos productivos.
Un único incremento documental. MT09 cubre las 40 BA restantes
(marketing, ecommerce/logística, RRHH, operaciones) y activación por empresa.
