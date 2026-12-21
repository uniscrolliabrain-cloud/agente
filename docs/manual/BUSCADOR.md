# Buscador del patrimonio de información

Busca en todos los repositorios de la empresa y en los chats guardados, con calidad de buscador web: entiende español sin tildes, plurales y género, tolera erratas, reconoce sinónimos de negocio ("cuánto cobro" encuentra "precio") y premia el título, la frase exacta y que aparezcan todas las palabras. Devuelve el fragmento que responde, con lo encontrado marcado.

## Uso en Termux

```
pnpm buscador:rastrear              # una pasada por repos y chats
pnpm buscador:rastrear --cada 30    # rastreo continuo cada 30 minutos
pnpm buscar "catálogo de microservicios"
pnpm buscar "peluquerías" --proyecto agntia-s-c-de-tenerife --limite 20
pnpm buscar "presupuesto" --chats <dueño>
```

La aplicación consulta el mismo índice en `GET /api/buscador?q=…&proyecto=…&tipo=archivo|chat&limite=…`.

## Fuentes

Por defecto se rastrean los repositorios Git hermanos de `agente` (su carpeta padre y un nivel más). Para elegirlos, crear `~/.agntia/buscador/fuentes.json`:

```json
{ "repos": [ { "proyecto": "Santa Cruz", "ruta": "/data/data/com.termux/files/home/agntia-s-c-de-tenerife" } ], "chats": true }
```

Se indexan Markdown, texto, JSON, YAML y HTML. Cada fila de CSV, TSV o JSONL es un documento propio (por ejemplo, cada lead). Se omiten código, dependencias, archivos de bloqueo y binarios. Los chats se leen de PostgreSQL (`records`, tipos `threads` y `conversations`) en una transacción de solo lectura, con la conexión de `DATABASE_URL` en `.env`.

## Garantías

- Los repositorios solo se leen; el rastreador nunca escribe en ellos.
- El índice vive en `~/.agntia/buscador/indice.json.gz` (o `AGNTIA_BUSCADOR_DIR`) y se escribe de forma atómica. Sin índice, la ruta responde sin resultados.
- Un chat solo se devuelve a su dueño. Los documentos de `legacy` y archivos históricos puntúan menos: son evidencia, no fuente vigente. Las copias idénticas se muestran una vez.
- La calidad se mide con `pnpm exec tsx scripts/search/evaluar.ts`: veinte preguntas reales con su documento esperado.

Código: `apps/server/src/engine/search/` (analizador, motor, almacenamiento), `apps/server/src/search-routes.ts`, `scripts/search/`.
