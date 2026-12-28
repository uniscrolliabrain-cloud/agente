# Traducción AgntiaPro — Campaña por macroturnos (Muse)

2026-12-28. Regla de Alfonso: repo completo, Muse solo lectura y simulación, prohibido construir. En cada gate Muse se para e informa; Alfonso dice "sigue" para pasar al siguiente macroturno. Nada se ejecuta en código: cada macroturno lleva audit, diagnóstico y ejecución de campaña simulada (patchsets y contratos simulados, revisables antes de que nadie construya).

## Macroturno 1 — Campaña y mapa de zonas (este documento)

Audit: no hay sistema i18n; español hardcodeado ~1.983 líneas web (269 .tsx), ~2.359 servidor; fechas `es-ES` fijas; conversación ya multilingüe por prompt. Diagnóstico: el trabajo es extracción una sola vez por zonas; las lenguas después son cadena industrial (generar catálogo con glosario, puerta automática de claves/plurales/variables/longitud, revisión de lo marcado). Ejecución simulada: esta campaña.

Zonas del repo completo, en orden de extracción:
1. Interfaz web (shell, navegación, apps suite, agenda/correo/mensajes).
2. Servidor: errores, mensajes, validaciones con código+clave.
3. Portal público de fichas y páginas servidas (HTML lang, fechas).
4. Plantillas: correo, notificaciones, WhatsApp, documentos generados.
5. Contenido que no es interfaz: SOPs, personas/RAG, memoria (se genera en lengua del usuario, no catálogo).
6. Voz: TTS/STT por lengua, capacidad aparte.
7. Lenguas: en → fr/it → el → de/pt → RTL (ar/he) → asiáticas → resto por demanda.

**Gate 1:** Alfonso aprueba zonas y orden. Sin su "sigue" no hay Macroturno 2.

## Macroturno 2 — Zona interfaz web: patchset simulado

Audit de textos por pantalla, diagnóstico de concatenaciones y desbordes, patchset simulado: claves propuestas por archivo, contrato `t(clave, vars)` ICU, puerta de claves completas y pseudo-localización. Gate 2: informe y parada.

## Macroturno 3 — Zona servidor y errores: contrato simulado

Audit de mensajes/errores, diagnóstico código vs texto, contrato simulado: servidor emite código+clave+vars, cliente traduce; plantillas servidor por locale. Gate 3.

## Macroturno 4 — Portal público y plantillas

Audit portal/HTML servido/correo/WhatsApp, diagnóstico de fechas y lang, patchset simulado. Gate 4.

## Macroturno 5 — Contenido y voz

Audit SOPs/personas/memoria/voz, diagnóstico qué se genera por lengua y qué no se cataloga, contrato simulado de lengua de respuesta y TTS/STT. Gate 5.

## Macroturno 6 — Cadena industrial de lenguas

Simulación completa de añadir una lengua nueva (ejemplo griego y árabe RTL): generación, puerta, revisión, coste por lengua, límites en lenguas con pocos datos. Gate 6: decisión de Alfonso sobre lenguas y quién construye.

## Reglas de la campaña

- Solo lectura y documentos en rama `Muse`; prohibido construir código.
- Cada macroturno termina en gate con informe en chat; sin "sigue" no se avanza.
- Patchsets simulados: claves, contratos y tests que deben fallar, nunca código aplicado.
- Glosario de marca intocable: AgntiaPro, Laia y nombres propios no se traducen.
