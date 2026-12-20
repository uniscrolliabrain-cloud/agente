# Rumbo frente a la hoja de ruta
Generado 2026-12-20T09:43:00.014Z · main `605bd569d`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 1 | 135 | 2758 | 14 % | 287 |
| Capacidad operativa | 1 | 74 | 2613 | 13 % | 166 |
| Empresa | 0 | 36 | 1155 | 6 % | 142 |
| Experiencia | 15 | 161 | 7261 | 37 % | 513 |
| Uso interno y observación | 0 | 54 | 3853 | 20 % | 75 |
| Evolución cognitiva | 0 | 77 | 1764 | 9 % | 225 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 24 | 1872 | 908 | 48 | 49 |
| 7 días | 1228 | 25318 | 10274 | 845292 | 41 |
| 30 días | 4279 | 274637 | 37966 | 1024981 | 14 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 521
- `a578fb2ff` MT03: validate configurable cumulative input token limit in trusted CLI
- `f420f5a5a` MT03: account native Codex token usage per turn and interrupt at input budget
- `996b73745` MT03: enable per-conversation worktrees in packaged Code service
- `d5baad307` MT03: replace stale Pi image probe with Codex worktree and Git credential smoke
- `a9692fd31` MT03: configure native GitHub HTTPS credential helper in sandbox
- `6936e40ab` MT03: install GitHub CLI in the Codex service image
- `cdbe5c70e` MT03: mount validated linked Git worktrees inside existing Codex sandbox
- `5efaa5cee` MT03: resolve session-owned worktrees at bridge admission, gated until sandbox wiring
- `0b4f0893a` MT03: add deterministic session worktree resolver with binding validation
- `5ee2f543a` MT03: forward explicitly scoped GitHub credentials to Codex environment
- `4f4dac9df` MT03: reconnect Code workspace to existing live Codex chat shell
- `484190ef3` MT03: restore founder-only Code bridge proxy with existing execution gates
- `9e3e3ef94` fix(code): avoid nested Codex sandbox inside bwrap
- `2029ecc6b` feat(code): install Codex in the CODE image and sandbox
- `3c2a86c72` revert(web): restore original startup metadata and remove added PWA assets
- `dbfe1d1f8` fix(ux): rank turn navigation sources by the human text, as in PR144
- `65aefc435` feat(ux): wire authorized navigation into Fast composition and revalidation
- `27d3ee697` feat(ux): bind optional turn context evidence to durable prompt digest
- `5099dba72` feat(ux): recover transversal prompt composition contracts without runtime activation
- `0b4d713e2` feat(ux): recover transversal prompt composition contracts without runtime activation
- `c7f487dba` feat(ux): recover strict navigation validation and authorized location binding
- `810196f4e` feat(ux): capture optional navigation at turn admission without changing callers
- `9bfb904b4` feat(ux): preserve optional frozen navigation references in chat transport
- `11078a61f` feat(ux): recover MT58 navigation snapshot contract without activation
- `a61ba53ed` feat(ux): recover scoped read-only operations studio without activation
- `a4b9b2ad8` feat(ux): recover isolated document integrity contract
- `a267896d0` fix(project-board): apply card layout outside task workspace
- `b37121fce` converge(mt59): shared contextual renderer
- `787ade5c5` converge(mt59): LivePortfolio.tsx
- `f91499312` converge(mt59): project-board.ts
- `391699354` converge(mt59): ProjectBoard.tsx
- `a8bbdafc9` converge(mt58): CensusPanel.tsx
- `3a9d59d66` converge(mt58): effect-summary.ts
- `a836ea4b2` fix(web): use current AgntiaPro brand for browser and Android icons
- `abf6a75a3` feat(cognition): prepare published professional knowledge outside Fast with current identity and pins
- `31037e8c6` feat(rag): stage internal approval-bound professional document registration
- `6c589508b` fix(cognition): use reserved RAG retriever only with verified professional pins
- `2c5faf4f8` fix(rag): reserve professional source namespace and exclude it from general retrieval
- `028b73c33` fix(rag): deny professional reference serving without exact authorized source pin
- `7886ad840` fix(chat): remove dormant receipt consumer from manual editor release
