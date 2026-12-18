# Fase 4. De 1 a 12 agentes

**Qué consigues:** Al aprobar, cada ficha llega sola al chat de su agente y se ejecuta.

**Puerta de salida:** Campaña real con 1 agente, luego 3 y luego 12, sin choques de archivos.

## F4-01 · Guardar a quién le toca qué

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F3-01
- **Archivos:**
  - `apps/server/src/engine/code-assignment-store.ts` (nuevo)
  - `tests/code-assignment-store.test.ts` (nuevo)
- **Pasos:**
  1. Registro por ficha: agente, hilo, tarea, rama, estado e intentos.
  2. Estados: pendiente, lanzada, terminada, fallida, necesita decisión, cancelada.
- **Prueba:** Transiciones, repetición y separación entre empresas.
- **Hecho cuando:** El estado real sale de la tarea, no de este registro.

## F4-02 · Un chat por agente

- **Quién:** agente
- **Turno:** 4
- **Depende de:** F4-01
- **Archivos:**
  - `apps/server/src/engine/code-agent-threads.ts` (nuevo)
  - `tests/code-agent-threads.test.ts` (nuevo)
- **Pasos:**
  1. Crear de 1 a 12 hilos, con nombres A01 a A12, la primera vez.
  2. Reutilizarlos en los turnos siguientes.
- **Prueba:** Crear 12, repetir y borrar uno a mano.
- **Hecho cuando:** Nunca hay dos hilos para el mismo agente.

## F4-03 · Destino verificado

- **Quién:** agente
- **Turno:** 9
- **Depende de:** F1-10, F4-01, F2-06
- **Archivos:**
  - `apps/server/src/engine/service.ts`
  - `apps/server/src/engine/execution/code-target.ts` (nuevo)
  - `tests/code-run/campaign-target.test.ts` (nuevo)
- **Pasos:**
  1. Sustituir el bloqueo `CODE_CAMPAIGN_TARGET_NOT_VERIFIED` por una comprobación real.
  2. Repo, rama y commit salen de la campaña guardada, no del modelo.
  3. El commit base debe existir en GitHub.
- **Prueba:** Destino correcto, rama cambiada y repo no autorizado.
- **Hecho cuando:** Sin destino verificado no se ejecuta.

## F4-04 · Repartidor automático

- **Quién:** agente
- **Turno:** 14
- **Depende de:** F3-10, F4-02, F4-03
- **Archivos:**
  - `apps/server/src/engine/code-campaign-dispatch.ts` (nuevo)
  - `tests/code-campaign-dispatch.test.ts` (nuevo)
- **Pasos:**
  1. Escribir el prompt de cada ficha en el hilo de su agente, con identificador fijo `ficha:<id>:v<n>`.
  2. Crear la tarea solo si sus dependencias han terminado bien.
  3. Respetar el máximo de agentes a la vez.
- **Prueba:** Caída a mitad de reparto: al volver no duplica nada.
- **Hecho cuando:** Aprobar una vez basta.

## F4-05 · Resultado en el chat del agente

- **Quién:** agente
- **Turno:** 15
- **Depende de:** F2-07, F4-04
- **Archivos:**
  - `apps/server/src/engine/code-campaign-results.ts` (nuevo)
  - `tests/code-campaign-results.test.ts` (nuevo)
- **Pasos:**
  1. Publicar en el hilo: qué cambió, pruebas, rama y dudas.
  2. Hablar con un agente crea un encargo nuevo sobre su misma rama.
- **Prueba:** Éxito, fallo, cancelación y mensaje repetido.
- **Hecho cuando:** Cada chat cuenta su historia completa.

## F4-06 · Informe de vuelta al manager

- **Quién:** agente
- **Turno:** 16
- **Depende de:** F4-05
- **Archivos:**
  - `apps/server/src/engine/code-campaign-report.ts` (nuevo)
  - `tests/code-campaign-report.test.ts` (nuevo)
- **Pasos:**
  1. Al acabar un turno, resumen al hilo del manager: hechas, fallidas, bloqueadas y archivos tocados.
  2. El manager propone el turno siguiente y tú lo apruebas.
- **Prueba:** Turno completo y turno con fallos.
- **Hecho cuando:** Tu «treasure hunt» funciona sin copiar y pegar.

## F4-07 · Turnos automáticos opcionales

- **Quién:** agente
- **Turno:** 17
- **Depende de:** F4-06
- **Archivos:**
  - `apps/server/src/engine/code-campaign-dispatch.ts`
  - `apps/server/src/engine/code-campaign-doc.ts`
  - `tests/code-campaign-auto.test.ts` (nuevo)
- **Pasos:**
  1. Opción por campaña: seguir solo con las fichas ya aprobadas.
  2. Parar si algo falla, si se llega al gasto máximo o si cambia el doc.
- **Prueba:** Cada motivo de parada.
- **Hecho cuando:** Apagado por defecto.

## F4-08 · Panel de agentes

- **Quién:** agente
- **Turno:** 15
- **Depende de:** F3-07, F4-04
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/AgentBoard.tsx` (nuevo)
  - `apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx`
- **Pasos:**
  1. Selector de 1 a 12.
  2. Tarjeta por agente: ficha, estado, tiempo y pruebas. Tocar abre su chat.
- **Prueba:** Navegador con 1, 3 y 12 agentes en móvil.
- **Hecho cuando:** De un vistazo sabes quién te necesita.

## F4-09 · Parar y repetir

- **Quién:** agente
- **Turno:** 16
- **Depende de:** F2-06, F4-08
- **Archivos:**
  - `apps/server/src/engine/code-campaign-control.ts` (nuevo)
  - `apps/web/src/workspaces/code-v1/components/AgentBoard.tsx`
  - `tests/code-campaign-control.test.ts` (nuevo)
- **Pasos:**
  1. Parar uno, parar todos y repetir una ficha.
  2. Repetir usa rama nueva: no borra el intento anterior.
- **Prueba:** Parar todo durante un reparto.
- **Hecho cuando:** Siempre hay un botón de freno.

## F4-10 · Límite de gasto

- **Quién:** agente
- **Turno:** 15
- **Depende de:** F1-06, F4-04
- **Archivos:**
  - `apps/server/src/engine/code-campaign-budget.ts` (nuevo)
  - `tests/code-campaign-budget.test.ts` (nuevo)
- **Pasos:**
  1. Máximo de agentes, minutos y dinero por campaña.
  2. Recuperar la idea de `code-usage-ledger.ts` de `campaign/code-implementation`.
- **Prueba:** Se alcanza cada límite; coste desconocido.
- **Hecho cuando:** Al llegar al límite no se lanzan más.

## F4-11 · Prueba real con 1 agente

- **Quién:** founder
- **Turno:** 17
- **Depende de:** F2-12, F4-06, F4-09, F4-10
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/PRUEBA-REAL.md`
- **Pasos:**
  1. Diseñar con el manager una campaña de dos fichas y completarla.
- **Prueba:** Dos ramas, dos recibos y un informe.
- **Hecho cuando:** Sin copiar ningún prompt a mano.

## F4-12 · Prueba real con 3 y con 12

- **Quién:** founder
- **Turno:** 18
- **Depende de:** F4-11, F5-03
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/PRUEBA-REAL.md`
- **Pasos:**
  1. Tres agentes y, si sale bien, doce.
  2. Anotar choques, fallos, tiempo y coste.
- **Prueba:** Todas las ramas se unen en F5.
- **Hecho cuando:** Se decide el número cómodo con datos.
- **Ojo:** GitHub Free permite 20 trabajos a la vez, compartidos con tu CI.
