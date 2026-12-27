# Segunda capa: catálogos de datos abiertos, regiones y fuentes dinámicas
A fecha 27-12-2026 la Comisión dispone de un metacatálogo europeo y un informe reciente de madurez. Fuente para semillas (tabla 5.2): [2026 Open Data Maturity Report — Portal](https://data.europa.eu/sites/default/files/2026-12/2026_odm_portal.pdf), [ficha de informe](https://data.europa.eu/en/open-data-maturity/2026). Los datos abiertos son **pistas de datasets** y no equivalen a ayudas. A nivel de catálogo, 26 de 27 Estados declaran acceso programático a metadatos según el informe; Bulgaria requiere investigación específica y portales locales. Verificar endpoints específicos, términos y URLs antes de activar. 
   
| País | Semilla de datos abiertos (según informe) | Familia de acceso a investigar |
|---|---|---|
| AT | https://www.data.gv.at/home?locale=en | Piveau / API |
| BE | https://data.gov.be/en | API del portal |
| BG | Sin portal nacional operativo según tabla 5.2; candidato local/gobierno | índice de fondos UE, portales locales; validar migración antes de usar antiguo portal |
| CY | https://www.data.gov.cy/ | EKAN/API |
| CZ | https://data.gov.cz/english | DCAT/LinkedPipes/API/SPARQL |
| DE | https://www.govdata.de | CKAN/API/SPARQL, comprobar migración Piveau |
| DK | https://www.datavejviser.dk | CKAN/DCAT |
| EE | https://andmed.eesti.ee/ | API propia |
| ES | https://datos.gob.es/en | CKAN/API/SPARQL |
| FI | https://avoindata.suomi.fi/en | CKAN/API/SPARQL |
| FR | https://www.data.gouv.fr | udata/API |
| GR | https://data.gov.gr | CKAN/DCAT/API |
| HR | https://data.gov.hr/ | CKAN/API |
| HU | https://kozadatportal.hu | CKAN/API/RDF |
| IE | https://data.gov.ie | CKAN/API |
| IT | https://dati.gov.it | CKAN/API/SPARQL |
| LT | https://data.gov.lt/?lang=en | API/SPARQL |
| LU | https://data.public.lu/en | udata/API |
| LV | https://data.gov.lv/eng | CKAN/API |
| MT | https://portal.data.gov.mt/ | CKAN/API |
| NL | https://data.overheid.nl/en | CKAN; validar acceso actual, tabla no confirma endpoint |
| PL | https://dane.gov.pl/ | API/SPARQL |
| PT | https://dados.gov.pt/en/ | udata/API/SPARQL |
| RO | https://data.gov.ro/en | CKAN/API |
| SE | https://www.dataportal.se/en | catálogo DCAT/API/SPARQL |
| SI | https://podatki.gov.si | CKAN/API |
| SK | https://data.slovensko.sk/ | LinkedPipes/DCAT/SPARQL |

El mismo informe recoge Iceland https://island.is/opinoggn (verificar acceso), Noruega https://data.norge.no, Suiza https://opendata.swiss/en/, Albania https://opendata.gov.al/en, Montenegro https://data.gov.me/, Macedonia del Norte https://data.gov.mk/, Serbia https://data.gov.rs y Ucrania https://data.gov.ua/en. Bosnia y Herzegovina requiere portales locales/sectoriales según informe. Reino Unido: https://data.gov.uk como semilla adicional pendiente de verificación. 
   
## Harvester de metadatos general
DCAT-AP, CKAN, udata, Piveau y SPARQL son familias de adaptadores, no crear 27 motores. Descubrir datasets por metadatos de subvención, licitación, ayudas estatales, innovación, premios, financiación, convocatorias y autoridad gestora. Solicitar sólo metadatos, filtrar publisher, idioma, fecha de modificación, licencia y tipo de distribución. Registrar dataset ID, versión, recursos, URL oficial, formato CSV/JSON/RDF/XML, cadencia de publicación. Seguir recurso autorizado en segunda tarea; detectar link rot y cambios de licencia. Una ficha de metacatálogo puede representar el mismo dataset redistribuido desde múltiples portales: deduplicar por origin publisher + persistent dataset ID + distribución, conservar aliases. No aplicar el esquema de convocatorias a cualquier CSV.
   
## Descubrimiento territorial sistemático
Usar [NUTS Eurostat](https://ec.europa.eu/eurostat/web/nuts) como árbol de cobertura: versión 2024 vigente a fecha de corte (244 NUTS2 y 1.165 NUTS3); la clasificación 2027 entra en vigor el 01-01-2027 (242 y 1.170 respectivamente, según Eurostat). Guardar schemeVersion y crosswalk cuando exista, no deducir jurisdicción jurídica de NUTS. Usar mapa de autoridades gestoras y [portales nacionales de fondos](https://commission.europa.eu/funding-and-tenders/find-funding/funding-management-mode/national-single-portals_en), [GISCO](https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics), catálogo [Interreg programas](https://interreg.eu/programmes/) y [convocatorias](https://interreg.eu/calls-for-projects/). Indexar programas 2021–2027 y sucesores a medida que existan; no congelar lista a una generación. 
- Por región: autoridad gestora FEDER/FSE+, agencia innovación, agencia empleo, banco/garantías, boletín, licitaciones, universidades/OTRI, clúster/EDIH, parque tecnológico/incubadora. Marcar not_applicable si una competencia es nacional, sin crear fuente fantasma por región. Cada región y programa tiene estado de cobertura, no permiso de solicitar.
- Interreg: fuente catálogo, programa, llamada, área elegible, tipo socio, necesidad de consorcio; keep.eu como grafo histórico de proyectos/partners, no grant abierto. Interreg publica catálogo de 86 programas en 2021–2027; enumerar dinámicamente y clasificar encaje real. Prioridad territorial para Canarias (MAC, ultraperiferia y cooperación atlántica) y Andalucía/España, sin exclusión de descubrimiento europeo.
- Operativa por ciclos: central semanal/diaria según cadencia, principales publicaciones diarias, descubrimiento subregional en lotes rotatorios; no hacer 1.170 crawl diarios si no tienen programas propios. Registrar región→fuente y fuente→regiones. Muchas regiones pueden estar cubiertas por un solo endpoint.
 
## Estado
En esta fase únicamente se consultaron índices y documentación. Las URL enumeradas son semillas; ni API, endpoint, licencia, disponibilidad ni elegibilidad han sido probados mediante requests de integración.
