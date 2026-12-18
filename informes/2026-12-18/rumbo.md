# Rumbo frente a la hoja de ruta
Generado 2026-12-18T10:02:36.294Z · main `aa1e398e0`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 0 | 136 | 3542 | 16 % | 283 |
| Capacidad operativa | 0 | 84 | 3259 | 15 % | 165 |
| Empresa | 3 | 84 | 2654 | 12 % | 141 |
| Experiencia | 25 | 183 | 6714 | 30 % | 475 |
| Uso interno y observación | 4 | 53 | 3832 | 17 % | 74 |
| Evolución cognitiva | 0 | 83 | 2196 | 10 % | 213 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 63 | 1176 | 313 | 313 | 27 |
| 7 días | 1316 | 26703 | 11070 | 847686 | 41 |
| 30 días | 4107 | 271054 | 36688 | 1022785 | 14 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 543
- `a95b66072` docs(ux): recibo MT42 y corrección de UI Lab
- `9d039b5e6` fix(ux): accesos rápidos dentro de la lista del menú, sin restarle altura
- `484262451` feat(ux-work): mount real execution agenda and scoped detail
- `b925d8147` feat(ux-work): WorkSchedule.tsx
- `3936c350d` feat(ux-work): schedule.ts
- `49f58c094` feat(ux-navigation): bind quick access to authenticated company and actor
- `249544458` feat(ux-navigation): mount personal quick access
- `78386ce64` feat(ux-navigation): QuickAccess.tsx
- `b70d01b46` feat(ux-directory): reuse directory search and related project navigation
- `5e286e0da` feat(ux-directory): separate real team from synthetic fixtures
- `fcb22b7f4` feat(ux-directory): add real read-only directory
- `2ae5df6ab` refactor(ux-editor): mount shared block operations in company notebook
- `36285457b` refactor(ux-editor): reuse shared notebook history and dictation primitives
- `d82d8f2df` fix(ux-documents): handle preview decoding errors
- `58c34ba14` fix(ux-documents): require exact MIME and allow inert text formats
- `90cd785e9` fix(code-campaigns): explicit accessible project selector name
- `4b349ca6b` feat(ux-receipts): mount pending receipt cards from existing census
- `58d6ef1b5` feat(ux-receipts): add effects-projection.ts
- `90177da6e` test(code-campaigns): cover governed planning flow in browser QA
- `bc28209c2` fix(code-campaigns): isolate mutation locks across sessions and selection
- `0b868e6b0` fix(code-campaigns): clear campaign data and fence asynchronous responses on session changes
- `a31c1dba8` ux(code-campaigns): clarify planning versus verified execution
- `67b32651b` guard(code-campaigns): reject unverified campaign execution targets
- `eecefd8ff` wire(code-campaigns): mount recovered campaign workspace beside execution and chat
- `f9de89b26` wire(code-campaigns): restore scoped campaign routes without replacing current runtime
- `1bcc459a6` recover(code-campaigns): restore previously developed campaign and macroturn foundation
- `e290bbf10` recover(code-campaigns): restore previously developed campaign and macroturn foundation
- `d0dad5fd8` test(code-execution): exercise governed task retry and approval receipts in browser fixture
- `7e7a19e9a` feat(ux-composition): use shared envelope renderer in live launcher
- `a749b1d57` feat(ux-composition): add ServedView.tsx
- `6d50e7c75` feat(ux-composition): add model.ts
- `48e8b0aed` fix(code-execution): fence stale approvals and session transitions
- `453ef2e42` feat(ux-observation): validate evidence in ReportsPanel.tsx
- `1f5af1458` feat(ux-observation): validate evidence in AlertsPanel.tsx
- `3c42b2812` feat(ux-observation): validate evidence in ReplayPanel.tsx
- `4233e987f` feat(ux-observation): add evidence.ts
- `a5e1d4611` feat(ux-code): mount work library alongside canonical chat
- `65369b532` feat(ux-code): add CodeWorkLibrary.tsx
- `216ac096b` feat(ux-code): add work.ts
- `53ea40b77` fix(code-chat): la cabecera de Code ya no tapa Opciones del chat canónico, con regresión de navegador
