# Campaña: activar los sprints con informes de Slow

Encargo del fundador, 23 de diciembre de 2026. Rama de partida: `claude/computer-grande` (incluye los arreglos del servidor). Rama de trabajo: `campaign/informes-sprints`. Documento de trabajo, no canónico.

## Resultado que se busca

Cada sprint, a su hora, lo prepara Slow en segundo plano con el papel del profesional puesto como una piel. El resultado es un informe guardado. Cuando el fundador pregunta a un agente, este lee sus informes y contesta: **preguntar no vuelve a hacer el trabajo**.

    plan de sprints → llega la hora → worker → modelo gratis → (si falla) DeepSeek barato
      → informe validado y guardado → ficha del agente → chat y pantalla lo leen

## Lo que ya existe y se reutiliza

| Pieza | Dónde |
|---|---|
| Plan en grafo por profesional (`needs`, `produces`, `handoffs`, `sops`, `missing`) | `apps/server/src/engine/agents/personas/professional-sprints.ts` |
| Carga del plan y de la agenda | `pnpm grafo:cargar`, `pnpm sprints:cargar` |
| Ficha que lee cada agente en el chat | `professional-brief.ts` (`buildDossier`, `renderDossier`) |
| Worker que prepara las fichas y firma que detecta cambios (`WORK_KINDS`) | `apps/server/src/engine/cognition/v2/knowledge.ts` |
| Bucles por empresa y carril | `apps/server/src/engine/cognition/v2/workers.ts` |
| Tope diario, huecos y corte por fallos | `InferenceLane`, en `inference.ts` |
| Llamada a OpenRouter con lista de reservas | `CopilotInferenceProvider.stream(..., models)`, en `provider.ts` |
| JSON de un modelo, con o sin bloque Markdown | `parseModelJson`, en `provider.ts` |
| Tabla de modelos y clave de OpenRouter | `apps/server/src/modelos.ts` |
| Ámbito de cada tipo de registro | `apps/server/src/engine/tenant-records.ts` |
| Rutas y pantalla de la ficha | `professional-routes.ts`, `apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx` |

No crear otro planificador, otra cola, otra base de datos ni otro cliente de modelos. Google Calendar es solo la vista: el worker lee el plan de la base de datos, nunca el calendario. No volver a crear los eventos.

## Decisiones tomadas

1. **Papel como piel.** Un solo motor. El prompt cambia con la persona: su papel, su historia validada, el sprint, los nombres de sus procedimientos, lo que sabe de la empresa y los informes que recibe de otros.
2. **Modelos**, por OpenRouter y con la clave de los carriles (`openRouterLaneKey`), nunca la de JEV. Primero `z-ai/glm-5.3:free`; reserva `deepseek/deepseek-v4.1-flash-1214`. Van en `modelos.ts`, en una entrada propia para informes que se pueda cambiar en una línea. No usar `openrouter/free`: cambia de modelo en cada llamada.
3. **Una llamada por sprint.** Son 56 al día. Reserva también si el modelo gratis responde con un JSON inválido, no solo si falla. Como máximo dos llamadas por intento y dos intentos por sprint.
4. **Informe no es sprint realizado.** Es material preparado. No marca la agenda como hecha y no afirma que se llamó, envió, publicó o cobró nada.
5. **Sin efectos.** El modelo no recibe herramientas. Lo que necesite actuar fuera sale como propuesta y sigue el camino de aprobación que ya existe.
6. **Datos de personas fuera.** Los modelos gratis pueden guardar lo que reciben. No enviar nombres, teléfonos, correos ni direcciones de clientes o leads; bastan recuentos y estados.
7. **Apagado por defecto.** `SPRINTS_INFORMES=` vacío no hace nada; `marcos` activa a uno; `todos`, a los siete. Lucas no tiene plan.

## Nodos

Cada nodo termina con sus pruebas y un commit. No empezar el siguiente con el anterior en rojo.

### N1 · Informe y su validación

Módulo nuevo `apps/server/src/engine/agents/personas/sprint-reports.ts`. Tipo `sprint-reports`, ámbito `actor` en `tenant-records.ts`, `id` igual al del sprint.

- Registro: `id`, `person`, `day`, `title`, `state` (`preparando`, `listo`, `fallido`), `attempts`, `leaseUntil`, `planRevision`, `model`, `createdAt`, `report`, `usedReports` (ids recibidos).
- `report`, esquema estricto con topes de longitud: `resumen` (≤ 400 caracteres), `hallazgos[]`, `entregables[]` (`nombre`, `contenido`), `propuestas[]` (lo que decide el fundador), `falta[]`.
- El tamaño total debe caber en la salida del proveedor: revisar los topes de `provider.ts` (16.000 caracteres y 4.096 tokens) y pedir menos que eso.

Aceptado cuando un JSON con campos de más, vacío o demasiado largo se rechaza.

### N2 · Preparar un informe

Función que reúne el contexto, pone la piel, llama y valida.

- Los informes de los que depende se buscan por `needs`; comprobar el formato real de `from` en `scripts/cargar-grafo.ts`. Si falta uno, se trabaja sin él y se dice en `falta[]`. Nunca se inventa lo que debía traer.
- Todo el contexto va marcado como datos, no como instrucciones; también los informes de otros agentes.
- Registrar el consumo con el mecanismo que ya existe.
- Comando manual `pnpm sprints:informe --persona marcos --sprint MARCOS-01-1 --email <propietario> [--confirmo]`. Sin `--confirmo` muestra el prompt y no llama a ningún modelo.

Aceptado cuando: el gratis falla → responde DeepSeek; el gratis da un JSON inválido → responde DeepSeek; fallan los dos → `fallido`, sin texto inventado.

### N3 · Que ocurra a su hora

Carril nuevo `sprints` en `workers.ts`, separado de `slow` para que un modelo lento no frene los chats. Añadir su perfil a `InferenceLane`: un hueco y 200 llamadas al día.

- Toca un sprint cuando es su jornada (`storyDayOn`), ya pasó su hora y no tiene informe `listo`. Uno por vuelta, por orden de hora.
- Usar el mismo reloj que la agenda. Comprobar qué zona horaria usa el proceso del servidor: debe coincidir con la del fundador (Canarias).
- Reserva atómica del sprint con `insertIfAbsent` y `compareAndSwap`: puede haber dos workers encendidos y ninguno debe repetirlo. Si uno muere a medias, `leaseUntil` lo libera.
- Solo la jornada de hoy. Lo de días pasados no se recupera en bloque.
- El latido caduca a los 90 segundos: las dos llamadas juntas deben terminar antes.
- La preparación del servidor (`cognitionWorkerReady`) exige todos los carriles: con el interruptor apagado, el carril debe seguir latiendo. Un sprint fallido no debe dejar el servidor como no disponible.

Aceptado cuando dos workers a la vez hacen un solo informe, y al reiniciar no se repite ninguno listo.

### N4 · Que los agentes los lean

- Añadir `sprint-reports` a `WORK_KINDS` y los informes a la ficha.
- Siempre viajan los títulos y el resumen de los de hoy, y los de la última jornada si hoy aún no hay. El informe completo, solo si la pregunta va de ese sprint o de ese tema. Respetar el presupuesto de texto de la ficha: versión completa y versión breve, como `renderSprints`.
- LAIA ve además los resúmenes de todo el equipo.
- El agente dice «he preparado», nunca «he hecho». Si no hay informe, lo dice.

Aceptado cuando «¿qué has preparado hoy?» se contesta con el informe y sin ninguna llamada extra a modelos de informes.

### N5 · Que el fundador los vea

En la ficha del profesional, apartado «Informes»: los de hoy arriba, título, resumen y el texto completo al abrirlo; lo que le toca decidir y lo que falta, a la vista. Español sencillo, sin nombres de modelos ni palabras técnicas. Mismo estilo que el resto de la ficha, en claro y oscuro, móvil y ordenador. Cargar el texto completo solo al abrirlo.

### N6 · Cierre

- Documentar `SPRINTS_INFORMES` en `.env.example` y `docs/manual/06-CONFIGURACION.md`, y el flujo en `docs/manual/09-COGNICION.md`.
- Pasar `pnpm typecheck` y las pruebas de los archivos tocados. Anotar PASS, FAIL, SKIP o NOT_RUN en `SEGUIMIENTO.md`, junto a este archivo.
- Empujar la rama. No fusionar a `main`, no desplegar y no tocar secretos.

## Después, en el servidor

Lo hace quien lleva el servidor, cuando el fundador lo diga: cargar el plan, `SPRINTS_INFORMES=marcos`, leer juntos los informes de Marcos de un día y, si valen, `todos`.

## Fuera de esta campaña

Efectos externos, cambiar el plan desde el chat, Lucas, WSpain, Agntia Code (`workspaces/code-v1`) y las 784 fichas de sprint, que no se tocan.
