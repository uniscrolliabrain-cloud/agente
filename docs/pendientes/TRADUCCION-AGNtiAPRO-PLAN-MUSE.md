# Traducción AgntiaPro — auditoría y orden (Muse)

2026-12-28. Worktree local `~/workspace/traduccion-agntiapro`, rama `Muse` (fcbd0da). Objetivo de Alfonso: inglés, italiano, griego, francés y todas las lenguas del mundo.

## Estado real: no hay sistema i18n

- Sin librería i18n, sin archivos de locale, sin catálogo de claves (búsqueda `i18n|locale` y find `*locale*|es.json|en.json`: nada).
- Español hardcodeado en código: ~1.983 líneas con caracteres españoles en 269 archivos `.tsx` de `apps/web/src`; ~2.359 líneas en `apps/server/src` (mensajes, errores, prompts, plantillas).
- Fechas y números con `"es-ES"` fijo (Portal, ChatViews, language.ts), `lang="es"` en HTML servido, `language:"es"` en perfil y llamadas.
- Lo que ya es multilingüe sin trabajo: la conversación. El prompt de chat dice "Contesta en el idioma de quien te escribe" (`modelos-chat.ts:30`); Fast/Slow responden en la lengua del usuario. El problema es la interfaz y los textos del sistema, no los agentes.
- Contenido que NO se traduce como interfaz: SOPs (104, instrucciones con papel/criterios en español), personas/RAG, documentos del cliente, memoria. Eso es contenido; se genera en la lengua del usuario o se traduce bajo demanda, no entra en el catálogo UI.

## Cómo se hace (sin rehacer la app)

1. **Catálogo de claves primero, lenguas después.** Extraer textos de interfaz a claves (`agenda.hoy`, `correo.porAprobar`) con español como fuente. Sin esto, cada lengua es una copia del código.
2. **Formato ICU MessageFormat** (plurales, género, fechas/números con `Intl` por locale). Griego, árabe, hebreo y lenguas RTL exigen `dir` y layout espejo: decidir RTL en el diseño del catálogo, no al final.
3. **Locale como dato del usuario/tenant**, no del navegador solo: perfil → tenant → Accept-Language → es. Fechas, moneda, zona horaria salen del mismo sitio.
4. **Servidor**: errores y mensajes con código + clave, el cliente traduce; plantillas de correo/portal por locale. Prompts de sistema quedan en español internamente (el modelo entiende), con instrucción de responder en la lengua del usuario — ya existe.
5. **Traducción automática con revisión**: generar catálogos con LLM desde el español, glosario fijo de marca (AgntiaPro, Laia, nombres de apps no se traducen), y puerta que falla si falta una clave en una lengua publicada.
6. **Pseudo-localización en tests**: texto alargado y acentuado para cazar desbordes antes de traducir de verdad.

## Orden propuesto

1. Infraestructura: catálogo + `Intl` + locale en perfil + puerta de claves completas. Una pantalla piloto completa (Agenda) en inglés para validar el patrón.
2. Inglés completo de interfaz (web + portal + errores servidor). Es la lengua que abre mercado y la que mejor revisas.
3. Francés e italiano (misma familia, revisión fácil, mercado europeo).
4. Griego (alfabeto distinto, prueba real del sistema: fuentes, plurales, longitud).
5. Alemán y portugués.
6. Árabe/hebreo con RTL cuando el layout lo soporte; después asiáticas (chino, japonés, coreano) revisando densidad y fuentes.
7. Resto de lenguas por demanda: con catálogo y puerta, añadir una lengua es generar + revisar, no programar.

## Riesgos

- Traducir antes de extraer claves = trabajo tirado.
- Textos concatenados en código (`"Nota del " + fecha`) rompen gramática en otras lenguas: cazarlos en la extracción.
- Longitud: alemán/griego desbordan botones pensados en español; pseudo-localización lo caza.
- Voz: TTS/STT por lengua es otra capacidad (language_code hoy fijo "es" en calls.ts), no entra en la primera fase.
