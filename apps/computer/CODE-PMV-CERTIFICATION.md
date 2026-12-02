# CODE PMV — cierre de cinco macroturnos y gate de certificación

Estado: candidato para ejecutar certificación, NO_GO hasta obtener evidencias.
Rama: campaign/code-pmv. No modificar main, producción ni credenciales durante el gate.
El scope es founder-only; no hay certificación de sandbox multi-tenant.

## Contrato de alcance
- Real: bridge privado, autenticación, modelos OpenRouter para Pi/OpenCode,
  continuidad nativa, journal, replay, terminal founder, lease, controles
  persistentes de admisión, sprint 20/50/90/180 minutos, máximo 1–12 turnos,
  cancelación, lectura acotada de documentos de campaña.
- Demo explícita: permisos granulares Git/GitHub, Doppler, Fly, Vercel, MCP,
  Linux local, Chromium/Playwright, OpenHands, Muse y aprobaciones internas.
  Ningún control demo concede autoridad.
- No implementado: aislamiento OS, broker de secretos, control de herramientas
  internas, aprobación suspendible, presupuesto real por sprint, ejecución de
  scripts de campaña, aceptación objetiva automática, recuperación automática
  tras caída del bridge. Un exit 0 no implica cumplimiento.
- El scheduler local no es el kernel empresarial. Reutiliza continuidad y
  eventos CODE; integrar con autoridad empresarial queda fuera del PMV.

## Gate offline (sin secretos)
Registrar SHA exacto y entorno. Ejecutar en clon limpio, sin credenciales de
infraestructura, sin modificar rama ni usar Freebuff.
```bash
git rev-parse HEAD
git status --porcelain
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm test:code-pmv
pnpm typecheck
pnpm build:server
bash -n apps/computer/pmv-bootstrap.sh
bash -n apps/computer/pmv-chromebook.sh
python3 -m py_compile apps/computer/bridge-probe.py
```
Registrar códigos de salida, número de pruebas y fallos. Si falla el repo
base, comparar con baseline del mismo entorno; no ocultar regresiones.

## Gate funcional con Computer (solo founder)
Precondición: revocar clave expuesta en proveedor, cerrar workflow y accesos,
confirmar retirada de configuración antigua en Fly sin exponer valores.
Clave CODE separada con límite de gasto. No usar secretos PRD.
Verificar SSH privado y ausencia de eco con dato sintético antes de clave real.
Verificar el modelo permitido y disponibilidad de ambos motores.
1. Setup en checkout limpio, rama correcta, bridge detenido.
2. Start manual, status, tunnel, token privado para interfaz local.
3. Smoke de Pi/OpenCode: dos instrucciones, misma sesión nativa, salida 0/0,
   terminal excluyente. No imprimir tokens o salida sensible.
4. UI: popup, guardar controles, recargar, comprobar persistencia; API sin auth
   401, operaciones desactivadas 403, conflicto de escritor 409.
5. Sprint de 20 min con 2 turnos y mandato inocuo; verificar dos runs, mismo
   nativeId, estado turn_limit; repetir cancelación y comprobar ausencia de
   nuevos runs. Probar deadline real con tarea controlada; no confundir límite
   de tiempo con objetivo cumplido. Probar errores, lease y restart sin auto-resume.
6. Verificar documentos de campaña en checkout autorizado, ausencia de
   ampliación automática de permisos, demo identificada, sin rutas a PRD.
7. Probar cierre de terminal y detención de bridge sin procesos pendientes.

## Evidencias y veredicto
Cada gate: PASS/FAIL/NOT_RUN, SHA, comando, exit, evidencia no secreta.
GO solo para scope founder-only si todos los gates offline y funcionales pasan.
NO_GO ante exposición, regresión, procesos huérfanos, continuación tras cancelación,
demo presentada como permiso real, o evidencia ausente.
No promover main automáticamente. No afirmar certificación global del repo.

## Limitaciones explícitas
Los motores son procesos de confianza con mismo UID; pueden leer archivos,
ejecutar comandos y acceder a red fuera del bridge. La allowlist del entorno
reduce herencia accidental, no garantiza aislamiento. El límite temporal
solicita cancelación; procesos que escapen del grupo no están garantizados.
El estado del sprint guarda metadatos, no reanudación durable de mandato.
La lectura de campaña no ejecuta scripts ni concede autoridad.
Las pruebas de este candidato no han sido ejecutadas durante su publicación.
