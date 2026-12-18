# F01 — Auditoría de la intervención GPT (G01–G10)
Auditor: Claude. Rama ux/convergence-mt58. Head auditado 26141f1e (incluye `problema_gpt`). Main 95076f88. Sin reset ni force-push: todos los commits GPT se conservan.

## Procedencia (P01)
- MT60 nombra el "PR144 context producer" como gate pendiente; MT62 manda revisar PR144. No existen documentos MT59, MT61 ni MT63 en ninguna rama remota.
- `chat-navigation.ts` y `turn-ports.ts` solo existen en campaign/rescate/direccion-sistemica (PR144, 71424beb) y campaign/rescate/core12 (PR144 + 4 commits). Ninguna rama UX posterior contiene otra versión del circuito.
- core12 solo añade sobre PR144, en estos archivos, controles de seguridad en context.ts que ya están en main y en la rama. PR144 es la fuente vigente.

## Clasificación
| Id | Commit | Veredicto | Evidencia |
|---|---|---|---|
| G01 | c7fcfcc2 | KEEP | Solo documental |
| G02 | 11078a61 | KEEP | `chat-navigation.ts` idéntico (blob) a PR144 |
| G03 | 3698996c | KEEP | Test idéntico a PR144; 3/3 PASS |
| G04 | 9bfb904b | KEEP | `chat.ts`: campo opcional, snapshot y serialización; latente (ningún llamador lo pasa) |
| G05 | 810196f4 | KEEP | `useChat` 5.º parámetro opcional del hook; App.tsx no lo pasa: latente |
| G06 | c7f487db | KEEP | `context.ts` queda idéntico a PR144 |
| G07+G09 | 0b4d713e, 27d3ee69 | KEEP | Sin turnContext el digest es el de siempre (compatibilidad de prompts históricos); con él, digest e integridad verificados en lectura. cognition-v2 en Postgres PASS |
| G08 | 5099dba7 | KEEP | `professional-prompt.ts` idéntico a PR144; contrato PR144 4/4 PASS |
| G10 | 65aefc43 | FIX (aplicado) | Pasaba la query enriquecida con temas profesionales; PR144 usa el texto humano y presupuesto 8000 |

Ninguno REVERT ni SUPERSEDED.

## Riesgos P02–P04
- P02: los archivos ausentes (turn-ports, method-store, notebook-method-*, company-exercises) no son importados por la rama; typecheck PASS. Son el montaje de los puertos (app.ts de PR144) y quedan fuera: sin ellos el circuito está inactivo.
- P03: circuito completo NO certificado. Interfaz no envía navegación (App.tsx) y servidor no monta `turnPromptPorts`.
- P04: si un cliente envía `navigationContext` sin puertos montados, el turno se deniega con TURN_CONTEXT_PORTS_UNAVAILABLE (fail-closed, contrato de PR144, cubierto por test). Hoy ningún cliente propio lo envía. Sin `navigationContext` el runtime no cambia (suite completa PASS).

## Comandos (head dbfe1d1f + este documento)
| Comando | Resultado |
|---|---|
| pnpm install --frozen-lockfile | 0 |
| pnpm typecheck (en 26141f1e y tras el fix) | 0 |
| pnpm test (26141f1e) | 0 — 2322 tests, 2288 PASS, 0 FAIL, 29 skip, 5 todo |
| node --test tests/contratos/chat-navigation-snapshot.test.ts | 3/3 PASS |
| node --test tests/contratos/transversal-prompt.test.ts | 4/4 PASS |
| cognition-v2-*, transversal/conversacion-real-postgres, transversal/rls y ambos contratos con COGNITION_TEST_POSTGRES_URL (PostgreSQL 16 limpio, --test-concurrency=1) | 104/104 PASS |

Una primera pasada en Postgres reutilizado dio 4 FAIL por estado residual (roles y tablas de una ejecución previa); en clúster limpio 104/104. NOT_RUN: navegador, suite completa tras el fix (solo cambia el argumento de una llamada; typecheck y cognition-v2 PASS).

## Pendiente para cerrar F01
1. Montar los puertos: recuperar de PR144 `turn-ports.ts` y sus dependencias longitudinales, más el bloque de app.ts, verificando su procedencia y contra el código vivo.
2. Conectar App.tsx → useChat con el productor de navegación real.
3. Prueba de recorrido completo (PR144 `tests/direccion-sistemica-recorrido.test.ts` como candidato) y navegador.
F00-U02 sigue pendiente. `problema_gpt` en la raíz debería moverse a docs/ux-audit/handoff-final/ o retirarse por decisión del founder.
