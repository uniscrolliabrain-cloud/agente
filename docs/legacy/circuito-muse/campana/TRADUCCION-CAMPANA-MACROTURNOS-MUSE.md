# Internacionalización AgntiaPro — campaña por macroturnos (Muse)

Fecha: 2026-12-28. Simulación documental; no construir código en esta campaña. Cada macroturno produce inventario reproducible, patchset propuesto, contratos, tests y riesgos.

## Principio

Primero se extraen y tipan las cadenas de interfaz; después se generan idiomas. No traducir todo lo que esté escrito en español: distinguir interfaz fija, contenido empresarial, prompts, logs, datos demo y memoria.

## Macroturno 1 — inventario y arquitectura

- Repetir métricas en el commit objetivo y guardar comandos/resultados.
- Clasificar por zona y naturaleza; una línea con acentos no equivale a una cadena UI.
- Definir catálogo ICU, glosario, resolución de locale, timezone/currency separados y reglas de publicación.
- Entregar mapa de pantallas, endpoints, plantillas y páginas servidas.

## Macroturno 2 — infraestructura y piloto web

- Implementar en rama de ejecución separada; piloto vertical shell + Agenda en inglés.
- Cubrir loading/empty/error/success, formularios, plurales, fechas, responsive y cambio de idioma.
- Pseudo-localización, capturas comparables y puerta de claves/variables.
- No expandir al resto de workspaces hasta que el piloto pase.

## Macroturno 3 — extracción web completa

- Componentes compartidos antes de pantallas específicas.
- Extraer por pantalla y namespace; reemplazar concatenaciones por ICU.
- 100% de claves usadas existen en fuente y locales publicados.
- Lint/test impide nuevas cadenas hardcodeadas en las zonas cubiertas.

## Macroturno 4 — servidor, portal y plantillas

- Errores API con código+clave+vars tipadas; logs/receipts/events no se traducen.
- Portal/login/HTML con `lang` y `dir` dinámicos.
- Envoltorios de correo/notificación localizados; cuerpo del agente en lengua del destinatario.
- Revisión humana de textos legales/consentimiento.

## Macroturno 5 — contenido y memoria

- SOP/personas/documentos siguen siendo contenido, no catálogo UI.
- Salida en idioma del usuario/destinatario sin alterar la fuente original.
- Memoria conserva original; traducción solo como representación derivada y trazable.
- Catálogo visible de SOPs/agentes sí se localiza.

## Macroturno 6 — voz (campaña separada)

- Resolver language_code por conversación/destinatario.
- Verificar disponibilidad real de proveedor, pronunciación, latencia, coste y fallback.
- No mezclar voz con el gate de publicación de idiomas de texto.

## Macroturno 7 — cadena industrial

- Generar por namespace con glosario/contexto.
- Validar claves, variables, plurales, longitud, terminología y caracteres.
- Revisión humana de marcados y de todo texto legal.
- Pseudo-localización/capturas antes de publicar.
- RTL con pruebas reales de layout, no solo atributo dir.

## Gates

Cada macroturno termina con: archivos cubiertos, conteo antes/después, claves añadidas, tests ejecutados/NOT RUN, capturas, defectos abiertos y decisión de continuar. No se avanza a una zona amplia si el piloto anterior no tiene puerta de calidad.

## Orden de lenguas propuesto

Inglés → francés/italiano → griego → alemán/portugués → árabe/hebreo RTL → chino/japonés/coreano → resto por demanda y disponibilidad de revisión nativa.

**Muse no construye.** El encargo para ejecución está en `TRADUCCION-ENCARGO-PARA-CLAUDE-MUSE.md`; debe adaptarse al agente/branch que Alfonso designe.
