# Seguimiento de la campaña «recetas de una empresa completa»

Rama de trabajo: `campaign/sops-empresa` (base `claude/computer-grande`). Documento de trabajo, no canónico.

| Nodo | Estado | Notas |
|---|---|---|
| N1 · Comprobar | PASS | [INVENTARIO.md](INVENTARIO.md). Ninguna capacidad hija está instalada por defecto; todas las recetas funcionan sin ellas. |
| N2 · Dos pasos nuevos | PASS | `calculate` y `capability` en el motor v1, registro, allowlist, fence y vistas. Ajuste anotado: el esquema del SOP gana `inputs` opcional para fallar con `FALTA_DATO` y `calculate` lleva `where` para filtrar filas y `missing`/`complete` para no convertir importes ausentes en cero. |
| N3 · Las 12 de siempre | PASS | Mismos IDs; conciliación suma con `calculate`; textos con los nueve puntos. `sops-agntia.test.ts` sigue pasando sin cambios. |
| N4 · Cadena principal | pendiente | |
| N5 · Captar | pendiente | |
| N6 · Vender y legal | pendiente | |
| N7 · Entregar y dinero | pendiente | |
| N8 · Cuidar y dirigir | pendiente | |
| N9 · Que se puedan usar | pendiente | |
| N10 · Cierre | pendiente | |
