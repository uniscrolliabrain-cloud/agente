# AG01 — Cableado propuesto

Base main: 410be41a. No aplicado.
Punto de entrada: apps/server/src/engine/cognition/v2/runtime.ts, Cognition V2 chat(), después de resolver identity y humanText (líneas 263–272), antes de seleccionar personaId y componer perfil (272–282). AG11 es propietario del cambio de runtime. No introducir segunda llamada al orquestador.

En el futuro engine/transversal/index.ts (CABLEADO.md paso 4), construir directory por turno mediante createInterlocutorDirectory({registry, members, aliases, publicAvatar}). members se obtiene mediante await prepareMemberSnapshot(identity, users, tenants, visible), solo tras admitir principal y validar política de visibilidad humana. No cachear entre turnos; no usar UserService.list() directamente como lista visible. No asumir política de visibilidad por pertenencia sola. Reconciliar activaciones mediante reconcilePersonaActivation antes de construir el directorio, como hace runtime.ts:276. AG03 debe revalidar actor, target, membresía, activación y revisión al autorizar transferencia.

Activación exclusivamente TRANSVERSAL_V3=1 y tenant en TRANSVERSAL_V3_TENANTS. No ejecutar preparación cuando bandera apagada. La preparación tiene consultas DB y coste O(n) usuarios globales; medir coste global y sustituir por lectura tenant-scoped autorizada si necesario. Alias: fuente gobernada de manifest publicado, no inferir por metadata libre; avatar: solo publicación demostrada, si falta evidencia null. Proveedores de alias y avatar todavía no conectados. No afirmar cumplimiento de latencia.

Pruebas: tests/transversal/ag01/directory.test.ts; tests/transversal/contract.test.ts; pnpm typecheck; ownership. Además: integración con servicios reales, revocación entre snapshot y decisión, dos tenants, política de visibilidad, manifest alias, avatar público/privado, presupuesto de preparación y 15 ms léxico. NOT_RUN.
