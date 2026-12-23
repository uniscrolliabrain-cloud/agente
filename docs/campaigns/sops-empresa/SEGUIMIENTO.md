# Seguimiento de la campaña «recetas de una empresa completa»

Rama de trabajo: `campaign/sops-empresa` (base `claude/computer-grande`). Documento de trabajo, no canónico.

| Nodo | Estado | Notas |
|---|---|---|
| N1 · Comprobar | PASS | [INVENTARIO.md](INVENTARIO.md). Ninguna capacidad hija está instalada por defecto; todas las recetas funcionan sin ellas. |
| N2 · Dos pasos nuevos | PASS | `calculate` y `capability` en el motor v1, registro, allowlist, fence y vistas. Ajuste anotado: el esquema del SOP gana `inputs` opcional para fallar con `FALTA_DATO` y `calculate` lleva `where` para filtrar filas y `missing`/`complete` para no convertir importes ausentes en cero. |
| N3 · Las 12 de siempre | PASS | Mismos IDs; conciliación suma con `calculate`; textos con los nueve puntos. `sops-agntia.test.ts` sigue pasando sin cambios. |
| N4 · Cadena principal | PASS | 9 recetas nuevas repartidas ya por áreas (`clientes/agntia/sops/<area>.ts`, `sops.ts` solo reexporta). `tests/capacidades/sops-cadena.test.ts` ejecuta la cadena con modelos simulados: cálculo 100000 − 10% = 90000 y factura 90000 + 21% = 108900 en céntimos; `prepare_email` queda en `waiting_approval`; falta de dato obligatorio falla con `FALTA_DATO` sin llamar al modelo. `calculate` acepta además `values` y `percent {of,rate}`; un `calculate` opcional fallido se salta como los de lectura. |
| N5 · Captar | PASS | 13 recetas nuevas en `clientes/agntia/sops/captar.ts` (15 del área). `tests/capacidades/sops-captar.test.ts` ejecuta las 13 por HTTP con modelo simulado; `preparar-campana` suma el presupuesto con `calculate` y `leer-resultados-campana` cuenta y agrupa leads con `calculate`. Capacidades hijas opcionales (`marketing_segment_audience`, `branding.compile-design-tokens`, `social.publication.prepare`, `social.account.health`) quedan saltadas si no están instaladas. |
| N6 · Vender y legal | PASS | 5 de vender (11 del área) y 6 de legal (7 del área) nuevas. `tests/capacidades/sops-vender-legal.test.ts` las ejecuta por HTTP con modelo simulado; `negociar-condiciones` calcula descuento, precio nuevo y diferencia con el mínimo con `calculate` (100000 − 10% = 90000, 5000 sobre el mínimo). `atender-reclamacion` deja la respuesta en `waiting_approval`. |
| N7 · Entregar y dinero | PASS | 6 de entregar (12 del área) y 5 de dinero (8 del área) nuevas. `tests/capacidades/sops-entregar-dinero.test.ts` ejecuta las 11 por HTTP; `prevision-caja` (270000), `revisar-gastos` (23000; IA 20000, Infra 3000), `rentabilidad-cliente` (90000 facturado de 2 facturas propias, margen 60000), `revisar-precios` (margen −20000, −22,2%) y `coste-herramientas` (23000) verifican las cifras del motor. `revisar-seguridad-entrega` deja las lecturas `security.*` como capacidades opcionales. |
| N8 · Cuidar y dirigir | PASS | 6 recetas nuevas en `clientes/agntia/sops/dirigir.ts` (9 del área). Catálogo completo: 62 recetas en 6 áreas. `tests/capacidades/sops-dirigir.test.ts` ejecuta las 6 por HTTP; `briefing-del-dia` cuenta leads y facturas con `calculate`. |
| N9 · Que se puedan usar | pendiente | |
| N10 · Cierre | pendiente | |
