# Traducción — Macroturno 2: interfaz web (simulación Muse)

2026-12-28. Solo lectura, patchset simulado, nada construido.

## Audit

Textos en español por zona de `apps/web/src` (líneas con caracteres españoles en .tsx): `workspaces/` 1.269, `components/` 551, `asistente/` 38, `product/` 37, `gift/` 15, `observer/` 14, resto menor. Total ~1.983 líneas en 269 archivos. Fechas/horas con locale fijo `es`: 71 llamadas. Concatenaciones texto+variable detectadas: 12 (las que rompen gramática al traducir; el resto son frases completas, buenas para catálogo).

## Diagnóstico

La extracción es mecánica en el 90%: frases completas en JSX que pasan a clave. El 10% con diseño: concatenaciones (pasan a ICU con variables), plurales a mano (pasan a plural ICU), fechas fijas (pasan a `Intl` con locale del perfil), y textos que son datos demo del launcher (no se traducen como interfaz, se marcan demo). `workspaces/` concentra el 64%: es donde va el grueso, pantalla a pantalla, no de golpe.

## Patchset simulado

- Nuevo `apps/web/src/i18n/`: catálogos `locales/{es,en,fr,it,el}.json`, `t(clave, vars)` con ICU MessageFormat, `useLocale()` desde perfil → tenant → navegador → es, `Intl.DateTimeFormat/NumberFormat` por locale, `dir` para RTL futuro.
- Claves por zona: `nav.*`, `agenda.*`, `correo.*`, `comun.*` (piloto local ya simulado con 22 claves en 5 lenguas, sin publicar código).
- Extracción por pantalla en orden de uso real: shell/navegación → Agenda → Correo/Mensajes → resto de workspaces por frecuencia, components compartidos primero para no duplicar claves.
- Contrato: ninguna pantalla lee catálogo directo; todo por `t()`. Marca y nombres propios fuera del catálogo (glosario).
- Puertas que deben fallar: clave usada sin existir en es; lengua publicada con claves faltantes; variable ICU perdida en traducción; texto español nuevo en .tsx fuera de catálogo (escaneo, como las reglas de arquitectura existentes); pseudo-localización que desborda botones.

## Coste simulado

Extracción: el trabajo grande, por pantallas, una vez. Lenguas: generar catálogo completo con glosario + puerta + revisión de marcados; coste por lengua bajo y decreciente. Riesgo principal: longitud en alemán/griego y concatenaciones escondidas.

**Gate 2:** informe entregado en chat. Sin "sigue" de Alfonso no hay Macroturno 3.
