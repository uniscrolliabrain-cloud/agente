# CODE PMV — bitácora y gate

## Evidencia 2026-12-02
Candidato a65e013131c83329652622a6908e80f627eb126c.
Evidencia: salidas de terminal aportadas por el founder en la sesión de trabajo.
No son ejecuciones realizadas por el agente que redacta esta bitácora.

| Comprobación | Chromebook | Computer Fly |
| --- | --- | --- |
| SHA | a65e0131 | a65e0131 |
| Checkout antes de actualización | limpio | limpio |
| Dependencias | 594 instaladas tras reintentos de red | ya instaladas, frozen lockfile OK |
| Typecheck servidor y worker | PASS | PASS |
| Build servidor | PASS | PASS |
| Tests PMV | 54/54, 13 suites, 0 omitidos | 54/54, 13 suites, 0 omitidos |
| Duración tests | 20661.704242 ms | 10574.543416 ms |

GO técnico del SHA registrado; NO_GO operativo hasta cerrar gates funcionales.
El test de CLI usa procesos de prueba; no certifica inferencia real de todos
los proveedores. Los tests tampoco prueban una barrera OS ni permisos GitHub
efectivos. El typecheck y build indicados no sustituyen build web.

## Gate de repetición
En el SHA de integración, ejecutar:
    pnpm install --frozen-lockfile
    pnpm typecheck
    pnpm build:server
    pnpm test:code-pmv
    pnpm --filter @agente/web build
    bash -n apps/computer/pmv-bootstrap.sh
    bash -n apps/computer/pmv-chromebook.sh
    python3 -m py_compile apps/computer/bridge-probe.py
Registrar SHA y exit codes. Separar regresiones PMV de fallos legacy.
Los cambios solo documentales no alteran las pruebas anteriores, pero no
constituyen una nueva ejecución.

## Gate operativo pendiente
1. Confirmar revocación de la clave expuesta, retirada de configuración antigua,
   cierre del workflow y accesos; clave CODE exclusiva con presupuesto.
2. Setup/start/status/tunnel; autenticación, ausencia de exposición pública.
3. Smoke real Pi/OpenCode con dos instrucciones, misma sesión nativa, replay,
   cancelación y exclusión terminal. Registrar evidencia sin secretos.
4. UI founder y no-founder, popup, persistencia, aprobación/denegación real;
   401 sin token, 403 para controles desactivados, 409 para escritor concurrente.
5. Sprint acotado y cancelación sin nuevos runs; comprobar deadline y restart.
6. Selector Muse/OpenHands, propagación del modelo y proveedor, prueba real
   opcional tras verificar instalación, endpoint y consentimiento.
7. Configurar y probar Linux local, MCP y navegador sin credenciales amplias.
8. Enforce worktree, rama y credenciales limitadas; prueba negativa de push a
   main, merge, cambios fuera de sandbox y acceso a secretos.
9. Cierre del bridge sin procesos pendientes.

## Historial preservado
Los documentos previos están en el árbol de a65e0131 (CODER-PMV.md y
CODE-PMV-CERTIFICATION.md). El run histórico 46784227694 sobre 20fbd5b5
reportó Pi/OpenCode con continuidad y exit 0/0; no certifica el candidato actual.
No se borran ramas del CODE definitivo en esta fase. Main requiere PR y
validación del candidato de integración; el merge pertenece al founder.
