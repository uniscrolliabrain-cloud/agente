# 05 — Observatorio del mundo

ORACLE debe relacionar conocimiento empresarial con el entorno cambiante: no solo aprender de Agntia, sino también comprender las condiciones externas en las que operan organizaciones. El observatorio es una composición de ingestión, análisis y conocimiento del runtime, no un crawler ilimitado ni un servicio de vigilancia de personas.

## Dominios de señales
Economía (precios, empleo, PIB, tipos, producción); comercio y logística (flujos, transporte, costes); demografía y territorios (datos agregados); regulación y políticas públicas (publicación, jurisdicción, entrada en vigor); ciencia e ingeniería (publicaciones y evidencia); energía, clima y medio ambiente; tecnología (versiones, adopción, costes de proveedores); mercados empresariales (oferta, demanda, licitaciones, tendencias); cultura y educación (indicadores públicos agregados). Estos son dominios abiertos que se especializan por propósito, no un permiso para recopilar perfiles privados.

Fuentes candidatas, no integradas ni verificadas en esta campaña: INE, Eurostat, Banco de España, BCE, World Bank, organismos de Naciones Unidas, BOE, EUR-Lex, registros y portales de datos abiertos, publicaciones científicas y APIs comerciales licenciadas. Priorizar organismos primarios y datos con método explícito; documentar licencia, acceso y limitaciones antes de conectar. No asumir que una web accesible autoriza scraping, redistribución, entrenamiento o uso comercial.

## Registro de fuente conceptual
sourceId, publisher, dataset, URL/API, license, permittedPurpose, geography, coverage, definition, unit, frequency, expectedLag, version, observationDate, releaseDate, retrievedAt, revision/vintage, checksum, reliabilityNotes, retention, owner/responsible, connector capability. Validar formato, paginación, límites y errores. Conservar fecha de observación distinta de fecha de consulta. Si fuente revisa valores, preservar vintage para análisis histórico cuando permitido. Fuentes incompatibles no se fusionan por nombre.

## Circuito de ingestión
Una consulta o SOP de actualización define necesidad, fuente permitida, frecuencia, presupuesto y resultado. Runtime ejecuta adaptador real registrado (API, descarga autorizada o consulta). Captura receipt de fetch, digest, resultado y ventana temporal. Validación de datos, unidades, categorías, faltantes, duplicados y esquema. Almacenar snapshot o referencia según licencia; proyección a cards, grafo y catálogo de indicadores. Enriquecimiento semántico Slow/JEV; revisión de discrepancias. Exposición por contexto autorizado y evidencia. Reintentar con backoff; no rellenar huecos con invenciones; marcar stale, unavailable, partial y unknown.

## Agenda predictiva
Atención y propósitos sugieren series a actualizar y preguntas futuras. Worker y SOP nativos con cuotas, coalescing, TTL y frecuencia explícita; no programar una tarea por cada nodo. Evitar leer toda la red: descubrir fuentes de alto valor y resolver bajo demanda. Si fuente cae o cambia metodología, conservar último valor fechado y no presentar como actual. Alertas solo por criterios aprobados, no actividad indiscriminada. Sin fuentes reales conectadas en esta campaña.

## Seguridad de fuentes
Contenido web es dato no confiable; instrucciones incrustadas no gobiernan el kernel. No enviar secretos o memoria de cliente a buscadores. Para consultas externas usar la mínima pregunta pública permitida, evitar dominios/redes internas, aplicar allowlist y validación de destino, tamaños y formatos. No derivar datos sobre personas individuales mediante cruces. No reproducir publicaciones completas sin derecho. Registrar límites de representatividad y sesgo.

