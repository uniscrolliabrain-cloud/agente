# Diseño · Botones que lanzan auditorías de la observabilidad

Fecha: 2026-12-24. Rama: `campaign/sops-empresa`, HEAD `abc91a3c4`.

## 1. Objetivo

Que la observabilidad no se quede vieja cuando el código cambia. Desde la UX de observabilidad, un botón lanza un workflow de GitHub que audita la propia observabilidad, escribe un informe con lo que falta o ya no funciona y deja propuestas para abrir una campaña que lo corrija.

La auditoría es sobre el código y la infraestructura de observabilidad. No toma datos de negocio de ninguna empresa y no ejecuta cambios sobre `main` ni despliega nada.

## 2. Separar tres acciones

Hoy los botones «Actualizar» solo vuelven a leer datos. Eso se mantiene igual.

| Acción | Qué hace | Efecto | Quién puede |
| --- | --- | --- | --- |
| Actualizar datos | Lee `/api/observation/overview` y los espacios. | Ninguno. Solo lectura. | Administrador de la empresa. |
| Lanzar auditoría | Pide a GitHub que ejecute un workflow permitido. | Ejecuta minutos de Actions, escribe un informe en la rama `observatorio`. | Administrador de la empresa que además sea el operador autorizado. |
| Crear campaña | Toma huecos aceptados y abre una rama o borrador de campaña. | Crea una rama y propone cambios. Requiere aprobación humana. | Rol autorizado de campañas, con confirmación explícita. |

El botón de auditoría vive en un bloque aparte del informe, con su propio título y su estado. Nunca se mezcla con «Actualizar». El botón de campaña no existe en la primera fase: primero se revisa el informe y se aceptan huecos.

## 3. Base que ya existe

- `GET /api/observation/overview` (`apps/server/src/engine/observation/overview.ts`) compone censo, alertas, fuentes, conexiones y los 30 espacios. Solo lectura, sin autoridad.
- `ObservabilityApp.tsx` y `OverviewPanel.tsx` ya muestran ese informe y su botón «Actualizar».
- `.github/workflows/observatorio.yml` se puede lanzar a mano (`workflow_dispatch`). Ejecuta gates, tests y los informes diarios, y publica en la rama `observatorio`. No toca `main`.
- `.github/workflows/observe-code.yml` se puede lanzar a mano y genera el informe de desarrollo del código y de campañas. No escribe en el repositorio.
- `.github/workflows/certificar.yml` certifica una rama de entrega y también publica en `observatorio`.
- `infra/observability/README.md` ya anota «lanzar auditorías desde la app: `workflow_dispatch` con token; botón en construcción».
- Los informes de auditoría transversal están en `docs/observabilidad/auditorias/`.

## 4. Workflows permitidos

La app no puede lanzar un workflow cualquiera. Solo lanza una lista cerrada de workflows del repositorio `uniscrolliabrain-cloud/agente`.

| Id en la app | Workflow | Para qué | Entradas |
| --- | --- | --- | --- |
| `observatorio` | `observatorio.yml` | Informe diario completo y gates. Sirve de piloto del botón. | Ninguna. |
| `auditar-observabilidad` | `auditar-observabilidad.yml` (nuevo) | Audita si la observabilidad sigue al día con el código. | Ninguna, o `days` fijo. |

`certificar` no se expone desde el informe general en la primera fase. Su entrada es una rama y merece su propio botón en el espacio de una rama concreta. `deploy.yml` y cualquier workflow de despliegue quedan excluidos para siempre.

La referencia (`ref`) desde la que se lanza un workflow es fija y la configura el servidor. Para lanzar un workflow con `workflow_dispatch`, el fichero tiene que existir en la rama de referencia. Por eso `auditar-observabilidad.yml` debe estar en `main` antes de que el botón pueda usarlo. Hasta entonces, el botón solo ofrece `observatorio`, que ya existe.

## 5. Workflow nuevo: `auditar-observabilidad.yml`

### 5.1 Disparo y permisos

- `workflow_dispatch` sin entradas libres (como mucho un número de días acotado).
- Programación opcional, por ejemplo semanal, para detectar deriva sin que nadie pulse el botón. Se activa después de validar el primer informe.
- `permissions`: `contents: write` solo para publicar en la rama `observatorio`; `pull-requests: read`; `actions: read`.
- No usa secretos de empresa, ni Doppler, ni Fly ni claves de proveedores. Los únicos secretos posibles son los del paso opcional de IA (§5.4).

### 5.2 Comprobaciones deterministas

Primero se ejecuta un script nuevo, por ejemplo `scripts/observe/auditar-observabilidad.ts`. Reutiliza pruebas y scripts existentes; no crea reglas de alerta paralelas.

| Bloque | Qué comprueba | Evidencia |
| --- | --- | --- |
| Catálogo | Los 30 espacios de `overview.ts` coinciden con `workspace-registry.ts` y con los componentes de la web. Cada espacio tiene fuente o dice «sin fuente». | Prueba existente `tests/observacion/overview.test.ts` y búsqueda de componentes. |
| Endpoints | Cada ruta de `/api/observation/*` citada en el catálogo, el informe o la web existe en `routes.ts` y tiene prueba o llamada real. | Lista de rutas y referencias. |
| Fuentes | Para cada espacio «listo» o «parcial», la función que lo alimenta sigue existiendo y su contrato no cambió sin aviso. | `grep` sobre código versionado, sin `docs/legacy`. |
| Pruebas | Pasan las pruebas de `tests/observacion/` y los gates rápidos que afectan a observabilidad. | Salida de cada gate. |
| Documentación y enlaces | Las rutas y variables citadas en `infra/observability/README.md` y `docs/observabilidad/` existen en el código o en la configuración. Los workflows citados existen y se pueden lanzar. | Comprobación de ficheros y `workflow_dispatch`. |
| Informes | Hay informes recientes en la rama `observatorio` y sus enlaces internos resuelven. | Árbol de la rama. |
| Auditoría propia | Se repasan los estados de `docs/observabilidad/auditorias/`: andamiaje que sigue sin uso, claves sin consumidor, duplicados nuevos entre servidor y web. | Lista de huecos con fichero y huella. |
| Deriva nueva | Hay módulos nuevos de observación que no están en el catálogo, o espacios del catálogo cuyo estado declarado ya no coincide con el código. | Diff frente al informe anterior y contra el registro. |

El resultado es un fichero `huecos.json` con una entrada por hueco:

```json
{
  "id": "workspace:rag:sin-fuente",
  "tipo": "sin-fuente",
  "severidad": "info",
  "titulo": "RAG no tiene fuente de datos",
  "evidencia": "apps/server/src/engine/observation/routes.ts",
  "propuesta": "Definir endpoint de consultas recuperadas y descartes",
  "aceptado": null
}
```

Y un `README.md` corto: fecha, SHA, estado de cada bloque, lista de huecos ordenada por severidad y enlace a los informes diarios.

### 5.3 Dónde publica

- Rama `observatorio`, carpeta `auditorias-observabilidad/AAAA-MM-DD/` con `README.md`, `huecos.json` y, si existe, `propuestas.md`.
- Artefacto de Actions con los mismos ficheros.
- No escribe en `main`, no abre PR y no modifica workflows ni código.
- Si un bloque falla, el informe lo dice. Un fallo de red o de permisos se marca como «no comprobado», nunca como «correcto».

### 5.4 Paso opcional con IA

Va después del paso determinista y en un job separado. Solo se activa si el repositorio tiene la variable `OBS_AI_AUDIT=1` y existe una clave de modelo en secretos. Si no está, el workflow termina igual y el informe dice «propuesta con modelo no configurada».

El modelo recibe solo el `README.md` determinista, `huecos.json` y la lista de rutas del catálogo. Nunca recibe datos de empresa, secretos, informes diarios ni texto de conversaciones. Su salida es `propuestas.md` y un JSON de propuestas, siempre con la etiqueta «propuesta sin autoridad». No puede cambiar el veredicto de los huecos deterministas, no ejecuta comandos fuera de los scripts del workflow y no hace commits.

Tope de coste y de tiempo: un modelo, un intento, sin reintentos y un límite de tokens. Si se pasa, se corta y se marca el paso como «no disponible».

## 6. Botón y servidor

### 6.1 Rutas nuevas

Dentro de `apps/server/src/engine/observation/routes.ts`, con el mismo middleware que `/overview`: sesión humana, empresa de la sesión y rol administrador.

| Ruta | Qué hace |
| --- | --- |
| `GET /api/observation/audits` | Lista los últimos lanzamientos guardados y si se puede lanzar. Devuelve `canLaunch`, `reason` y los lanzamientos con estado y enlace a Actions. |
| `POST /api/observation/audits` | Lanza un workflow permitido. Cuerpo `{ "workflow": "observatorio" }`. Devuelve 202 con `id`, `state`, `runUrl` si GitHub lo devuelve. |

Además del rol administrador de la empresa, lanzar exige ser el operador autorizado, con la misma comprobación de `AGENTE_TELEMETRY_OPERATOR_TENANT` y `AGENTE_TELEMETRY_OPERATOR_ACTOR` que ya usa la salud de exportadores. La auditoría es global del repositorio, no de una empresa. Si no se cumple, `canLaunch` es `false` con motivo `operator_required` y la ruta devuelve 403.

El cuerpo no elige rama, repositorio, fichero ni entradas. El servidor traduce el id permitido a una constante.

### 6.2 Llamada a GitHub

El servidor hace una petición `POST /repos/{repo}/actions/workflows/{fichero}/dispatches` con un token de un secreto del servidor, nunca del navegador.

Variables nuevas en el servidor (nombres, sin valores en el repositorio):

- `OBS_GITHUB_ACTIONS_TOKEN`: token fino limitado al repositorio, con permiso para lanzar y leer ejecuciones (`actions: read` y `actions: write`), sin permisos de contenido ni de despliegue.
- `OBS_GITHUB_REPOSITORY`: `uniscrolliabrain-cloud/agente`, fijo en el servidor. Si no está o no coincide con el formato esperado, no se puede lanzar.
- `OBS_GITHUB_REF`: rama de lanzamiento, fija (`main`).

No se reutiliza `AGNTIA_CHILDREN_TOKEN` ni el token de despliegue. Los valores no se imprimen en logs ni en respuestas.

### 6.3 Registro y protección

Antes de llamar a GitHub se guarda un lanzamiento en `system / observation-audit-launch`:

```json
{
  "id": "uuid",
  "workflow": "observatorio",
  "tenantId": "acme",
  "actorId": "uuid",
  "requestedAt": "2026-12-24T13:00:00.000Z",
  "state": "requested",
  "githubRunId": null,
  "runUrl": null,
  "failureCode": null
}
```

Estados: `requested`, `dispatched`, `failed`, `duplicate`, `not-configured`. Después de la respuesta de GitHub se actualiza a `dispatched` con el enlace a Actions si se conoce, o `failed` con un código corto (`github_rejected`, `timeout`, `token_invalid`), nunca con el cuerpo completo de GitHub.

Reglas:

- Un solo lanzamiento en curso por workflow. Si ya hay uno `requested` o `dispatched` de los últimos 10 minutos, se responde 409 con el lanzamiento existente. El workflow también tiene `concurrency`, así que no se pisan dos ejecuciones.
- Límite de frecuencia: como máximo 1 lanzamiento por workflow cada 5 minutos por actor y 3 cada hora por empresa.
- Cabecera `Idempotency-Key` opcional. La misma clave devuelve el mismo lanzamiento y no vuelve a llamar a GitHub.
- Registro en la cadena de auditoría con actor, empresa, workflow y resultado. No incluye token.
- Retención de los lanzamientos: 90 días.
- Respuestas honestas: 401 sin sesión, 403 sin permiso u operador, 404 workflow no permitido, 409 duplicado, 422 cuerpo inválido, 429 límite, 503 sin configuración, 502 GitHub rechazó la petición.

### 6.4 Contrato de `GET /api/observation/audits`

```json
{
  "kind": "observation-audits",
  "schemaVersion": 1,
  "authority": "none",
  "canLaunch": true,
  "reason": null,
  "rateLimit": { "perWorkflowMinutes": 5, "perHour": 3 },
  "workflows": [
    { "id": "observatorio", "label": "Observatorio diario", "available": true,
      "detail": "Gates, suite e informes del día.", "runUrl": "https://github.com/…" }
  ],
  "launches": [
    { "id": "uuid", "workflow": "observatorio", "state": "dispatched",
      "requestedAt": "2026-12-24T13:00:00.000Z", "runUrl": "https://github.com/…" }
  ]
}
```

Si no hay datos suficientes, `canLaunch` es `false` y `reason` explica por qué (`not-configured`, `operator_required`, `github_token_missing`). No se rellena `canLaunch` con `true` por defecto.

## 7. Interfaz

En `OverviewPanel.tsx`, debajo de las conexiones o antes de los espacios, un panel nuevo «Auditoría de la observabilidad»:

- **Línea de estado:** última auditoría con fecha, estado y enlace al informe en la rama `observatorio` o a la ejecución de Actions. Si no hay, dice «Sin auditorías todavía».
- **Botón principal:** «Lanzar auditoría». Antes de lanzar pide una confirmación corta que avisa de que consume minutos de Actions. Si `canLaunch` es `false`, se muestra desactivado con el motivo visible, sin ocultar el panel.
- **Mientras dura:** el botón pasa a «Solicitada…» y luego muestra «En ejecución» con enlace a Actions. Se consulta el estado cada 10 segundos mientras la pestaña esté abierta y el lanzamiento siga activo. Un botón «Actualizar estado» permite consultar a mano. No hay WebSocket ni sondeo en segundo plano.
- **Resultado:** al terminar, enlace a Actions y al informe. Si falla, mensaje claro con código corto y enlace a la ejecución.
- **Botón secundario:** «Ver informes», que abre la rama `observatorio` o el último informe.
- **Permisos:** el panel se ve con el resto del informe, pero el botón solo se activa para el operador. Para el resto, un texto explica que lanzar auditorías es solo para el operador autorizado.

Nada del informe existente cambia de comportamiento. Los botones «Actualizar» y los enlaces a Grafana, Sentry y Actions siguen igual.

## 8. Crear campañas (fase posterior)

El botón «Crear campaña» no forma parte de este primer diseño de lanzamiento, pero el informe deja el trabajo preparado:

1. El operador acepta uno o varios huecos del `huecos.json` en el informe o en un issue.
2. Se abre una campaña con la maquinaria de campañas que ya existe (`scripts/observe/campaign-report.ts`, ramas `campaign/**`, proveedores de código del servidor). La entrada es la lista de huecos aceptados, no el texto libre del modelo.
3. La campaña trabaja en su rama y abre PR. Nunca lo hace sobre `main`, no despliega y no se salta las revisiones.
4. La propuesta con modelo, si existe, se muestra aparte y no se acepta sola.

Hasta que eso exista, el botón puede ser un enlace a un issue plantilla con los huecos seleccionados.

## 9. Fases y aceptación

| Fase | Qué se hace | Cómo se acepta |
| --- | --- | --- |
| 1. Piloto de lanzamiento | `GET/POST /api/observation/audits`, registro y botón que lanza `observatorio.yml`. Sin workflow nuevo y sin IA. | Con sesión de operador y token configurado, 202 y ejecución visible en Actions. Sin permiso u operador → 403. Sin token → 503. Doble clic → un solo lanzamiento. Ningún token en respuestas, logs ni HTML. |
| 2. Auditoría determinista | Workflow `auditar-observabilidad.yml` y script de comprobaciones; publica `auditorias-observabilidad/AAAA-MM-DD/`. | Un run real publica `README.md`, `huecos.json` y el estado por bloque. Un bloque caído se marca «no comprobado». No toca `main`. |
| 3. Propuesta con modelo | Paso opcional separado con tope de coste y etiqueta «sin autoridad». | Con la variable apagada, el workflow termina igual. Con la variable encendida, el paso no recibe secretos ni datos de empresa y su fallo no invalida el informe determinista. |
| 4. Campaña | Botón y flujo de aceptación de huecos y creación de campaña. | Requiere aprobación humana; la campaña abre rama y PR, nunca `main` ni despliegue. |

## 10. Riesgos y controles

- **Confundir leer con actuar:** bloques y botones separados; «Actualizar» no lanza nada; confirmación antes de lanzar.
- **Gasto de Actions:** límite por actor y por empresa, un solo lanzamiento activo, confirmación con el aviso de coste, `timeout-minutes` en el workflow.
- **Token en el navegador:** el token solo vive en el servidor; el navegador solo recibe estado y URLs de GitHub.
- **Ejecutar un workflow no permitido:** lista cerrada en el servidor; el cliente manda un id, no un fichero ni una rama.
- **Repositorio público:** el repositorio es público. Los informes de auditoría solo llevan rutas, estados, huellas y recuentos técnicos. No llevan datos de empresa, ni secretos, ni texto de conversaciones. El workflow no recibe credenciales de empresas.
- **IA con autoridad:** el modelo solo redacta propuestas. La verdad del informe sale de comprobaciones deterministas; la propuesta va etiquetada y no se aplica sola.
- **Falsos positivos y ruido:** cada hueco lleva evidencia y severidad; los informes de días anteriores se conservan para comparar; un hueco se puede marcar como aceptado o descartado en la revisión.
- **Obsolescencia del propio botón:** la auditoría incluye los workflows y las rutas que usa el botón. Si un workflow o una ruta desaparece, sale como hueco.

## 11. Lo que falta confirmar

No se puede cerrar la configuración sin datos del servidor y de GitHub:

- Si Actions está habilitado y si la rama `main` admite `workflow_dispatch` de los workflows citados.
- Si existe o se puede crear el token fino con permisos solo sobre este repositorio.
- Si hay presupuesto y clave para el paso opcional de IA.
- Si la publicación en `observatorio` sigue autorizada para informes técnicos en repositorio público.
- Si el operador autorizado tiene sesión de administrador en la empresa que usará el botón.
