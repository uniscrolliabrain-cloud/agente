# Internacionalización de AgntiaPro — plan corregido de campaña

Fecha: 2026-12-28. Rama documental: `Muse`. Estado: diseño; no se ha construido i18n.

## Objetivo

Internacionalizar la interfaz y las comunicaciones de producto sin traducir indiscriminadamente el patrimonio empresarial, las instrucciones internas ni la memoria. Primera lengua de producto: inglés; después francés/italiano, griego, alemán/portugués, RTL y otras según demanda y revisión disponible.

## Diagnóstico que debe conservarse como baseline, no como verdad eterna

La auditoría de Muse reportó ausencia de infraestructura i18n, ~1.983 líneas con español en 269 TSX de `apps/web/src`, ~2.359 líneas en servidor, 71 usos de locale fijo y 12 concatenaciones. Son métricas de búsqueda heurística: no equivalen a 1.983 cadenas traducibles. Freebuf debe repetir el inventario en el commit de ejecución, separar textos UI, contenido, comentarios, prompts, datos demo y logs, y guardar el resultado reproducible.

La conversación ya tiene instrucción de responder en el idioma de quien escribe. No confundir esto con que la interfaz, las plantillas y los mensajes del sistema estén internacionalizados.

## Arquitectura

### 1. Catálogo de interfaz

- Catálogo fuente español con claves estables por dominio (`nav.*`, `agenda.*`, `correo.*`, `error.*`, `portal.*`, `catalogo.*`).
- ICU MessageFormat para plurales, selectores y variables; no concatenar fragmentos gramaticales.
- Un runtime i18n tipado, validación de claves y variables; no acceder a JSON directamente desde componentes.
- Glosario de marca versionado: AgntiaPro, Laia y nombres propios/productos no se traducen salvo decisión expresa.
- Los catálogos se versionan y se publican de forma atómica; nunca se publica un locale parcial.

### 2. Resolución de locale — no confundir con tenant ni zona horaria

Orden recomendado:
1. Preferencia explícita del usuario.
2. Preferencia por usuario/rol en el perfil, si existe.
3. Locale predeterminado de la empresa/tenant.
4. `Accept-Language` del visitante para superficies públicas sin sesión.
5. Español como fallback explícito.

Guardar locale como preferencia del usuario, con override por conversación o destinatario cuando corresponda. Tenant no debe ser la única preferencia: dos personas de una empresa pueden trabajar en idiomas distintos.

Zona horaria, moneda y formato regional son datos separados. `Intl` recibe locale + timezone/currency explícitos; no inferir zona horaria a partir del idioma.

### 3. Web y superficies públicas

- Un piloto vertical completo: shell + Agenda, navegación, formularios, vacíos, errores, fechas, plurales y responsive.
- Después extracción por pantallas; componentes compartidos primero para no duplicar claves.
- `lang` y `dir` dinámicos en HTML, portal, login y páginas servidas.
- RTL se diseña en infraestructura con propiedades lógicas CSS y pruebas visuales; no basta con cambiar `dir`.

### 4. Servidor y mensajes salientes

- Errores de API: código estable + clave + variables tipadas. Logs, métricas, eventos, receipts y trazas permanecen técnicos/estables y no se traducen.
- El cliente presenta el texto localizado; no traducir códigos internos.
- Correo/WhatsApp/notificaciones: distinguir cuerpo redactado por el agente (lengua del destinatario) del envoltorio fijo del producto (catálogo localizado).
- Locale del destinatario explícito; fallback a idioma de la conversación solo cuando la política lo permita, nunca a idioma del emisor por accidente.
- Textos legales, consentimiento, privacidad, pagos y comunicaciones regulatorias requieren revisión humana/competente antes de publicarse.

### 5. Contenido empresarial, SOPs y memoria

No convertir SOPs, personas, RAG, documentos del cliente ni memoria en miles de claves UI. Se mantienen como contenido y se generan/resumen en la lengua solicitada, conservando el original y la fuente. Nombres/descripciones que sí aparecen como catálogo de producto o tienda se localizan en namespace `catalogo.*`.

La memoria no se traduce destructivamente al guardar. Puede ofrecer traducción de presentación/recuperación bajo demanda, preservando el original y marcando que la traducción es una representación, no una nueva fuente de verdad.

Prompts internos pueden permanecer en español si funcionan; la lengua de salida se expresa como parámetro explícito de conversación/destinatario, no solo como frase informal en un prompt.

### 6. Voz

TTS/STT, `language_code`, voces y disponibilidad por proveedor quedan fuera de la primera fase de texto. Después se conectan al locale de conversación con tests de proveedor, coste, latencia y fallback declarados.

## Puertas de calidad

- Clave inexistente, variable ICU ausente o plural inválido: build/test rojo.
- Locale publicado con claves faltantes: publicación bloqueada.
- Texto nuevo de interfaz hardcodeado en zona cubierta: lint/test rojo.
- Pseudo-localización y expansión de longitud en cada pantalla piloto.
- Fechas, números, monedas y zona horaria probados por separado.
- Capturas visuales en idiomas largos y RTL; revisión de navegación, iconos direccionales y formularios.
- Tests de fallback y preferencia del usuario; cambiar idioma no debe cambiar tenant, permisos ni datos.
- Cadenas legales/publicadas con estado de revisión y responsable.

## Orden

1. Rehacer inventario reproducible y clasificar cada texto.
2. Infraestructura i18n + piloto Agenda/shell en inglés.
3. Web completa por pantallas.
4. Errores/API y portal/login.
5. Envoltorios de correo/notificaciones y catálogo visible.
6. Revisión de contenido y memoria (solo reglas de generación/presentación; no traducción masiva).
7. Voz como campaña separada.
8. Cadena industrial de idiomas: en → fr/it → el → de/pt → ar/he RTL → zh/ja/ko → demanda.

**Cierre:** una lengua se considera publicada solo cuando el catálogo, las superficies, las pruebas y la revisión humana exigida están completos.
