# Fichas técnicas P0 — APIs y datos abiertos
27/12/2026. Documentación técnica consultada, no tráfico de prueba a APIs. Métodos/paths sólo cuando constan en documentación oficial. Parámetros, paginación, límites y esquemas deben fijarse con fixture live autorizado en implementación; no inventar campos. Todos los adaptadores son propuestas dentro del runner gobernado.
 
| ID candidato | Modo | Semántica | Documentación |
|---|---|---|---|
| es-bdns-calls | API REST GET | Convocatorias/ediciones españolas | https://www.infosubvenciones.es/bdnstrans/doc/swagger |
| es-boe-daily | API REST GET | Extractos legales, bases, correcciones | https://www.boe.es/datosabiertos/api/api.php |
| eu-sedia-calls | REST POST lectura | topics/calls, detalles, cambios y FAQ | https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/support/apis |
| eu-sedia-fstp | F&T + sitio emisor | ayudas de proyecto financiado a terceros | https://webgate.ec.europa.eu/funding-tenders-opportunities/pages/viewpage.action?pageId=141492513 |
| eu-ted-notices | REST POST lectura | contratos / licitaciones, no grants | https://docs.ted.europa.eu/api/latest/search.html |
| eu-cordis-projects | RSS/search/SPARQL/bulk | proyectos previos/activos y socios, no convocatorias por defecto | https://cordis.europa.eu/about/services/en |
| eu-cellar | RSS/Atom REST/SPARQL | legislación, modificaciones, metadatos/CELEX | https://op.europa.eu/en/web/cellar/cellar-data |
| eu-cohesion | colección/dataset | fondos/programas/ejecución territorial | https://cohesiondata.ec.europa.eu/ |
| eu-fts | exportación | ayudas/adjudicaciones históricas, separar de convocatorias | https://ec.europa.eu/budget/financial-transparency-system/help.html |
| eu-open-data | metacatálogo DCAT-AP | descubrimiento de bases públicas, no grant | https://digital-strategy.ec.europa.eu/en/policies/open-data-portals |
 
## 1. BDNS
Referencia OpenAPI publicada: https://www.infosubvenciones.es/bdnstrans/estaticos/doc/snpsap-api.json. Operaciones documentadas: GET /convocatorias/ultimas, /convocatorias/busqueda, /convocatorias, /convocatorias/documentos, /convocatorias/pdf, /convocatorias/zip y exportaciones. Obtener base URL/servidores y parámetros del contrato oficial, no copiar endpoints no documentados de terceros. Catálogos de regiones, finalidades, beneficiarios, instrumentos, actividades, objetivos y órganos: descubrir en el mismo OpenAPI; versionar sus códigos.
- Normalizar por código BDNS, preservar organismo, región y documento(s). Listado reciente cada 4 h, búsqueda diaria con ventana retrospectiva propuesta de 14 días/solape, refresh de candidatas antes de plazo. Consultar detalle sólo novedades o materialmente cambiadas. Evitar exportación masiva diaria; poner límite de páginas y persistir cobertura parcial.
- BOE puede publicar extracto/remisión; cotejar misma BDNS y bases/plazo. Evitar descargar listas de beneficiarios personales por defecto. No acceder endpoints de suscripciones/alta/login. Error de servicio o 429 no declara convocatoria cerrada.
 
## 2. BOE
GET https://www.boe.es/datosabiertos/api/boe/sumario/{fecha}, YYYYMMDD, JSON/XML. La respuesta enlaza documentos; elegir formato estructurado o HTML/PDF según disponibilidad. Seleccionar anuncios/bases/correcciones siguiendo materias y keywords; identificar por ID BOE. Confirmar fecha de boletín vs vigencia de norma vs deadline. Una publicación puede actualizar muchas convocatorias o ser sólo marco legal. Conservar vínculo. Tratar 404 como ausencia de sumario sólo después de verificar semántica del proveedor y estado del día; no es ausencia de ayudas. Diario + catch-up días omitidos. Licencia de reutilización: https://www.boe.es/datosabiertos/faq/.
 
## 3. Funding & Tenders (SEDIA)
La documentación muestra POST a https://api.tech.ec.europa.eu/search-api/prod/rest/search?apiKey=SEDIA&text=... y endpoint /facet para códigos de referencia. El identificador SEDIA aparece en la documentación pública; no tratarlo como secreto de usuario ni como autorización para cualquier método. El cuerpo de consulta JSON se adjunta en el formato documentado; construir filtros con catálogo oficial, no adivinar códigos. Registrar idioma/scope, status codes/meaning, paginación y parámetros desde docs oficiales; separar grants y tenders. Query explícita y limitada, no post genérico a webs públicas.
- ID de topic/call y edición; aliases multilingües. Capturar topic details, grants updates y FAQ sólo si material. Cotejar páginas de topic y documentos de work programme; fases/fechas y presupuesto por beneficiario vs total. 
- FSTP: usar filtro/categoría oficial si está expuesta y después las páginas de proyecto emisor. No atribuir al tercero todo el presupuesto del grant principal. Project & Results y partner search son pistas, no oportunidades directas. Ver directrices FSTP: https://ec.europa.eu/info/funding-tenders/opportunities/docs/2021-2027/common/guidance/guidance_fstp-good-practices_en.pdf.
 
## 4. TED
La ruta documentada es POST /v3/notices/search; contrato y host de producción en Swagger enlazado desde TED. Búsqueda sin autenticación según documentación, operaciones de lectura exclusivamente. Seleccionar jurisdicción, CPV jerárquico, tipo de aviso y fecha de publicación; agregar plazo y lotes cuando existan. Priorizar contratos software, IA, digitalización, investigación y prototipos. Separar notice ID, procurement procedure ID, lot ID y revisiones/correcciones: una licitación puede tener varias publicaciones; award notice no es una convocatoria abierta. No enviar oferta. Información sobre Open Data/XML puede utilizarse para backfill permitido.
 
## 5. CORDIS, Cellar, Cohesion, FTS
- CORDIS ofrece RSS y consultas SPARQL, búsqueda y datasets del catálogo europeo. Usar proyectos activos para localizar coordinadores/convocatorias FSTP en su web oficial; preservar grant agreement ID y relación de parent. No hacer prospecting personal masivo; contactos organizativos públicos sólo como propuesta.
- Cellar tiene metadatos y feeds por idioma. Resolver ID persistente/CELEX, usar filtro de programa, financiación, convocatorias y modificaciones; no descargar todo feed multilingüe sin control. SPARQL documentado: https://publications.europa.eu/webapi/rdf/sparql; consultar condiciones y cotas. Cita documento legal e instrumento.
- Cohesion Open Data: escoger datasets de programas y autoridades gestoras, detectar nuevas regiones/portales, no convertir gasto programado en ayuda abierta. Kohesio y FTS: contexto de proyectos financiados y patrones, datos de adjudicación no implican acceso actual. FTS publica exportaciones, preferir información agregada y entidades cuando proceda.
 
## 6. Contrato comprobable de aceptación por adaptador
Fixture lista normal + vacía + incompleta + error + actualización; parser versionado, evidence JSON pointer/URL/doc ID, límite de payload, test de drift, endpoint allowlist, frecuencia autorizada, prueba idempotencia y señal de cobertura. Antes de activar fijar versión de esquema, licencia, rate limit real y estado de prueba. HTTP 200 ≠ listado completo. No llamar modelos para fechas/cifras ya estructuradas. Conservación de agua/cursor sólo con lote persistido. Al cambiar schema, poner en cuarentena y avisar; no silenciar errores con éxito vacío.
