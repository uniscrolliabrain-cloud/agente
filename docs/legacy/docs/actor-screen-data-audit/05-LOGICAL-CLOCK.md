# F03 — reloj lógico y calendario sintético v1
Base d85779c5e526c29fe5e81b7161efe82111000338. Fuente DATASET-SINTETICO.md exige 90 días, reloj fijo, semilla reproducible y altas 2+3+3. Las fechas y turnos siguientes son decisiones propuestas, no horarios aprobados.
## Calendario
2026-01-01 a 2026-03-31 inclusivos, UTC fijo para evitar ambigüedad DST; no representa ubicación real. Periodos contables sintéticos de 30 días, no meses civiles. 64 jornadas de lunes a viernes y 26 días sin jornada ordinaria. 08–13 y 14–17, ocho horas previstas; no equivale a tiempo de ejecución ni presencia. Festivos no modelados. No imponer horarios a personas reales. Horarios individuales y excepciones pendientes.
## Reglas temporales
Intervalos [inicio,fin), instante de corte explícito. Separar hora planificada, efectiva, registro y secuencia de commit. Agenda futura no es resultado. Estado desconocido si falta evidencia. Progreso jornada = minutos previstos transcurridos / minutos previstos totales, excluyendo pausa, acotado 0–100; sin jornada devolver null. Progreso de tareas independiente: completadas elegibles / total elegible, denominador explícito. No confundir tiempo de runtime con horario de personaje.
## Hitos propuestos
- demo-C01: día 5, 2026-01-05
- demo-C02: día 19, 2026-01-19
- demo-C03: día 34, 2026-02-03
- demo-C04: día 44, 2026-02-13
- demo-C05: día 55, 2026-02-24
- demo-C06: día 65, 2026-03-06
- demo-C07: día 75, 2026-03-16
- demo-C08: día 85, 2026-03-26
Altas son hitos previstos, no contratos, pagos ni activaciones reales. Facturación mensual completa es supuesto anterior pendiente de justificar por contrato; no inferir prorrateo ni cobro. Los hitos pueden cambiar con historias causales.
## Validación
90 fechas consecutivas, 3 periodos de 30 días, 2/3/3 hitos, ventanas sin solapamiento, 8h por jornada. Comprobaciones en memoria, no suite repo. F03 parcial: faltan eventos, excepciones, historias, reglas de vigencia y calendarios por actor. F01/F02 siguen parciales. No código ni efectos externos.
