# J06 · Partir engine/service.ts

> Campaña de jardinería · Depende de: J03, J04, J05 · Rama: `jardineria/j06-partir-service` · Informe: `docs/plano/jardineria/informes/J06.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Dividir la clase de 3.300 líneas por responsabilidad, sin cambiar comportamiento.

## Qué revisar

- apps/server/src/engine/service.ts (≈90 métodos: tareas, objetivos, monitores, ideas, artefactos, uso, búsqueda, mantenimiento, cognición)

## Patchsets

- PS1: tests que fijen comportamiento de lo que se mueve.
- PS2: extraer módulos (tareas, artefactos, mantenimiento, uso/búsqueda, configuración por tenant…) uno por patchset; service.ts queda como fachada fina o desaparece.

## Aceptación

- Ningún fichero > ~400 líneas sin justificar.
- Capacidades verdes.

## Prohibido

- Cambiar comportamiento en el mismo patchset.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J06.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
