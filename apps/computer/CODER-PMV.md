# Agntia CODE — PMV privado del founder

Estado: candidato técnico validado a65e0131; GO operativo pendiente.
Este PMV es una herramienta de desarrollo independiente del kernel empresarial,
no el producto definitivo de CODE ni un nuevo runtime empresarial.

## Perímetro
- apps/server/src/code/: bridge autenticado, chat HTML, CLI, runner, lease,
  terminal tmux, continuidad, Observer, Journal, contexto, controles y gateway.
- apps/computer/: imagen coder separada, bootstrap, scripts de operador y probe.
- apps/web/: proyección de acceso privado en CODE para sesión live del founder
  de agntia-demo; iframe loopback y enlace alternativo. Token independiente.
- apps/worker/code-browser-smoke.mjs: sonda Chromium/Playwright.
- package.json: comandos code:pmv, code:inspect, code:bridge y test:code-pmv.
- No se cambia el Computer empresarial, kernel, runtime, despliegues ni lockfile.

## Capacidades y límites
Pi/OpenCode con OpenRouter: selección de modelos, continuidad nativa por sesión,
motor y checkout. OpenHands: adaptador y admisión explícita en backend, selector
y prueba real pendientes; Muse Contributor requiere habilitación, clave y
consentimiento, endpoint/modelo y tratamiento de datos pendientes de verificar.
No hay continuidad nativa/sprints certificados para OpenHands.

Cognition V1 recupera evidencia del Journal, proyecta tarjetas acotadas por
sesión y aporta contexto histórico no autoritativo. En a65e0131, el fallo de
enriquecimiento devuelve la petición original. RAG semántico, embeddings,
Academia y memoria avanzada no son dependencias obligatorias del PMV.
Autenticación, identidad, lease, autorización y registro obligatorio no se relajan.

Gateway: operaciones fijas de consulta y sondas, políticas deny/ask/auto
persistentes, aprobación cooperativa y recibos. No intercepta herramientas
nativas ni proporciona aislamiento OS. Las capacidades no implementadas no
tienen interruptores ficticios. El popup agrupa operaciones reales.
Linux local, MCP, Chromium/Playwright requieren configuración y pruebas reales.
Sprints 20/50/90/180 minutos, máximo 1–12 turnos, cancelación cooperativa y
metadatos; no garantizan reanudación tras caída ni deadline de procesos escapados.

## Perfil de operación autorizado
El coder trabaja únicamente en sandbox y worktree propios, con rama exclusiva
code-pmv/<campaña>/<tarea>. Fetch/pull, edición, pruebas, commit y push a su
rama, apertura de PR y solicitud de merge. Merge solo founder; no push a main,
otras ramas, despliegues, borrado de ramas ni modificación de secretos.
Este perfil es requisito pendiente de enforcement: un worktree y un prompt
no son una frontera de seguridad. No dar credenciales administrativas a
los motores. Hasta verificar controles externos y aislamiento, limitar uso
a tareas de lectura o pruebas inocuas supervisadas sin credenciales de escritura.

## Fuera de alcance
Los 18 workspaces definitivos, arquitectura gobernada, contratos futuros,
patchsets, hunks y simulaciones se consolidarán posteriormente en stalled/code
como patrimonio legacy recuperable. No se fusionan aquí.
La excepción al kernel es deliberada y exclusiva del PMV founder-only.

Operación: [CODE-OPERATIONS.md](CODE-OPERATIONS.md).
Evidencia y pendientes: [CODE-PMV-CERTIFICATION.md](CODE-PMV-CERTIFICATION.md).
