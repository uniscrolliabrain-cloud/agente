# BIOPSIA MINIMALISMO — Persistencia y bases de datos

19 diciembre 2026. SHA auditado: [c783baed391d7df8bb1568dbeaee0a914629a8f6](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6). Solo lectura en la investigación; documentación posterior autorizada. Sin cambios Fly, secretos, conexiones, bases, código ni despliegues.

## Dictamen
El núcleo inspeccionado usa PostgreSQL vía pg 8.16.3, PGlite 0.3.14 como alternativa embebida, pgvector para RAG, sesiones propias por defecto, JWT Supabase opcional, OAuth propio Google/GitHub, archivos locales y RLS nativo de PostgreSQL. API y workers separados usan DATABASE_URL; BUSINESS_DATABASE_URL tiene un propósito independiente. Dos resolvers de Supabase en kernel/config y kernel/tenancy se declaran pendientes de wiring; consumidores efectivos pendientes de confirmar. Búsqueda GitHub: supabase 145, neon 97, DATABASE_URL 111, pgvector 37, PGlite 232, SDK @supabase/supabase-js 0 resultados. Son conteos de búsqueda, no inventario exhaustivo de dependencias ni prueba de configuración efectiva.

Es viable estudiar la independencia de Supabase y Neon sin reconstruir el Store. No certificada todavía la migración ni el proveedor activo. No eliminar servicios de auth o datos hasta verificar consumidores y restauración completa.

## Índice
- [Hallazgos DB01–DB07](01-HALLAZGOS.md)
- [Arquitectura y campaña propuesta](02-MIGRACION.md)


## Biopsia profunda incorporada desde el chat de persistencia
- [Índice maestro de los 103 hallazgos DB-001–DB-103](biopsia-profunda/README.md)
- [Anexo de contexto, cálculos, correcciones y límites](biopsia-profunda/ANEXO-CHAT.md)

Los cinco documentos originales están copiados literalmente. Los siete DB01–DB07 anteriores no se reemplazan. El fundador declara que Neon no se usa y que la transferencia excesiva se origina en el UX de carga; pendiente de medición efectiva. MT01 abierto.
