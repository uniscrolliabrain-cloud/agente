# Traducción AgntiaPro — Encargo para Claude (preparado por Muse)

2026-12-28. Muse solo lectura y simulación; este encargo es para que Claude construya si Alfonso lo decide. Base: campaña por macroturnos en esta carpeta (`TRADUCCION-CAMPANA-MACROTURNOS-MUSE.md` y macroturnos 2-6).

## Encargo

Internacionalizar AgntiaPro sin rehacer la app, en este orden, parando en cada gate para que Alfonso valide:

1. **Infraestructura i18n web**: `apps/web/src/i18n/` con catálogos ICU, `t(clave, vars)`, locale perfil → tenant → navegador → es, `Intl` fechas/números, `dir` espejable RTL desde el primer día. Puerta: clave faltante en lengua publicada = test rojo; español nuevo en .tsx fuera de catálogo = test rojo.
2. **Piloto Agenda + shell en inglés** completo, capturas antes/después para Alfonso. Gate.
3. **Extracción web por pantallas** en orden de uso: Correo/Mensajes, resto de `workspaces/` (1.269 líneas), `components/` compartidos primero. Concatenaciones a ICU, plurales a plural ICU, 71 fechas fijas a `Intl`.
4. **Servidor**: formalizar código+clave+vars, registro de códigos visibles, 27 textos sueltos a código. Logs/receipts sin traducir.
5. **Portal y login públicos**: `portal.*`/`login.*`, lang/dir dinámicos, locale del visitante. Envoltorio saliente `saliente.*` por locale del destinatario. Legales con revisión humana.
6. **Contenido**: línea de lengua de salida en SOPs/personas; nombres/descripciones visibles a `catalogo.*`; memoria sin traducir.
7. **Lenguas en cadena**: en → fr/it → el → de/pt → ar/he → zh/ja/ko → demanda. Cada lengua: generación con glosario, puerta automática, revisión de marcados, pseudo-localización.

## Reglas

- Glosario intocable: AgntiaPro, Laia, nombres propios.
- Ninguna lengua se publica con claves faltantes.
- Diseño no se toca sin sí de Alfonso con capturas.
- Rama y PR según antesala; nunca push directo a main.
- Tests que puedan fallar en cada gate; declarar NOT RUN lo no ejecutado.
