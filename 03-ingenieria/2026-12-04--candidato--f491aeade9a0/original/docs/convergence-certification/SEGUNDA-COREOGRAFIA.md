# Segunda coreografía — Ingeniería de resultados

Circuito complementario de la campaña CONVERGENCE. No repite auditoría: **interpreta, relaciona y transforma** los hallazgos de C00–C07 en decisiones de ingeniería.

Entradas consumidas: `reports/C00`, `C01`, `C02`, `C03`, `C04`, `C05`, `C06`, `C07` (run `run-20261201-rondaI`, HEAD documental `99950378`, baseline `8257d669`).

---

## 0. La corrección de marco

Las tres campañas llevaban meses produciendo documentación sobre sí mismas. La medición de esta ronda dice algo distinto de lo que la propia documentación sugiere:

| Lo que se decía | Lo que se midió |
|---|---|
| «AGNTES tiene 3 tests rojos» | AGNTES **no tiene ningún error propio**; hereda 9 errores de tipo de VIVA, todos en tests |
| «VIVA tiene 88 fallos históricos» | VIVA **202/212 en verde**; los 10 fallos son 3 causas |
| «El repositorio está en mal estado» | **main: 1197 tests, 0 fallos, gate 10/10, 0 violaciones de capas** |
| «Falta implementar» | Falta **ejecutar, montar y conectar**; casi todo está escrito |

**El activo no es código por escribir: es código por encender.**

---

## 1. Las seis perspectivas

### 1.1 Patrimonio — qué debe sobrevivir

| Activo | Evidencia | Veredicto |
|---|---|---|
| Anclas TRANS (27) | 27/27 presentes en main, agntes y viva | **PRESERVADO** |
| Suites TRANS | **64/64 verdes** en main (12 readiness + 52 focales) | **VIVO** |
| Cognición V2 | 71 tests, 62 pass, 0 fail, 9 skipped | **VIVO** |
| VIVA autoridad/observer | 202/212 | **CASI TODO VIVO** |
| FRACTAL corpus | 425 archivos, 245 personas, 36 SOP candidatos, 96 residuales | **PRESERVADO, INERTE** |
| AGNTES G01–G49 | 56 subunidades, 369 rutas | **ESCRITO, NO EJECUTADO** |
| Memoria longitudinal | implementada + 13/13 con fixture | **LATENTE** |

Nada se ha perdido. La preservación TRANS es completa y verificada funcionalmente, que es más de lo que la campaña se atrevía a afirmar.

### 1.2 Coherencia — dónde se contradicen

| Contradicción | Alcance | Gravedad |
|---|---|---|
| **Dos compiladores de actores** (FRACTAL 47 L sin `compileActor` · AGNTES 91 L con él; main ninguno) | S02, todo el pipeline de actores | **P1 estructural** |
| `PersonaActivation` cambió y sus tests no | 5 fallos + 4 errores TS | P2 |
| `admission` exige `corpus`+`consentDigest`, sus tests no los dan | 4 errores TS | P2 |
| `turn-evidence.stages.fast` es unión cerrada, el fixture usa `string` | 1 error TS | P2 |
| `outcome.ts`: tres versiones semánticamente iguales | S05 | cosmético |

Una sola incoherencia real (el compilador). El resto es **deuda de reconciliación**, no diseño divergente.

### 1.3 Conectividad — lo construido que no está enchufado

| Mecanismo | Estado real | Coste de conectarlo |
|---|---|---|
| `LongitudinalMemory` | probado, **no montado** (único call site en `runtime.ts:46` sin el 4º argumento) | **1 línea + bootstrap** |
| Catálogo FRACTAL (245 personas) | `authority: none`, `candidate-not-registered` | requiere el compilador único |
| Profesionales AGNTES | compilan, 46 unidades sin ejecutar | requiere ejecutar y montar |
| Observer / dossier | presente y probado en VIVA | ya conectado en su rama |
| CODE (16 hijos) | fuera del candidato por mandato | no es deuda: es alcance diferido |

Este es el dato más duro de la campaña: **existe capacidad terminada y probada que ningún usuario puede alcanzar**. La memoria longitudinal es el caso puro: 13 pruebas verdes, cero consumidores.

### 1.4 Robustez — lo que rompe de verdad

| Defecto | Ruta | Severidad | Realidad |
|---|---|---|---|
| SQL de scoping por tenant sin `$` en el parámetro | `apps/server/src/db.ts:312` | **P0** | `42P18` reproducido; sobre PG real devolvería vacío (fallo cerrado pero silencioso) |
| Falta guarda `RECONCILIATION_CROSSWALK_SET` | `scripts/lib/viva-reconciliation.ts` | **P1** | acepta crosswalk incompleto y denominador erróneo |
| 9 errores de tipo en tests | 3 archivos | P2 | impiden compilar la rama, no el producto |
| Sin PostgreSQL / Docker | entorno | P1 de campaña | RLS y persistencia **NOT_RUN** |
| `gate:cognition-v2` depende de `artifacts/gate/report.json` | scripts | P3 | orden de ejecución no documentado |

**Dos defectos de producto en todo el territorio.** El resto es entorno y orden.

### 1.5 Economía — complejidad que se puede eliminar sin perder riqueza

| Redundancia | Medida | Qué se gana |
|---|---|---|
| Compilador duplicado | 2 implementaciones, 1 necesaria | −47 líneas y −1 fuente de verdad divergente |
| Traductor de outcomes duplicado | 3 versiones equivalentes | −1 archivo de mantenimiento |
| Ramas con delta cero | `exec/Trans01`, `exec/Trans05`, `converge/trans00-core`, `integration/trans00-core` | 4 refs que no aportan nada y confunden el mapa |
| Documentación vs código | 1.774 `.md` frente a 1.660 TS/TSX | la documentación pesa más que el producto |
| Ramas Trans01–05 | 161 archivos no-md a 753 commits de distancia | valor = criterios; fusionarlas sería carísimo y no añade función |
| `audit:idempotency` | 231 claves duplicadas (advisory, gate verde) | revisar si son pares legítimos o duplicación real |

Nada de esto exige reescribir: son **borrados y reconciliaciones**.

### 1.6 Madurez — los seis niveles, medidos

| Área | IMPLEMENTED | TESTED | MOUNTED | CONNECTED | PROPAGATED | CERTIFIED |
|---|---|---|---|---|---|---|
| Sustrato TRANS / Cognition V2 | ✅ | ✅ 64/64 · 62/71 | ✅ | ✅ | ✅ | ❌ (gate NO_GO por 5 causas externas) |
| Autoridad, claim, fence, SOP | ✅ | ⚠️ parcial | ✅ | ⚠️ | ❌ | ❌ |
| Observer / evidencia | ✅ | ✅ 202/212 | ⚠️ | ⚠️ | ❌ | ❌ |
| Memoria longitudinal | ✅ | ✅ | **❌** | **❌** | ❌ | ❌ |
| FRACTAL catálogo | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Profesionales AGNTES | ✅ | ❌ 46 NOT_RUN | ❌ | ❌ | ❌ | ❌ |
| Compilador de actores | ✅ ×2 | ❌ | ❌ | ❌ | ❌ | ❌ |
| CODE / verticales | — | — | — | — | — | fuera de alcance |

**La madurez real del software es la de main: un núcleo cognitivo con autoridad, evidencia y 1.197 pruebas verdes.** Las campañas añaden materia prima valiosa que aún no ha sido encendida.

---

## 2. Consolidación causal

### 2.1 Una causa detrás de trece problemas

```
CAUSA MADRE: ninguna de las dos integraciones se compiló ni se ejecutó jamás
   │  (VIVA: «no código funcional ni pruebas ejecutadas» · AGNTES: 46 NOT_RUN)
   ├── 9 errores de tipo en 3 fixtures desactualizados  ── 11 incidencias aparentes
   ├── 5 fallos de PersonaActivation
   └── 4 fallos de C10 reconciliation (guarda ausente) ── 1 hueco real
```

| Grupo | Incidencias aparentes | Causas reales | Trabajo de ingeniería |
|---|---:|---:|---|
| Errores de compilación | 9 | 3 (una por archivo) | 9 líneas de fixture |
| Fallos VIVA | 10 | 3 | 1 línea SQL + 1 guarda + 5 fixtures |
| AGNTES NOT_RUN | 46 | 1 (nadie ejecutó) | ejecutar, no escribir |
| **Total** | **65** | **7** | **2 defectos + 12 líneas + ejecución** |

**Sesenta y cinco incidencias aparentes, dos defectos reales.** Diseñar 65 correcciones habría sido, literalmente, el error que había que evitar.

### 2.2 Relaciones entre subsistemas

- El defecto SQL de S07 **sólo aparece** porque VIVA añadió scoping por owner a `db.ts`; main no lo sufre. La causa no es «PostgreSQL»: es una interpolación mal formada.
- La guarda C10 ausente bloquea la certificación de FRACTAL: sin crosswalk estricto, el catálogo de 245 personas **no puede publicarse con garantías**, y por tanto la conexión FRACTAL→AGNTES queda coja por el lado de la evidencia.
- El compilador duplicado impide que el corpus FRACTAL entre en el RAG profesional, que es justo lo que AGNTES necesita para su primera empresa real.

Económicamente: **una línea de SQL, una guarda y un compilador** separan al software de poder encender el corpus profesional.

---

## 3. Coreografía de intervención (T01–T06)

### T01 · Recuperación patrimonial — **COMPLETADA**

Conservado: 27 anclas TRANS + 64 pruebas verdes + cognición V2 + corpus FRACTAL. Perdido: nada. Evolucionado: VIVA endureció consentimiento, corpus y activación. **Decisión: no fusionar Trans01–05; usarlas como criterio.**

### T02 · Consolidación causal — **COMPLETADA**

7 causas raíz para 65 incidencias (§2). Prioridad P0: PS-01. P1: PS-02, PS-07. Todo lo demás es P2 o ejecución.

### T03 · Ingeniería de convergencia — **DISEÑADA**

Orden por dependencia (C07 §3): base al día → compilar → P0 → P1 funcional → núcleo de ejecución → capacidades latentes → compilador único.

### T04 · Simulación y refinamiento — **REVISIÓN ADVERSARIA DE LOS PATCHSETS**

| Patchset | Qué puede romper | Mitigación exigida |
|---|---|---|
| PS-01 | cambia la semántica del prefijo: `left(owner, length($n))` compara longitud, no igualdad de prefijo arbitrario | probar con prefijo de longitud ≠ 2 y con owner exacto; PG real, no solo PGlite |
| PS-02 | una guarda demasiado estricta tumba el **positive slice** | definir denominador antes de codificar; el positivo debe seguir verde |
| PS-03/04/05 | ninguna (solo tests); riesgo de enmascarar contratos malos | prohibido relajar el schema para que pase; se ajusta el fixture |
| PS-06 | doble inyección del store, o memoria sin aislamiento por actor | un único productor; revalidar `assertAuthorized` antes y después de leer |
| PS-07 | invalida **digests y aprobaciones** emitidas con el otro compilador | re-staging y reaprobación gobernada, nunca sobrescritura silenciosa |
| PS-08 | el rebase puede reintroducir los conflictos de S04–S06 | sellar los 3 archivos **antes** de rebasar, o revisar hunk a hunk después |

### T05 · Supervisión de integración — **NO EJECUTADA**

No hay candidato. Ronda I no integra. Cualquier resultado aquí sería inventado.

### T06 · Evaluación holística — **COMPLETADA** (§1.6, §4)

---

## 4. Los límites reales, sin adornos

1. **No hay evidencia de operación real.** El gate de cognición es `NO_GO` con 5 bloqueos: 3 externos (proveedores, media, consentimiento), 1 de configuración (PDP padre, broker, delegaciones) y 1 de plataforma (RLS de rol compartido, costes/SLO, retirada legacy). Cuatro de cinco **no se arreglan escribiendo código**: se arreglan contratando, configurando o decidiendo.
2. **Sin PostgreSQL no hay certificación de persistencia.** RLS, concurrencia y replay durable quedan NOT_RUN. PGlite no sustituye esa evidencia y el diseño lo prohíbe explícitamente.
3. **El dogfooding aún no puede empezar sin descubrir estructura**: falta montar la memoria, unificar el compilador y elegir base. Eso es exactamente lo que esta campaña debía evitar.
4. **CODE no está en el candidato y sigue moviéndose** (commit a las 14:52Z durante esta auditoría). Certificarlo hoy sería fotografiar una puerta giratoria.

---

## 5. Qué se puede usar inmediatamente

Con main `8257d669` tal como está —sin tocar nada, sin integrar nada— ya es utilizable:

| Capacidad | Evidencia | Uso en tus empresas |
|---|---|---|
| Runtime cognitivo con 5 memorias, atención y verdad | 62/71 cognition + 64/64 TRANS | conversación gobernada con procedencia |
| Autoridad kernel/PDP, fences, receipts, unknown | gate 10/10, `trans01-governed-runner` | ejecución con deny-by-default |
| Observer: dossier y evidencia por turno | VIVA 202/212 | auditoría de lo que dijo y hizo |
| Integraciones WhatsApp/Meta con CAS | `trans03-meta-failures` verde | mensajería idempotente |
| Observabilidad y alertas | `trans04-*` verdes | operación mínima viable |
| Vertical slice gobernado | `verify:slice` disponible | primera empresa sintética |

Lo que **no** se puede usar todavía: activar el catálogo de 245 personas (sin compilador único), los profesionales de AGNTES (sin ejecutar), la memoria longitudinal (sin montar) y cualquier cosa de CODE.

---

## 6. Decisión que se solicita

Tres preguntas, y con ellas se desbloquea todo lo demás:

1. **¿Un único owner para `packages/domain/src/actors/*`**, con AGNTES como compilador base y FRACTAL como corpus? (desbloquea PS-07 y el RAG profesional)
2. **¿`generic-finanzas` se retira o se queda?** AGNTES lo retira, FRACTAL lo reintroduce. Decisión de contenido, no de código.
3. **¿Se aporta un PostgreSQL desechable** (17.x) para poder certificar RLS, concurrencia y replay? Sin él, G5/G6 quedan fuera de la certificación y el dictamen será `GO_CORE` con persistencia no verificada.

Con esas tres respuestas, la ronda II (C08–C11) tiene candidato, orden y entorno.

---

## 7. Revisión 2 — después de ejecutar lo que faltaba

Este circuito se escribió sobre C00–C07, antes de ejecutar las suites de AGNTES y FRACTAL ni de tener PostgreSQL. La revisión 2 corrige el marco con medición nueva (`reports/R05-REV2.md`, `reports/EVIDENCE-R05-REV2.md`).

### 7.1 La corrección de fondo, otra vez

La ronda I dijo «el activo no es código por escribir: es código por encender». La revisión 2 añade: **tampoco basta con ejecutar; hay que ejecutar cada rama por separado, porque las ramas no fallan igual.**

| Lo que se decía en ronda I | Lo que se midió en ronda II |
|---|---|
| «AGNTES hereda el ruido de VIVA, 0 errores propios» | 16 errores: 8 de tests VIVA, 3 de `src`, **3 propios** |
| «VIVA tiene 9 errores, solo tests» | **21 errores**: 6 en `src`, 15 en tests |
| «FRACTAL reproduce el ruido de VIVA» | **2 errores, ambos propios, ninguno de VIVA** |
| «Sin PG, persistencia fuera de alcance» | PG 17.12 desechable: **RLS, concurrencia, replay e idempotencia certificados** |
| «245 personas en FRACTAL» | **25 identidades**, 24 familias, 422 archivos de corpus |
| «Dos compiladores incompatibles» | **Dos linajes**: AGNTES=VIVA byte a byte; FRACTAL es la variante anterior |

### 7.2 Las seis perspectivas, revisadas

**Patrimonio.** Sin cambios en lo esencial, con una precisión: `generic-finanzas` existe en **ambos** árboles. AGNTES no lo borra: lo excluye de su catálogo fundacional. Preservación y activación son decisiones distintas y así deben quedar en el candidato.

**Coherencia.** La divergencia real no es de diseño sino de **linaje**: cinco archivos de `packages/domain/src/actors/*` idénticos en AGNTES y VIVA, anteriores en FRACTAL, ausentes en `main`. Una sola decisión (D1) cierra la incoherencia más caras del territorio.

**Conectividad.** Se amplía de 1 a **8 capacidades latentes**: memoria longitudinal, JEV, slow lane (DeepSeek), catálogo FRACTAL, G01–G49, `verify:slice`, evidencia `prompt.rendered`, `audit:idempotency`. Dos de ellas no fallan por código sino por **nombre de configuración**: el código lee `JEV_OPENROUTER_API_KEY` y `OPEN_ROUTER_API_KEY`; Doppler tiene `JEV_API_KEY` y `OPENROUTER_API_KEY`. Hay capacidad pagada esperando un alias.

**Robustez.** De 2 defectos a **6**, y una causa nueva que merece nombre propio: **escape doble en literal JS** (K5). Tercera aparición del mismo patrón —`$` en SQL, `ESCAPE '\'`, regex de video—. Ya no es un descuido: es un hábito de escritura que produce fallos silenciosos y cerrados.

**Economía.** El ahorro sigue siendo pequeño en líneas (−47 del compilador retirado) y enorme en fuentes de verdad: −1 compilador, −1 conjunto de digests, −2 nombres de configuración divergentes, −10 fixtures desalineados. Y una asimetría nueva: **la documentación pesa más que el producto, y el relato de cada rama pesa más que su ejecución**.

**Madurez.** La tabla de seis niveles cambia en dos filas: RLS sube a CERTIFIED; el compilador deja de ser «×2» y pasa a «1 linaje + 1 variante a retirar».

| Área | IMPLEMENTED | TESTED | MOUNTED | CONNECTED | PROPAGATED | CERTIFIED |
|---|---|---|---|---|---|---|
| Núcleo TRANS / Cognition V2 | ✅ | ✅ 64/64 · 62/71 · PG 33/34 | ✅ | ✅ | ✅ | ⚠️ gate NO_GO por causas externas |
| Autoridad, claim, fence, SOP | ✅ | ⚠️ parcial | ✅ | ⚠️ | ❌ | ❌ |
| Observer / evidencia | ✅ | ✅ 202/212 | ⚠️ | ⚠️ | ❌ | ❌ |
| Persistencia / RLS | ✅ | ✅ PG 17.12 | ✅ | ✅ | ⚠️ | ✅ (local, desechable) |
| Memoria longitudinal | ✅ | ✅ 13/13 | ❌ | ❌ | ❌ | ❌ |
| FRACTAL catálogo | ✅ | ✅ 12 drafts | ❌ | ❌ | ❌ | ❌ |
| Profesionales AGNTES | ✅ | ⚠️ 25/28 | ❌ | ❌ | ❌ | ❌ |
| Compilador de actores | ✅ 1 linaje + 1 variante | ⚠️ 18/18 en FRACTAL | ❌ | ❌ | ❌ | ❌ |

### 7.3 Consolidación causal, revisada

```
CAUSA MADRE (K1): la integración nunca se ejecutó
  ├─ K2 fixtures desactualizados tras endurecer contratos ......... 21
  ├─ K3 SQL sin `$` ................................................. 1  (P0)
  ├─ K4 guarda C10 ausente ......................................... 4  (P1)
  ├─ K5 escape doble en literal JS ................................. 3  (P1)
  ├─ K6 tipo duplicado entre módulos ............................... 3  (P2)
  ├─ K7 API de Headers desalineada ................................. 3  (P2)
  ├─ K8 Pick<Store> recortado ...................................... 2  (P2)
  ├─ K9 deriva de servicio en VIVA ................................. 7  (P1)
  ├─ K10 nombres de configuración divergentes ...................... 2  (P1)
  └─ K11 nadie monta lo construido ................................. 2  (P1)
```

99 incidencias aparentes, 11 causas, 6 defectos reales. La proporción empeora respecto a la ronda I (65/7/2) porque **al ejecutar más, aparece más realidad**: dos capacidades pagadas sin alias, un compilador que rechaza resultados correctos y un fixture que confunde a dos tests con un solo error.

### 7.4 Lo que cambia en el uso inmediato

| Capacidad | Antes de la revisión 2 | Ahora |
|---|---|---|
| Persistencia multi-tenant | «no certificable sin PG» | **certificada** sobre PG 17 desechable (RLS con rol restringido incluida) |
| Catálogo FRACTAL | «inerte» | **compilable**: 12 drafts verdes sobre el compilador endurecido; sigue sin autoridad |
| JEV / DeepSeek | «bloqueo externo» | **bloqueo de configuración**: credencial pagada, nombre incompatible, sin productor de política |
| Anam / ElevenLabs / GPT Image | «pendiente de certificar» | **no hay código**: primero adaptador, después certificación |
| FRACTAL como corpus | «245 personas» | **25 identidades, 24 familias, 12 activables** |

### 7.5 Decisión que se solicita (actualizada)

Las tres preguntas de §6 siguen abiertas, con la recomendación ya medida:

1. **D1** — owner único de `packages/domain/src/actors/*` = linaje endurecido (`ea7b395d`), con el corpus de FRACTAL intacto y su compilador retirado. **Recomendado.**
2. **D2** — `generic-finanzas` se **preserva**; su activación se decide aparte. **Recomendado.**
3. **D3** — PG 17 desechable ya está resuelto localmente; queda decidir si se añade una rama Neon aislada como segundo entorno de certificación.

C08 sigue **sin autorizar**.
