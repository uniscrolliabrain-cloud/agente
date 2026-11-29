# Agntia Code — campaña sandbox de ingeniería (C01)
Base main f993c4dd4abc198dc2da1772417544e7eaa0279b. Rama independiente, sin merge o despliegue.

## Mandato
El fundador quiere un chat de coding para el repo agente, con clon, lectura, edición, tests, commits y push en una rama. Observabilidad debe proyectar evidencia real. Reutilizar CodeApp (18 superficies), ObservabilityApp, Computer y CapabilityRunner; no crear agentes ejecutores, un segundo runtime ni otro circuito de autoridad. Slow propone, kernel autoriza, runtime ejecuta, Fast comunica. El software que se está modificando no sustituye al runtime desplegado.

## Entregado C01
Contrato Zod de sesión y operaciones, scope autenticado, rama derivada, revisión vinculada, perfiles de pruebas cerrados y puerto de proveedor. Esto no es un sandbox operativo ni autorización del kernel. Los tests son de contrato. Las comprobaciones léxicas no sustituyen realpath, bloqueo de symlinks ni aislamiento del proceso.

## Siguiente ejecución
1. Seleccionar proveedor (Fly Sprites en entorno separado, Daytona, E2B o worker Docker dedicado). Spike con Node 22, pnpm 11.19, git, cuotas, persistencia, cancelación, red bloqueada por defecto. No ejecutar en la API Fly ni montar su socket o volumen.
2. Clon de SHA aprobado mediante broker de GitHub de alcance mínimo, sin credenciales persistentes en el entorno que ejecuta código. No usar tokens de producción. Limitar repo y rama a nivel del broker; fetch/push no se entregan como shell arbitraria. El token de checkout no debe quedar en .git/config. Controlar configuración Git, hooks, filtros, symlinks, submódulos y egress. Confirmar que un test malicioso no obtiene credenciales, red interna ni datos de otros sandboxes.
3. Adaptador con sesiones durables, lease/fencing, operación idempotente, timeout/kill y output acotado. Reutilizar runner/gobierno y contratos de receipts/bus de la rama que se integre; no registrar capacidad sin ejecutor comprobado. Persistir logs y artefactos con scope, no contenido sensible en telemetría.
4. Conectar Slow y chat existente. Propuestas estructuradas, no comandos host. Revalidar política en frontera de efecto. Commit local ligado a diff y HEAD; push aprobado ligado al SHA/remote head, sin force, ni merge, ni deploy.
5. Proyectar resultados en CodeApp y ObservabilityApp (interfaces actuales; demo sigue sin ejecutar). No presentar mocks como hechos. Gate: sesión real, patch, test, commit, push de rama autorizada, relectura GitHub; negativas cross-tenant, main, secretos, concurrencia y resultado ambiguo.

## Estado
Proveedor no seleccionado ni contratado. Sin credenciales, endpoints, ejecución remota, wiring ni acceso a producción. La publicación en main requiere aprobación independiente. CI de esta rama prueba el contrato, no certifica el aislamiento real.
