# Traducción — Macroturno 6: cadena industrial de lenguas (simulación Muse)

2026-12-28. Solo lectura, simulación completa, nada construido. Cierre de campaña.

## Simulación: añadir una lengua nueva

Entrada: catálogo español fuente con claves ICU, glosario de marca (AgntiaPro, Laia, nombres propios intocables), notas de contexto por clave. Cadena:

1. Generación del catálogo completo con LLM, por namespaces, con glosario y contexto.
2. Puerta automática que puede fallar: claves completas, variables ICU intactas, plurales válidos para la lengua, longitud dentro de rango, marca sin traducir, ningún texto igual al español salvo glosario.
3. Revisión humana solo de lo marcado por la puerta y de textos legales/públicos.
4. Pseudo-localización y captura de pantallas clave en la lengua nueva.
5. Publicación como lengua disponible; a partir de ahí, cada clave nueva en español obliga a regenerar el delta en todas las lenguas publicadas o la puerta bloquea.

Coste: la primera lengua paga la infraestructura; cada lengua siguiente es generación + revisión de marcados. El coste crece con claves nuevas, no con lenguas: por eso la extracción única de los Macroturnos 2-4 es el 80% del trabajo total.

## Ejemplo griego (el)

Alfabeto distinto, plurales propios, longitud mayor que español en botones. La cadena lo caza: puerta de longitud + pseudo-localización antes de publicar. Piloto local ya simulado: 22 claves nav/agenda en el, sin código publicado.

## Ejemplo árabe (ar, RTL)

Exige `dir="rtl"` y layout espejo decidido en infraestructura, no por lengua: navegación, iconos direccionales, fechas y números con `Intl` ar-EG/ar-SA según mercado. Si el layout nace espejable en el Macroturno 2, árabe y hebreo entran en la misma cadena; si no, son un proyecto aparte. Esta es la única decisión que no se puede dejar para después.

## Límites honestos

- Lenguas europeas y grandes asiáticas: industrial, calidad alta con revisión de marcados.
- Lenguas con pocos datos: la puerta caza forma, no matiz; revisor nativo o calidad menor declarada.
- Voz por lengua: capacidad aparte (Macroturno 5), no bloquea texto.
- "Todas las lenguas del mundo": la cadena llega a decenas con calidad; cientos solo con revisión nativa por lengua. Se publica lengua a lengua, nunca de golpe.

## Orden final recomendado

Infraestructura + Agenda piloto en → en completo → fr/it → el → de/pt → ar/he RTL → zh/ja/ko → resto por demanda.

**Gate 6, cierre de campaña:** decisión de Alfonso: lenguas, orden y quién construye. Muse no construye: simula, audita e informa.
