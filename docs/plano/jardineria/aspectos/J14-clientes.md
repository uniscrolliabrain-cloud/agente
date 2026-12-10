# J14 · clientes/: un solo formato

> Campaña de jardinería · Depende de: A11, A12 · Rama: `jardineria/j14-clientes` · Informe: `docs/plano/jardineria/informes/J14.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Unificar las definiciones de empresa en el formato de A11.

## Qué revisar

- clientes/agntia*, _example, _template, _base, _academia, default
- fly.toml (AGENTE_CLIENTS_DIR=/data/clientes)

## Patchsets

- PS1: migrar lo que falte al formato único.
- PS2: retirar formatos antiguos y sus scripts.
- PS3: decidir con el founder dónde vive la definición publicada (base de datos versionada) y qué queda en el repo.

## Aceptación

- Un formato; las tres empresas compilan.
- Suite verde.

## Prohibido

- Perder datos de personas o SOPs.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J14.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
