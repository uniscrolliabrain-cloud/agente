# CODE PMV — operaciones del founder
Independent experimental developer tool; not a new enterprise runtime.
The existing production API, worker, Computer Dockerfile and old stopped
machine/volume remain unchanged.

## Stage 1: install the CLI engines
Image: Dockerfile.coder (build context: apps/computer).
Pi 1.7.0, OpenCode 2.4.3, Node 22.22.0, pnpm 11.19.0.
Exact direct versions; transitive npm resolution and base image digest are
not yet frozen. Build-time version checks must pass. No secrets in image.
New persistent volume mounted at /workspace; home and repos survive restarts.
No public ports, no Docker socket, no production database credentials.
A single trusted founder uses both engines, one writer at a time.
The Fly Machine has normal outbound network access. This is not a
multi-tenant security boundary or the network-disabled Computer container.
Do not place production tokens, private keys or unrestricted GitHub credentials
inside this machine. Use a separate limited OpenRouter key with a spending cap.
GitHub: start read-only; configure a separate limited branch-write flow later.

## Deployment from a local checkout
Create a fresh volume ONLY after approving the additional Fly cost.
Keep the old stopped machine and its attached volume intact.
Use fly machine run (not fly deploy on the old app), without --port.
Run from apps/computer:

    fly volumes create code_pmv_workspace -a agente-eb4t4a -r ams -s 10
    fly machine run --dockerfile Dockerfile.coder -a agente-eb4t4a -r ams --name code-pmv --vm-cpus 2 --vm-memory 4096 --volume code_pmv_workspace:/workspace --autostart=false --autostop=off

Record the NEW machine ID. For SSH select only the new machine.
Fly SSH may default to root. Run the coding CLIs via coder-entrypoint
to use the unprivileged node account and persistent HOME:

    /usr/local/bin/coder-entrypoint coder-smoke
    /usr/local/bin/coder-entrypoint bash

From that unprivileged shell clone the authorized repo into /workspace/repos,
checkout a dedicated development branch and run pnpm install --frozen-lockfile
after reviewing scripts. Never push main. Confirm both engines with explicit
OpenRouter model selection and a small authorized prompt. Do not copy
credentials or their values into chat. Do not run both writers concurrently.
For CLI persistence across an SSH disconnect use tmux as node.
Do not assume automatic stop/restart preserves in-flight inference.

## Clave de OpenRouter (runtime) — procedimiento vigente

Usar una clave exclusiva de CODE, limitada y con presupuesto. No reutilizar PRD.
El workflow code-pmv-openrouter y el verificador legacy están desactivados.
No recuperar secretos de PID 1 ni introducir valores en config.env, argumentos,
logs o commits. No instalar Doppler ni credenciales administrativas en Computer.
El founder introduce la clave mediante entrada privada al bootstrap (TTY sin eco
o stdin privado). Validar el transporte SSH antes de introducir una clave real.
El bridge necesita OPENROUTER_API_KEY en su entorno; sin ella devuelve 503.
La clave y el token del bridge siguen siendo accesibles a procesos del mismo UID:
este PMV es para un único founder de confianza, no un sandbox de seguridad.

Antes de arrancar: confirmar revocación en el proveedor de la clave expuesta,
retirada de la configuración antigua de Fly y cierre de accesos del workflow.
No borrar máquinas, volúmenes o secretos de otros servicios como parte del gate.

## Continuidad nativa por motor

A CODE session resumes the engine's own conversation, not a global last session.
Flags verified against the installed CLIs (`opencode run --help` 2.4.3,
`pi --help` 1.7.0):

    opencode run --session <ses_…> --format json --model openrouter/<model>
    pi --session-id <uuid> --mode json -p --provider openrouter --model <model>

`--continue` is never used: it resumes whatever ran last on the machine,
including another checkout. The id is read from the engine's JSONL output
(opencode events carry `sessionID`, pi emits `{"type":"session","id":…}`) and
written atomically to `sessions/<sessionId>/native.json` together with the
session, engine and checkout it belongs to. A binding whose identity does not
match is ignored, so a different engine or checkout starts fresh.
`GET /sessions/:id/native` exposes the binding; the chat shows it as `nativa
<motor> <id>` and keeps session, checkout, engine and model across a reload
(the token is never stored).

`GET /health` also reports the writer lease (`present`, `pid`, `alive`,
session and engine) so a lease left by a killed run can be diagnosed without
stealing it.

## Operación desde el portátil (Chromebook, con flyctl)

    cd apps/computer
    chmod +x pmv-chromebook.sh pmv-bootstrap.sh
    ./pmv-chromebook.sh setup    # clona/actualiza el checkout e instala dependencias
    ./pmv-chromebook.sh start    # entrada privada del founder; bridge en tmux
    ./pmv-chromebook.sh token    # token privado para el chat
    ./pmv-chromebook.sh smoke    # dos instrucciones por motor a través del bridge
    ./pmv-chromebook.sh tunnel   # en otra terminal; abre 127.0.0.1:8789

`setup` no sobrescribe divergencias: si el checkout tiene commits locales que no
pueden avanzar con `--ff-only`, informa `checkout_state=diverged` y se detiene.
`start` pide una clave explícita al founder. `verify` legacy desactivado.
`stop` rechaza trabajo activo o lease pendiente. `setup` rechaza rama incorrecta,
checkout sucio y bridge activo. Confirmar que SSH asigna TTY sin eco o usar
stdin privado verificado. Nunca pegar una clave en una línea de comandos.

El puerto 8789 no se publica: no hay `services` ni `http_service`. Se alcanza por
WireGuard con `flyctl proxy 8789:8789 8e422ec7167558.vm.agente-eb4t4a.internal -a
agente-eb4t4a`, y toda petición exige el token del bridge.

## Entorno actual (2026-12-02)
Computer privado: agente-eb4t4a, máquina 8e422ec7167558, región ams.
Volumen existente vol_vlyl2jedjzgzend4, /workspace. No crear otro.
Chromebook: ~/agente-pmv (rama campaign/code-pmv).
Computer: /workspace/repos/agente (checkout de mantenimiento).
Ambos validaron a65e0131. No usar el checkout de mantenimiento como worktree
de tareas del coder. Provisionar checkout de tarea y permisos limitados antes
de habilitar escritura autónoma. La selección de checkout debe estar dentro de
CODE_REPOS_ROOT y la identidad de sesión se vincula al checkout y al motor.

Comandos de validación y gates: [CODE-PMV-CERTIFICATION.md](CODE-PMV-CERTIFICATION.md).
Alcance y perfil autorizado: [CODER-PMV.md](CODER-PMV.md).
No usar el workflow desactivado ni copiar credenciales administrativas.
El arranque con clave real requiere confirmar el transporte privado y la
revocación anterior. No enviar el token ni la clave por chat.
