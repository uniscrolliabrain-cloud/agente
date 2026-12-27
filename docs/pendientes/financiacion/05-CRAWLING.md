# Arquitectura de crawling permanente
Una capacidad modular de adquisición conectada al runtime existente; no un segundo buscador ni servicio siempre consumiendo LLM. El tick del mantenimiento elige trabajo vencido durable (dueAt UTC) respaldado por Trigger C5 registrado. En el SHA auditado, el cron SOP histórico dispara tarea directa y exige coincidencia por minuto; no se acredita un dispatcher cron C5 con catch-up. Implementar ese puente mínimo y probarlo antes de activar financiación. No invocar createTask directamente desde un cron para evitar autoridad.

```mermaid
flowchart TD
 A[Registro de fuentes validado] --> B[Tick mantenimiento existente]
 B --> C[Propuesta de sistema por fuente y lote]
 C --> D[AuthorityGate: rol regla trigger digest]
 D --> E[TaskWorker OperationExecutor]
 E --> F[API / feed / dataset / HTML / navegador puntual]
 F --> G[Snapshot hash y recibo]
 G --> H[Parser versionado y normalización]
 H --> I[Identidad dedupe revisión]
 I --> J[Verificación bases y elegibilidad]
 J --> K[Proyección de oportunidades y RAG selectivo]
 K --> L[Juan: resumen y alertas internas]
 L --> M[Revisión humana; expedientes como propuestas]
```

## Adaptador (contrato propuesto, no tipos existentes)
SourceSpec declarativo: sourceId, publisher, country/NUTS, programme, sourceType, trustClass, canonicalUrl, permittedHosts, terms/license/robots checkedAt, allowedMethods GET/HEAD y POST sólo búsqueda documentada, discoveryRoot, locale, adapterId/version, schedule/priority, lastSuccess, nextDueAt, cursor, limits, activeByOwner, approvedRevision. No URLs suministradas por modelo se ejecutan sin validación y allowlist.
- discover(cursor, watermark, limit) → refs de lista, cambios, siguiente cursor/next page, estado completo/parcial.
- fetchDetail(ref, conditional) → bytes, URL final, status, headers habilitados, fetchedAt, digest, snapshotRef.
- parse(snapshot, parserVersion) → candidatos tipados con evidenceRefs, conflictos/unknown, nextRefs detectados.
- reconcile(lastComplete, current) → nuevas/modificadas/retiradas sospechosas. No marcar cerrada por error o ausencia en una página.
- Nota: los cursores se confirman solo después de persistir página+revisiones transaccionalmente. Repetir página tras reinicio es seguro. Guardar watermark timestamp monotónico con solape tolerante a desfase.
 
## Estrategia de adquisición
1. Preferencia API oficial, feed RSS/Atom o datos abiertos; exportaciones incrementales y condicionales, evitar descargar datasets completos cada día.
2. HTML estático permitido (lista y detalle, paginación limitada, sitemap permitido), selectores versionados; evitar query explosiva. Seguir enlaces a bases y correcciones oficiales; no recorrer dominio completo.
3. PDF/DOC/ZIP permitidos con extractor aislado, límites páginas/tamaño/profundidad; OCR solo imágenes relevantes, no extraer datos personales innecesarios. Evidencia por página/fragmento con hash.
4. Si el portal requiere JavaScript, fallback Playwright de apps/worker con perfil efímero, sin cookies de usuario, egress restrictivo, únicamente lectura pública. CAPTCHA, login, paywall o robots/condiciones incompatibles → blocked/manual, no evadir.
5. Idiomas locales: guardar original; detectar idioma, aliases y diccionario financiaciones (subvenciones, appels à projets, Förderaufrufe, bando, avisos, oproepen, konkurs, nabór, grant, FSTP); traducir resumen solo cuando relevante. No traducir IDs/cifras/fechas fuente; conservar original y traducción separada. Revisión humana si ambigüedad legal.

## Calendario propuesto
- 24/7: mantenimiento existente calcula dueAt cada minuto; ningún loop LLM. Slots local date + fuente + revision + window; derive UTC con IANA Atlantic/Canary para resumen/ventanas, calcular deadline en zona original sin asumir fin del día.
- Cada 2–4 horas: F&T, BDNS, FSTP y prioridades urgentes según términos; diarios: las 27 semillas UE, BOE/Boc, territoriales, índices cascade, agencias principales; resto en ventanas diarias escalonadas o semanal según frecuencia real. Revalidación de bases de alertas urgentes antes de informar.
- 08:00 Canarias: digest normal diario cuando barridos de fuentes críticas hayan finalizado o sean explícitamente parciales. 18:00 sólo delta urgente configurable. No mandar 1000 alertas.
- Semanal: nuevos organismos/fuentes, reportes de cobertura, proyectos CORDIS y Cohesion, fuentes inactivas. Mensual: revisión de cambios de normativa, expiración créditos, costes y estado de adaptadores.
- Backfill: primera lectura de convocatorias abiertas/previstas y últimos 90 días (parámetro por fuente); histórico más antiguo por demanda/lotes; nunca bloquear ingesta nueva. Si host estuvo apagado, un barrido de recuperación con watermark y ventanas omitidas consolidadas; no ejecutar miles de ticks atrasados.
- Cada fuente tiene ventana, lease y límite propio: jitter, 429 Retry-After, backoff exponencial acotado, circuit breaker, DLQ/estado revisión a partir de fallos repetidos. Un país caído no bloquea el resto. Si TareaWorker apagado o trigger revocado no hay ejecución. Correcciones de bases vuelven a analizar candidatas afectadas.
 
## Autoexpansión controlada
Analista propone fuentes nuevas desde índice oficial, CORDIS, FSTP, organismos de la lista, sitemap/feeds, directorios nacionales y bases enlazadas; cada candidato registra origen, URL, jurisdicción, tipo, coste, licencia, restricciones, método. Deduplicar host + colección (distintas colecciones en mismo host son independientes). Validar esquema, SSRF, legitimidad y frecuencia; operador instala adaptador y aprueba alta. Páginas no pueden activar a sí mismas ni dirigir red. Fallback búsqueda web externa sólo acotada y autorizada para encontrar fuentes, no para sustituir las bases ni mantener un rastreo caro. Revisar salud y retirar no útiles; no borrar evidencia histórica.

## Escala y simplificación
Primera etapa: un adaptador BDNS, F&T y sus FSTP, después 27 portales mediante patrones de API/feed/HTML. Un TaskWorker ya existe; fan-out por sourceId dentro del límite, lotes pequeños, sin lanzar un worker por país. Ajustar concurrencia según tráfico y hardware; API responde con vistas sin esperar al crawl. No enganchar ingesta a inicio de chat. El actor sólo se materializa para clasificación compleja/revisión y digest. No crear Kafka/Redis/elasticsearch adicional ni una base independiente de financiación por defecto.
