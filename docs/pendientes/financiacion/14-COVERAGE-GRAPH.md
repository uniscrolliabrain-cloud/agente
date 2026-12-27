# Grafo de crecimiento autónomo y control de exhaustividad
Objetivo: pasar de las 433 referencias históricas a un observatorio que no dependa de la memoria de una IA ni de búsquedas manuales. No se garantiza abarcar toda Internet. Se garantiza que cada fuente esperada tenga un estado y que cualquier hueco quede visible. Reusar event bus/grafo y Store existentes donde convenga, no instalar otro motor de relaciones. Las relaciones son datos, no autoridad.
 
## Tipos de relaciones
jurisdiction→region→authority→publisher→catalogue→programme→edition→topic/call→document/revision; project→coordinator→funded-third-party-call; portal→dataset→distribution→publisher; notice→procedure→lot; source→mirror; applicantProfileVersion→project→assessment. Cada arco registra evidenceRef, observadoEn, lastValidated, confidence y state. La fuente oficial de relación gana a inferencia. Las relaciones propuestas no activan rastreo por sí solas.
 
## SOP de expansión (candidato)
1. Seleccionar huecos de matriz país×familia y jerarquía regional. Ejemplos: DE tiene portal de fondos y open data pero falta agencia Länder; FR tiene catalog pero falta convocatoria sectorial; Interreg tiene programa pero falta calendario emisor.
2. Enumerar fuentes desde índice autorizado, enlaces de organismo, catálogo DCAT, sitemap/feeds, dossiers CORDIS, FSTP y EUREKA. No navegar a hosts nuevos sin aprobación: extraer únicamente metadatos de enlace desde fuente aprobada; registrar host candidato.
3. Identidad de fuente: canonical publisher+collection/endpoint family. No deduplicar por dominio solo; evita multiplicar el mismo dataset en idiomas. Detectar histórico de URLs. Comparar con actual, resolver alias y estimar expected cadence.
4. Fuente candidata reúne prueba de procedencia, método óptimo, autoridad de datos, términos/robots, dominio, idioma, frecuencia, coste, clase de evidencia. Proponer lote a Juan/propietario en vista; aprobación específica crea revisión pinneada y habilita toma de trabajo. Sin consentimiento sigue discovery-only.
5. Cada semana el analista revisa fuentes huérfanas, datos stale, huecos, duplicados, fallos persistentes y cambios normativos. No eliminar pasado. Exportar resumen de cardinalidad y motivos.
 
## Plantilla esperada de cada país (censo, no obligación de una fuente por casilla)
A portal único fondos UE, B catálogo de datos abiertos, C organismo I+D/innovación, D agencias pymes/creación empleo, E banco/garantía públicos, F portal nacional de convocatorias, G diario oficial, H contratación pública, I autoridad gestora regional, J programas europeos territorializados, K NCP/partner search, L aceleradoras/fundaciones/clústeres. Repetir I y J por región/programa con alcance. Cada casilla expected/covered/partial/not_applicable/missing/blocked y evidence. Más de una categoría puede compartir fuente. No confundir covered con éxito de crawls.
 
## Métricas que Juan ve
- Denominador: expected sources (con revisión de censo), approved sources, active now, sources due today, sources checked today. Separar provisional porque el universo crece.
- Coverage of scheduled = completadas con recibo correcto / due scheduled, por país y categoría. Coverage of census = fuentes con al menos una validación exitosa / candidatas esperadas (con N/A aparte). Success ratio de páginas no es cobertura. Si denominador cero, not_computable. Reportar blocked, stale, partial y coste.
- Record health: observaciones crudas, casos duplicados, IDs únicos por edición, fuentes primarias verificadas, elegibilidad directa/consorcio/terceros/no/unknown, plazo dudoso y registros sin importe. Conteo de entidades vs programas vs llamadas vs contratos. No inflar catálogo con alias ni vender número total como financiación accesible.
- Latencia: publicación oficial (si fecha conocida) → primera observación → verificada → recomendada. Incidencias de fuentes en horas; no inferir latencia si publicationAt unknown.
- En informe 08:00, tabla de 27 países (no 27 párrafos), foco en urgencias con evidencia. Diferencial diario, sin cambios = cero nuevas con X/Y fuentes correctas. Rankings de modalidades separados y cálculo de propia aportación only when available.
 
## Niveles de expansión recomendados
Fase I: 8–12 fuentes P0 (BDNS, BOE, F&T, FSTP, RED/Canarias, TED; APIs primero). Fase II: portal fondos + open data de UE (27 jurisdicciones) y cap de peticiones; P0 siempre reservado. Fase III: autoridades regionales y países asociados, portales/programas en cascada, CORDIS, EEN, Eureka/Interreg. Fase IV: sector privado, compute, subsidios globales, inversión y licitaciones específicas. Objetivo de capacidad de 250 fuentes y 1.000+ ediciones únicas observadas a lo largo del tiempo; no cifra alcanzada ni objetivo artificial si mercado no tiene oferta elegible. Subir límites sólo con presupuesto aprobado y evidencia de salud.
