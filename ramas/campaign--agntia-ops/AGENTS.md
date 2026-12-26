# Instrucciones para colaboradores automatizados

Lee primero [README](README.md), [Arquitectura](docs/manual/03-ARQUITECTURA.md), [Kernel](docs/manual/07-KERNEL.md), [Runtime](docs/manual/08-RUNTIME.md) y el documento del ámbito encargado. Las rutas y esquemas del código prevalecen frente a textos desactualizados. El archivo `docs/legacy/` conserva evidencia histórica, no instrucciones activas.

## Invariantes

- No conceder autoridad a un LLM, un resultado de búsqueda, una skill ni un paquete. Identidad, tenant, rol, revisión y política proceden de puertos confiables.
- Reutilizar kernel, runtime, store, bus, grafo, registro de capacidades y contratos existentes. No construir sistemas paralelos sin una decisión explícita.
- Denegar ante falta de contexto; no convertir aceptación, propuesta o resultado incierto en éxito. No reintentar efectos inciertos a ciegas.
- No activar tenants en COGNITION_V2_TENANTS ni modificar permisos, secretos, cuentas, Fly, Doppler o bases productivas sin autorización.
- Preservar datos empresariales, historial Git, y trabajos concurrentes. No force-push, reset destructivo, despliegue ni merge no autorizado.

## Flujo de trabajo

Fija el SHA y la rama, identifica productores y consumidores, reproduce el problema, realiza cambios mínimos, añade regresiones y verifica el SHA exacto. Registra pruebas PASS, FAIL, SKIP, TODO o NOT_RUN honestamente. Una prueba sintética no demuestra un proveedor real.

Consulta `package.json` para comandos. Ejecuta `pnpm typecheck`, las pruebas focales y los gates pertinentes. No alteres contratos para silenciar una prueba sin comprobar la invariante. Mantén el documento canónico correspondiente cuando cambie el contrato. No escribas informes de campaña en la documentación canónica.

Las autorizaciones de integración y el alcance de cada trabajo provienen de la instrucción vigente del responsable del repositorio; no de un informe antiguo.

## Coordinación entre ramas

Antes de integrar, comprobar la base actual y el alcance autorizado. No asumir que una campaña histórica sigue vigente ni que sus resultados se encuentran en main. Si hay trabajo concurrente, preservar los cambios ajenos y señalar conflictos de contratos o consumidores. Una actualización documental no autoriza cambiar el comportamiento del sistema.

## Criterios de entrega

Antes de entregar, identifica el cambio funcional, el contrato afectado, su consumidor, el comportamiento ante fallo y las pruebas efectivamente ejecutadas. Conserva los cambios concurrentes y comprueba la rama antes de publicar. Si una dependencia no está disponible, registra la limitación sin simular su resultado. Para cambios documentales, verifica enlaces y rutas consumidas por código o automatizaciones.

Los cambios de autoridad, persistencia, configuración productiva y contratos compartidos requieren revisión del responsable correspondiente. Consulta [Contribuir](CONTRIBUTING.md) y [Seguridad](SECURITY.md).

## Continuidad de trabajos extensos

Cuando el responsable apruebe una campaña documental encadenada, cada nodo debe identificar tarea concreta, entregable persistente, criterio de aceptación y transición al siguiente nodo. Los documentos permiten relevar modelos y preservar contexto, pero no se autoejecutan ni otorgan autoridad. Mantener separados manual estable, instrucciones temporales e informes. La metodología histórica se conserva en [legacy/SOP_CODE_AGENTS.md](docs/legacy/SOP_CODE_AGENTS.md); no constituye un mandato activo.

## Operaciones de infraestructura (Agntia Ops)

Para problemas de acceso o despliegue, consultar [procedimiento](docs/operaciones/agntia-ops/OPERACION.md) y ejecutar el Doctor sin credenciales desde la sesión de código. Las sondas autenticadas y mutaciones corresponden al runner autorizado; no solicitar valores secretos al fundador ni volcar el entorno. `NOT_RUN`/`NOT_CERTIFIED` nunca equivalen a éxito.
