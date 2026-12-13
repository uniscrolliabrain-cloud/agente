# A01 · Informe de alineación para el supervisor

Fecha: 2026-12-10. Pausa entre MT03 y MT04, solicitada por el founder.

Rama: `plano/a01-registro-capacidades` · PR #51 (borrador).
Base: `a3def598a81fa249099e3dd7b7308de00fd20ca3`.
Referencia revisada de A01: `396fe9cb5a385af5b6e42141e7edd3b365938e10`.

## 1. Qué estoy haciendo y por qué

Soy el ejecutor del aspecto A01 de la fase 1, oleada 1, productor del
contrato C1. Mi cometido es proteger las capacidades **que existen hoy**
antes de que otros aspectos las migren, sustituyan o refactoricen.

No construyo nuevos motores, capacidades productivas, SOPs de negocio,
interfaces, autoridades ni almacenes. Leo primero el código y los tests
actuales. Conservo el arnés del supervisor, createApp y PGlite, con el mismo
usuario autenticado en dos empresas. Uso proveedores sample o simulación
en el borde; nunca llamadas a proveedores reales.

La razón es que una lista de capacidades registradas no demuestra que
se puedan ejecutar, ni que su efecto sea correcto o aislado. C1 debe
permitir detectar pérdidas de capacidad durante la convergencia.

## 2. Estado comprobado y trazabilidad

| Incremento | Evidencia | Resultado de la suite |
| --- | --- | --- |
| MT01, head 3fb94a45 | [CI 48536900391](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48536900391) | 1558 pass, 0 fail |
| MT02, head 84c1a0eb | [CI 48539552869](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48539552869) | 1561 pass, 0 fail |
| MT03, head 396fe9cb | [CI 48541574220](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48541574220) | 1564 pass, 0 fail |

Las tres ejecuciones tienen 25 skip y 5 todo. MT03 totaliza 1594 tests.
Comprobé los logs del job unit 149134768498, no sólo el semáforo.
Los casos 308–310 (SOP API/worker, cron, email) están en verde.
Typecheck raíz, web y worker en verde. CI de main 48535621506 también
terminó en verde; Vercel y los dos jobs UI Lab completados con éxito.

Comparación de la rama A01 antes de esta pausa: 13 commits por delante,
0 por detrás de main; seis archivos modificados o añadidos:
tres documentos y tres archivos de tests. Cero ficheros de producción.

- 15 capacidades C1 verificadas por 13 tests del arnés (2 preexistentes,
  11 añadidos). El alcance de cada test consta en CAPACIDADES.md.
- 20 herramientas chat V1 y 22 registros bootstrap inventariados.
- 35 SOPs existentes definidos en los tres catálogos empresariales
  (12 + 12 + 11). Inventariados, no certificados individualmente.
- Los 100 SOPs candidatos son trabajo ajeno; **no cuentan** en A01.
- El SOP sintético de MT03 comprueba el circuito API/worker sample/legacy
  y la persistencia de un artefacto. Cron y email verifican admisión,
  procedencia y deduplicación, no el resultado final del trabajo encolado.
- No se ejecutó por separado `pnpm test:capacidades` ni
  `pnpm test:arquitectura`; los archivos entran en la suite general.
  Ambos scripts deben ejecutarse explícitamente antes de cerrar A01.

## 3. Qué haré distinto a partir de las guías

He leído la versión de `06-GUIAS-EJECUTOR.md` del supervisor en
`plano/guias-ejecutor`, commit `fa286b88ea3cf5870973b3d3f99ac3e93b37ff4a`.
No necesito que se integre para respetarla en mi rama.

- Un único movimiento de la referencia remota por incremento. Preparar
  los cambios de tests, registro, informe y bitácora antes de publicarlos.
  Con la API Git, crear árbol y commit(s) sin mover la rama hasta el final.
  No hacer pushes sucesivos para cada archivo como en MT01–MT03.
- Comprobar HEAD y CI del incremento anterior antes del siguiente.
  Un gate fallido se investiga; si es una regresión de producción, informar
  al propietario del aspecto, no arreglarla fuera del perímetro A01.
- Sólo promover una fila a Cubiertas si el caso exacto pasó en CI;
  separar test de contrato, recorrido integrado y proveedor real.
- Escribir informes breves, líneas de aproximadamente 120 caracteres,
  una idea por línea. Conservar evidencia y no inflar documentación.
- Caracterización de capacidad existente no exige inventar un rojo previo.
  Para un arreglo productivo futuro sí se exige rojo reproducible → verde.
- Si main cambia, comparar la rama y sus dependencias antes de integrar.
  No tocar ramas ajenas, PR antiguos ni secretos; el founder integra.

## 4. Coordinación con el catálogo de 100 SOPs

He leído el README de diseño de la rama
`campaign/business-automation-contracts` en su HEAD observado
`f38cfaf3089764771a047768cb3c039326f48f88`.
Declara diseño no ejecutable y dependencias de fase 3.

Distingo cuatro conjuntos:

| Conjunto | Responsable / estado |
| --- | --- |
| 35 SOPs de empresa existentes | A01 debe caracterizar cada definición y ejecución |
| 20 tools V1 y 22 registros bootstrap | A01 debe proteger capacidades actuales |
| 100 SOPs candidatos | Otra campaña; diseño y activación de fase 3 |
| Huecos atómicos que revela el catálogo | A01 registra evidencia o ausencia; no implementa |

Los 100 no son 100 capacidades atómicas, ni 100 tests de SOPs existentes.
No los importaré a la lista de capacidades actuales, no añadiré IDs
productivos, no los instalaré y no alteraré los contratos C4/C5/C7/C8.

Primer cruce funcional de huecos para el supervisor, derivado del README,
las familias I/C/M/S/A/F/P/D/H/T/O y ejemplos leídos. Es una priorización
de comprobaciones, **no** una auditoría exhaustiva de las cien filas.

| Familia / necesidad | Evidencia o hueco a comprobar en C1 |
| --- | --- |
| Mensajería y seguimiento | Bandeja verde; envío, revisión, reconciliación y consentimiento por demostrar en C1 |
| Agenda y reservas | Disponibilidad V1 y propuesta de evento inventariadas; no equivale a reserva concurrente confirmada |
| Leads y CRM | Pipeline de leads y transiciones existentes; verificar deduplicación, identidad y CAS |
| Documentos e ingestión | Subida/listado verde; PDF, RAG, extracción y ZIP no certificados por la prueba PNG |
| Finanzas | Legado CSV inventariado; factura, pago y conciliación externa no demostrados |
| Productos y personal | Verificar capacidades reales antes de asumir stock, pedidos, turnos o permisos |
| Tareas y observación | Tablero y SOP API/worker verdes; Observer, reacciones y efectos gobernados pendientes |

En incrementos posteriores contrastaré el catálogo con las capacidades
reales y dejaré huecos con evidencia, propietario y dependencia.
Si no existe un adaptador o no está publicado, se marca no demostrado
o no disponible, nunca como capacidad certificada.

La elección de 3–5 pilotos WhatsApp es del founder. BA-021 FAQ,
BA-011 primera respuesta, BA-032 reserva y BA-012 seguimiento sirven como
criterios de aceptación para A04–A08, no como permiso para implementarlos
en A01. Protegeré los bloques ya existentes que puedan necesitar.

## 5. Handoff crítico a A19 y decisión de identidad de disparadores

A01 detectó `threadRoutes(db,...)`, `/api/main-thread` y
`/api/conversation` usando el store crudo en app.ts. El supervisor amplió
A19 correctamente. El riesgo es la mezcla de historial del mismo usuario
en dos empresas; con clientes reales es prioritario.

A19 debe inventariar rutas, automation-thread, engine/conversation,
consumidores web y otros escritores/lectores antes del cambio a tdb.
Rojo de aislamiento por camino y dos empresas, verde tras arreglo mínimo.
No migrar datos legacy sin decisión expresa. A01 no toca estos archivos
ni afirma que los tests C1 actuales resuelvan ese problema.

Los tests cron/email de MT03 fijan el scope de la empresa para caracterizar
la implementación actual. Eso **no decide** la identidad ni los permisos
de un disparador en producción. Para cron/evento/reacciones, el founder
y los productores A05/A07 deben acordar el modelo de autoridad y binding.
No añadir un tercer proposer a C4 ni fingir un humano o Slow.
No activar una tarea por el mero hecho de recibir un evento.

## 6. Continuación después de la pausa

| Siguiente bloque | Objetivo |
| --- | --- |
| MT04 | Reacciones evento → SOP, registro y runner gobernado existentes |
| Siguientes incrementos | 35 SOPs individuales, 20 tools V1, V2, bootstrap, canales, RAG, Code, Observer y legado |
| Cierre A01 | Cada capacidad con evidencia; huecos reales explícitos; gates dedicados y suite completa |
| Oleada 2 | Sólo tras A01 completo e integrado en main por el founder |

Estos bloques no fijan número de macroturnos ni aseguran que toda capacidad
ya esté operativa. Si el circuito que requiere una prueba no existe todavía,
dejaré el bloqueo y su propietario; no falsificaré una prueba exitosa.

A19, A20, A21 y B01 pueden avanzar en paralelo en sus ramas. A01 sigue
sin ficheros calientes, sin merges, sin despliegues. MT04 no se ha iniciado
durante esta pausa.

## 7. Referencias de coordinación

- [Guías del supervisor](https://github.com/uniscrolliabrain-cloud/agente/blob/fa286b88ea3cf5870973b3d3f99ac3e93b37ff4a/docs/plano/06-GUIAS-EJECUTOR.md)
- [PR #51 A01](https://github.com/uniscrolliabrain-cloud/agente/pull/51)
- [Informe A01](A01.md), [bitácora](BITACORA.md), [C1](../CAPACIDADES.md).
- [Diseño de automatizaciones](https://github.com/uniscrolliabrain-cloud/agente/tree/f38cfaf3089764771a047768cb3c039326f48f88/docs/campaigns/business-automation-contracts)
