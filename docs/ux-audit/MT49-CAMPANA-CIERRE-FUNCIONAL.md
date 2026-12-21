# MT49 — Campaña final de cierre funcional MT49–58

## Base y alcance
Main comprobado: aa1e398e05b6692b6e7fb831bc22a67286044891. PR157 fusionado; CI de main y Vercel canonical web PASS. No se ha comprobado el acceso real de una cuenta en producción. PR158 (repositorios Code) y PR159 (Ops/autenticación) abiertos: respetar propiedad, coordinar, no duplicar ni fusionar incidentalmente.
Fuente de inventario: docs/ux-audit/MT42-RECIBO-CONVERGENCIA.md. 198 capacidades: 17 conectadas, 60 parciales, 31 tras piloto, 86 no conectadas, 4 diferidas. Clasificación, no certificación individual. Los 15 espacios reales y 17 unidades son el alcance, no la lista histórica de 34.

## Trabajo pendiente de integrar
| Rama / documento | HEAD | Alcance |
|---|---|---|
| campaign/rescate/direccion-sistemica (PR144) | 71424beb7b8c35be50fbefd2af9a0a9bb28e87c7 | Contexto conversacional y método; conflictos con main |
| ux/document-content-contract | 965d31d298ee877d3d0c455e47ccac68b1a10823 | Primitiva de integridad; no puerto conectado |
| ux/planning-contract | 0a25199d1a05679e5bc78fceb90ae0fd6503d8fc | Tablero de proyectos de lectura; no movimientos |
| ux/effect-evidence | b6f279c0b05f9e3364ebab2a7ab0e46f8b57631e | Etiquetas y sumas del censo; no evidencia externa |
| ux-audit/docs/ux-audit/MT45-RESCATE-CONTEXTO.md | a7a00f97 | Mandato de rescate |

Integrar cada cambio en su macroturno propietario, desde main vigente. No abrir una rama por capacidad. No introducir componentes huérfanos. No fusionar por el mero hecho de tener una entrega. Evitar tocar los mismos archivos compartidos concurrentemente: resolver App, api/client, auth y chat con propietarios de circuito. Mantener el diseño actual.

## MT50–58: criterio de aceptación por circuito
| MT | Circuito | Entrega mínima verificable |
|---|---|---|
| 50 | Chat / P01 P09 P17 | Recuperar PR144 por construcción; contexto congelado al envío, autorizado con revisión exacta y fuentes; contexto lateral y móvil; ViewEnvelope real servido por el mismo renderer, acciones según permiso. No confundir propuesta de navegación con autorización. |
| 51 | Documentos / conocimiento P06 P07 P11 | Persistir digest duradero desde importación; ruta binaria autorizada y verificada; abrir texto e imagen real; PDF/office según capacidades aisladas existentes, descarga conforme política. Activar conocimiento si certificado; editar con CAS y relaciones explícitas. |
| 52 | Trabajo P03 P04 | Entidad de planificación canónica, creación y movimientos autorizados con CAS y recibo; resolver escritores concurrentes; conservar estado runtime independiente; agenda solo fechas con fuente. |
| 53 | Comunicaciones P10 | Identificar cuenta receptora en entrada; respuesta asociada a hilo exacto; preparar, revisar, ejecutar y reconciliar por runtime existente. Confirmar entrega cuando proveedor lo acredita. Sin envío directo. |
| 54 | Cartera y analítica P02 P12 | Clientes y registros empresariales con fuentes publicadas; edición autorizada; KPI deterministas con periodo, unidad, cobertura y procedencia; no sumas de monedas distintas ni progreso inferido. |
| 55 | SOP P14 | Recuperar edición, versión, publicación y ejecución gobernada existentes; composición declarativa, aprobación cuando corresponda, seguimiento durable y recibo. No programar nueva lógica empresarial por departamento. |
| 56 | Formación y Estudio P13 P03 P04 | Reproductor con contenido publicado real, progreso de revisión exacta y persistencia autorizada; Estudio consume las mismas fuentes de trabajo, relaciones y métricas. Si no existen vídeos o fuentes, declarar bloqueo, no simular. |
| 57 | Observabilidad y Code P05 P15 P16 | Integrar MT48; evidencia enlazada a operación/intento/fence cuando disponible, separar confirmación técnica de logro. Activación piloto tras certificación. Coordinar PR158/159 y probar ejecución real autorizada de Code sin acciones irreversibles innecesarias. |
| 58 | Convergencia | Certificación integrada, matriz de las 198 capacidades, recibos por circuito, merge autorizado, CI y SHA desplegado exacto; recorrido real de cuenta de prueba. |

## Regla transversal
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Las identidades departamentales no son procesos persistentes. Reutilizar infraestructura, SOPs, contratos y almacenamiento existentes. Añadir código transversal únicamente para carencias demostradas. Sin escritura optimista que aparente confirmación; incertidumbre no autoriza reintento. No crear un almacén paralelo ni permisos globales. No activar pilotos sin aislamiento probado.

## Protocolo de cada macroturno
1. Leer main y contratos existentes, localizar consumidor, fuente y escritor.
2. Implementar circuito mínimo funcional real; resolver backend y UI juntos si necesario, sin alterar diseño.
3. Probar permisos y revocación, dos empresas y actores, concurrencia, errores, móvil y desktop, replay/idempotencia donde aplique.
4. Dejar recibo con SHA, pruebas ejecutadas, estado de conexión, defectos y pendientes. No declarar PASS por pruebas escritas o fixtures. Si el proveedor/credencial/dato o capacidad faltan, registrar bloqueo específico y condición de cierre.
5. Convergencia por construcción y despliegue autorizado; no duplicar avances de otros agentes.

## Límite de estimación
Diez macroturnos son una agrupación de trabajo, no garantía temporal ni certificación de las 198 capacidades. No considerar cerradas las 4 diferidas ni otras bloqueadas sin decisión explícita y evidencia. MT49 organiza el trabajo y verifica la convergencia anterior; no ejecuta pruebas nuevas ni fusiona las ramas restantes.
