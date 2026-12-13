# CONVERGENCIA AG1–AG5 — mandato común

Repositorio: uniscrolliabrain-cloud/agente. Rama única de entrega: plano/convergencia-5-agentes. Coordinador: AG1. Conserva tu identidad AGx y tu propiedad original. El founder ha decidido reunir todo antes de certificar y preparar el merge a main. Durante esta fase esta orden sustituye únicamente la secuencia de integración a main de 05-COORDINACION y 07-REPARTO. Las invariantes y demás reglas siguen vigentes.

## 1. Recupera y formaliza tu entrega
Lee AGENTS.md, COMUN.md, el plano 00, contratos 04, coordinación 05, reparto 07, tu ledger y handoff, y docs/plano/convergencia-5-agentes/01-INVENTARIO-ORIGEN.md. Consulta la bitácora viva en plano/reparto-5-agentes. Haz fetch y parte del HEAD remoto de la rama común. Contrasta el corte de origen con todas tus ramas, commits, tests y documentos, incluidos cambios posteriores. Comprueba por símbolo, blob, consumidor y comportamiento: no basta que el commit sea ancestro. Recupera lo faltante, preserva lo vigente y registra cada sustitución con equivalencia o bloqueo. No vuelvas a desarrollar desde cero ni hagas merge indiscriminado de ramas históricas. No borres ramas ni activos.

## 2. Construcción y cableado
Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica. Un solo registro, PDP, runtime, scheduler, bus y sistema de memoria. Tenant desde identidad autenticada, deny-by-default, fail-closed, claims, idempotencia, revisión exacta y recibos honestos. No herramientas ejecutables para LLM. Trabaja sobre código existente, conecta productores y consumidores con contratos versionados.
- AG1: B01, A04/A05/A06/A07, A13, B05, B11. C4/C5/C6/C7, admisión y revisión durable, runner/SOP, resultados y reconciliación, aprendizaje operativo, objetivos y triggers. Prioridad: desbloquear consumidores.
- AG2: A02/A03/B02/A14/A17. 46 mecanismos, 13 skills, Fast/Slow, atención, memoria/recibos C3, RAG, grafo, conocimiento profesional C10 y representación. Emitir C4 sin autoridad; no duplicar contabilidad de AG1.
- AG3: A01-bis/A08/A09/B06/B08/A22. Registro C1, paquetes C8, loaders, adaptadores verticales, VM, conectores, pruebas de capacidades. Montaje con AG1, publicación con AG4. No activar VM ni eliminar legado.
- AG4: A20 PS3/A11/B03/B04/A12/A16. C9 aprobado v1, compilador, publicación autorizada, identidad fractal, roles, asignaciones, empresas y agenda. Integrar con AG1, AG2, AG3; no scheduler alternativo.
- AG5: B09/B10/A15/B07/A18/A10. Code, Observer, voz, chat, superficies y representación. Consumir contratos autorizados; no escrituras alternativas. Preservar fluidez, latencia, continuidad y V1 hasta equivalencia certificada.

Cada agente trabaja en paralelo en su zona. Solicita enganches mediante bitácora. Prioridad funcional C4/C5/C7, C1/C8, C9/C10, C3 y superficies; no esperar para hacer trabajo independiente. Si un contrato falta, deja frontera fail-closed, prueba lo disponible y registra bloqueo; nunca simules éxito ni concedas permisos.

## 3. Protocolo de trabajo común
Una rama acumulativa. Antes de editar, reserva fichero caliente en bitácora; app.ts solo montaje coordinado, schemas.ts aditivo. Cada patchset pequeño y verificable; registra rojo/verde o NOT_RUN justificado. Fetch antes de publicar, rebase solo de commits propios no publicados, push fast-forward sin force. Ante carrera, relee y reconcilia con el dueño. Se admiten worktrees/candidatos locales aislados; no abrir otra campaña de entrega. No editar ledger ajeno ni bitácora local. Mantén ESTADO-AGx.md en este directorio con SHA, capacidades recuperadas, contratos y pendientes. No tocar secretos, infraestructura, repos hijos ni producción. No ejecutar efectos externos. Consumir evidencias de Codex sin duplicar proveedores. F2–F9 siguen vigentes; F8 C9 v1 aprobada según bitácora. A22 y retirada V1 requieren equivalencia y autorización del founder. Jardinería fuera de alcance.

## 4. Fases comunes
I. Incorporación: confirmar que todo lo preparado está en la rama común; comparar corte con ramas posteriores, inventario anti-huérfanos y resolver solapes. Cada AG firma su entrega con evidencia.
II. Cableado: construir y completar enganches entre los cinco carriles. Pruebas focales de contratos y circuitos. Pendientes explícitos, dueño, severidad, criterio y dependencia. Prioriza código sobre informes.
III. Certificación: AG1 congela SHA común, todos dejan de escribir sobre ese corte y ejecutan gates asignados. Node22, lockfile congelado, typecheck raíz/worker/web, suite completa, test:capacidades, test:arquitectura, 7 auditorías, smoke, PostgreSQL17 RLS real y pgvector cuando proceda, Code PMV aislado, QA web, timing Fast, voz/Observer, aislamiento/revocación, replay y resultados inciertos. Pruebas de tres empresas desde definición/publicación hasta SOP aprobado, ejecución, recibo, memoria y representación. No certificar por CI antigua. Si falla, arreglo focal y nuevo SHA; repetir gates. No eliminar tests ni ampliar allowlists para conseguir verde.
IV. Preparación merge: AG1 reconcilia el último main, repite gates del SHA exacto, prepara informe B11, matriz de equivalencias y pendientes. No marcar certificado lo bloqueado. Cualquier excepción requiere decisión explícita founder. Revisar workflows de Vercel/Fly y otras promociones automáticas. Entregar SHA listo para merge, sin actualizar main ni desplegar hasta autorización final.

## 5. Entrega
En cada turno publica código, tests y evidencia en la rama común. Informe de chat <=150 palabras con enlace. Estado distinguido: IMPORTADO, CONECTADO, PROBADO_FOCAL, CERTIFICADO_CONJUNTO, BLOQUEADO. No detener toda la campaña por una dependencia; documentarla y avanzar. AG1 coordina conflictos, congelación y certificación, no sustituye a los demás dueños.

Empieza ahora por verificar tu entrega contra la rama común y conectar lo que te corresponde. No prepares otro plan de siete macroturnos.

