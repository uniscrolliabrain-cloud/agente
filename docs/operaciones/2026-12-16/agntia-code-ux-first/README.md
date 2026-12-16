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
