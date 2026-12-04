# Cartografía transversal y secuencial — revisión de diseño

El cartógrafo delimita territorio; el ejecutor verifica y prueba. No certificar subsistemas aislados ni elegir rama por cantidad de commits. Dogfooding orienta, no se ejecuta. CODE_READ_ONLY y DEFERRED_CODE; no incorporar ni probar código en desarrollo.

## Matriz de 66 intersecciones
Rellenar en reports/C07.md, consumiendo C01–C06. Cada celda: requisito original, SHA/ruta/símbolo, productor, contrato, consumidor, estado (reusa/amplía/duplica/elude/no aplica con razón), evidencia, test positivo/negativo, dependencias, patchset si procede. No confundir marca de cobertura con PASS.

| Dimensión | TRANS | Cognition V2 | VIVA | FRACTAL | AGNTES | CODE (lectura) |
|---|---|---|---|---|---|---|
| Kernel y autoridad | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Identidad y tenancy | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Verdad y procedencia | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Eventos y causalidad | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Grafo y memoria | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Cognición | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Runtime y SOP | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Compiladores | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Integraciones e hijos | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Observabilidad | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |
| Representación y UX | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE | READ_ONLY |

## Recorridos secuenciales para diseñar pruebas
1. Entrada y procedencia → identidad/tenant → validación de dato/TruthResolver → evento/journal → grafo/memoria → atención/contexto → Fast textual y/o Slow → evidencia. Probar dato contradictorio, futuro, inválido y revocado; no asumir que todo flujo requiere LLM.
2. Propuesta Slow → autorización kernel/PDP → aprobación ligada al contenido y versión → claim/fence runtime → executor → receipt/unknown → reconciliación → Fast y Observer. Probar denegación sin efecto, revocación en vuelo, duplicado, reinicio, reintento y resultado incierto.
3. Arquetipo/identidad/instancia/asignación/contexto/representación → compilación de organización → capacidad/SOP registrado → consumidor runtime → evidencia y vista. Probar alias, colisión, tenant ajeno, rol sin permiso, draft sin activación, ausencia de datos y consumidor real. Nunca grant por prompt.
4. Capacidad vertical ya presente → contrato/SDK versionado → política del padre → ejecución gobernada → outcome y proyección. Verificar límites de hijos existentes; CODE no se integra ni ejecuta. No usar mock como prueba de proveedor real.
5. Observabilidad: reconstruir correlación, causalidad, versiones, actor, receipt y estado por las rutas anteriores, con egress minimizado y ausencia no confundida con cero. Observer no autoriza.

Estos son hipótesis de recorrido; el ejecutor extrae callgraph real, identifica entradas alternativas, consumidores y bypass, y registra rutas/símbolos exactos antes de escribir test. No construir pipeline artificial que todas las acciones deban atravesar.

## Orden de convergencia a verificar
Sustrato TRANS/Cognition → autoridad, identidad, contratos y persistencia → ejecución, causalidad y recovery → compiladores/semántica y consumidores → representación/observabilidad → interfaces verticales existentes. Resolver conflictos por dependencias reales; comparar main como base y ramas avanzadas como alternativas. Pruebas focales por unidad y fan-in antes de avanzar. Sin merge/rebase indiscriminado ni cambios en ramas fuente. Los tres errores TS reportados por otro agente son hipótesis de reproducción, no hechos independientes; comparar baseline y candidato con log completo.

## Nueve gates de C11
G1 patrimonio TRANS/Cognition preservado; G2 aportes VIVA/FRACTAL/AGNTES compuestos sin redundancias injustificadas; G3 instalación congelada/typecheck/build reproducibles; G4 contratos y consumidores vivos; G5 autoridad, tenant, aprobación, revocación e idempotencia; G6 persistencia, concurrencia, replay/recovery; G7 propagación de capacidades incluidas; G8 observabilidad, procedencia y representación fiel; G9 integración, regresiones y recorrido secuencial representativo. Cada gate exige SHA, entorno, evidencia, límites y revisor. CODE_DEFERRED y DOGFOODING_NOT_RUN_OUT_OF_SCOPE no son PASS ni bloquean GO_CORE. No emitir GO productivo.