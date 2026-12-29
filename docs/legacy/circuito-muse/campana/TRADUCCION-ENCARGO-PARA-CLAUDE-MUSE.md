# Internacionalización AgntiaPro — handoff de ejecución

Documento preparado en Muse. No autoriza cambios en `main`. El ejecutor debe trabajar en una rama de ejecución separada y volver a Alfonso en cada gate.

## Orden

1. Repetir inventario en el commit real; clasificar UI, contenido, prompts, logs, datos demo y memoria. No usar conteos de líneas como conteo de traducciones.
2. Infraestructura i18n y piloto completo shell + Agenda en inglés.
3. Extracción web pantalla a pantalla con componentes compartidos primero.
4. Servidor: errores API código+clave+variables; logs/receipts/events permanecen estables.
5. Portal/login/HTML y plantillas salientes por locale del destinatario.
6. Catálogos visibles de SOPs/agentes. No traducir masivamente instrucciones, memoria ni documentos fuente.
7. Voz en fase separada.
8. Añadir idiomas uno por uno, con revisión y pruebas.

## Contrato técnico

- ICU MessageFormat y catálogos tipados.
- Preferencia explícita del usuario → perfil → empresa → Accept-Language (solo visitante sin sesión) → es.
- Locale, timezone y currency son datos separados.
- `lang`/`dir` dinámicos y CSS con propiedades lógicas para RTL.
- Catálogo incompleto, variable ausente o plural inválido bloquea build/publicación.
- Pseudo-localización y capturas visuales en idiomas largos y RTL.
- Cambiar locale nunca cambia tenant, identidad, permisos ni contenido fuente.

## Límites

- Glosario de marca intocable salvo aprobación.
- Legal/consentimiento/pagos: revisión humana antes de publicar.
- Prompts pueden seguir en español; lengua de salida debe ser parámetro explícito.
- Memoria y documentos conservan original; traducción derivada nunca reemplaza fuente.
- Voz/TTS/STT no bloquea la primera entrega de texto.

## Evidencia por gate

Informe de archivos y claves, diff, tests ejecutados y NOT RUN, capturas, fallos y decisión de seguir. No declarar completo por porcentaje de líneas ni por generación automática sin revisión.
