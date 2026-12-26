# Agntia Code — piloto UX-first
Base: main 410be41a. Rama ux-first/agntia-code. La recuperación anterior permanece en recovery/agntia-code-governed, PR #141. No mezclar ni alterar backend en este piloto.

## MT01
Miniapp campañas y macroturnos montada en la navegación del shell existente (preview). Funciona localmente: crear borrador, seleccionar, transiciones, planificar MT, validar SHA. Sin persistencia, red, ejecución, ni acceso a Computer. No representar borradores como tareas reales. En sesión live se conserva la política de main, hasta integración autorizada.

## Siguientes miniapps
1. Repositorios y ramas: selección compartida, búsqueda, revisión esperada.
2. Conversaciones y contexto: historial, borradores y selección de proyecto.
3. Modelos y permisos: presentación y selección, sin autoautorizar.
4. Editor y cambios: edición local, diff, revisión.
5. Terminal y ejecuciones: preparar solicitudes, presentar recibos; sin ejecución simulada como real.
6. Campañas: adaptar al almacén recuperado solo después de comprobar contratos y autorización.

Cada miniapp usa primitivas visuales existentes, estado explícito, estados vacíos/error/carga, contrato de entradas/salidas. No construir backend provisional. Las operaciones externas quedan desconectadas hasta que exista una conexión canónica certificada. No merge ni deploy sin revisión.

## MT02–MT09 — estado del piloto
Siete miniapps montadas: campañas, repositorios, conversaciones, política, editor, ejecución, revisión. Contexto compartido repository/branch/expectedHead en studio-context.ts. Editor y revisión comparten borradores. studio-ports.ts define siete puertos propuestos (no implementados ni conectados). Se distingue selección de destino de observación verificada, propuesta de efecto de recibo confirmado, y resultado desconocido de fallo. El adaptador de confianza debe revalidar tenant, actor, versión y autorización; ningún tipo TS concede autoridad.

Próximo paso: abrir PR de revisión y ejecutar CI, pruebas de interacción y revisión de aislamiento de borradores. Después cotejar cada puerto con el código existente en main y recovery; no imponer un nuevo contrato de servidor antes de ese cotejo.

## MT10–MT11 — Certificación
PR #147 draft. CI 49909978966 sobre 08daeafe: web typecheck PASS, worker typecheck PASS; unit FAIL en pnpm typecheck por TS2835 en tests/centro-mando-espacial.test.ts:3:58 (import sin extensión explícita). Archivo ajeno al piloto; no modificar desde esta rama. Mergeable true, unstable. QA de navegador todavía sin ejecución demostrada. No declarar frontend certificado íntegramente ni fusionar por estos resultados.
