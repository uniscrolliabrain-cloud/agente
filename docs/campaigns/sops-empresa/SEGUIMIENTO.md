# Seguimiento de la campaña «recetas de una empresa completa»

Rama de trabajo: `campaign/sops-empresa` (base `claude/computer-grande`). Documento de trabajo, no canónico.

| Nodo | Estado | Notas |
|---|---|---|
| N1 · Comprobar | PASS | [INVENTARIO.md](INVENTARIO.md). Ninguna capacidad hija está instalada por defecto; todas las recetas funcionan sin ellas. |
| N2 · Dos pasos nuevos | PASS | `calculate` y `capability` en el motor v1, registro, allowlist, fence y vistas. Ajuste anotado: el esquema del SOP gana `inputs` opcional para fallar con `FALTA_DATO` y `calculate` lleva `where` para filtrar filas y `missing`/`complete` para no convertir importes ausentes en cero. |
| N3 · Las 12 de siempre | PASS | Mismos IDs; conciliación suma con `calculate`; textos con los nueve puntos. `sops-agntia.test.ts` sigue pasando sin cambios. |
| N4 · Cadena principal | PASS | 9 recetas nuevas repartidas ya por áreas (`clientes/agntia/sops/<area>.ts`, `sops.ts` solo reexporta). `tests/capacidades/sops-cadena.test.ts` ejecuta la cadena con modelos simulados: cálculo 100000 − 10% = 90000 y factura 90000 + 21% = 108900 en céntimos; `prepare_email` queda en `waiting_approval`; falta de dato obligatorio falla con `FALTA_DATO` sin llamar al modelo. `calculate` acepta además `values` y `percent {of,rate}`; un `calculate` opcional fallido se salta como los de lectura. |
| N5 · Captar | PASS | 13 recetas nuevas en `clientes/agntia/sops/captar.ts` (15 del área). `tests/capacidades/sops-captar.test.ts` ejecuta las 13 por HTTP con modelo simulado; `preparar-campana` suma el presupuesto con `calculate` y `leer-resultados-campana` cuenta y agrupa leads con `calculate`. Capacidades hijas opcionales (`marketing_segment_audience`, `branding.compile-design-tokens`, `social.publication.prepare`, `social.account.health`) quedan saltadas si no están instaladas. |
| N6 · Vender y legal | pendiente | |
| N7 · Entregar y dinero | pendiente | |
| N8 · Cuidar y dirigir | pendiente | |
| N9 · Que se puedan usar | pendiente | |
| N10 · Cierre | pendiente | |
