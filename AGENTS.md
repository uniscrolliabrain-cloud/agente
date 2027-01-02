# Instrucciones para colaboradores automatizados

Lee primero [README](README.md), [Arquitectura](docs/manual/03-ARQUITECTURA.md), [Kernel](docs/manual/07-KERNEL.md), [Runtime](docs/manual/08-RUNTIME.md) y el documento del ámbito encargado. Las rutas y esquemas del código prevalecen frente a textos desactualizados. El archivo `docs/legacy/` conserva evidencia histórica, no instrucciones activas.

Para saber dónde está cada cosa, cómo está y qué falta, usa el [Mapa de Agntia](docs/mapa/MAPA.md). Para saber qué hace cada carpeta y cada archivo sin leer el repositorio entero, el [mapa del código](docs/mapa/CODIGO.md). Si te hablan de una pantalla por su número (D03, M02), o te mandan una captura con círculos rojos y verdes, usa el [mapa de pantallas](docs/mapa/pantallas/README.md). La versión de lo último que hay en `main` está en la [rama `mapa`](https://github.com/uniscrolliabrain-cloud/agente/blob/mapa/docs/mapa/CODIGO.md). Orientan; no autorizan a cambiar nada. Qué documentos valen hoy: [índice](docs/README.md).

## Dónde estamos

30 de diciembre de 2026: lo hecho, lo que falta y dónde está cada cosa, en el [handoff general](docs/pendientes/HANDOFF.md). Empieza por ahí.

28 de diciembre de 2026: **el fundador ha decidido terminarlo todo**, por los pasos de [Terminar todo](docs/pendientes/TERMINAR.md), sin rehacer lo que ya hay. Lo de debajo es del plan anterior.

26 de diciembre de 2026: **el repositorio se está cerrando para congelarlo.** No se abre ningún frente nuevo. La congelación se declara tras comprobar el mismo contenido en `antesala` y `main`, la salud del despliegue y la etiqueta de cierre.

- El cierre está en la [campaña de cierre](docs/pendientes/campana/README.md); por dónde va, en su [handoff](docs/pendientes/campana/HANDOFF.md). Si no eres quien la lleva, no la empieces ni toques lo que tiene entre manos.
- La [plataforma](docs/pendientes/PLATAFORMA.md) y las [ideas](docs/pendientes/IDEAS.md) están registradas, no encargadas.
- Los grafos y el bus se conservan: se seguirá con ellos más adelante.
- La voz, el teléfono y el vídeo se quedan como están. No apagar ni revertir.
- Los agentes no trabajan ni gastan si nadie está hablando con ellos, **salvo que los despierte una alarma** que haya puesto una persona. Toda alarma lleva un tiempo máximo: al acabar la tarea, o al llegar a ese tope, el agente se apaga. Slow no es un agente: acaba lo pendiente aunque no haya nadie, con sus topes. Cómo funciona: [Alarmas](docs/manual/MODELOS.md#alarmas).
- Si una ruta `docs/algo` no existe, está en `docs/legacy/docs/algo`.

**Últimos días (del 19 al 26 de diciembre):** paso al servidor propio y publicación por la antesala; chat, llamadas y agenda; memoria y contexto de los agentes; correo, hojas y espacio propio; vídeo y terminal en Agntia Code; Gaming; observabilidad; y retirada de empresas antiguas y piezas sin uso. El detalle, en el [registro de cambios](CHANGELOG.md).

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

Al crear un archivo de código, escribe en su primera línea un comentario en español sencillo que diga qué hace: de ahí sale el mapa. Si un archivo pasa a hacer otra cosa, cambia esa frase o la suya en [resumenes.json](docs/mapa/codigo/resumenes.json).

En `docs` hay cinco carpetas: `mapa`, `manual`, `pendientes`, `coherencia` y `legacy`. No crees otras.

## Coordinación entre ramas

Antes de integrar, comprobar la base actual y el alcance autorizado. No asumir que una campaña histórica sigue vigente ni que sus resultados se encuentran en main. Si hay trabajo concurrente, preservar los cambios ajenos y señalar conflictos de contratos o consumidores. Una actualización documental no autoriza cambiar el comportamiento del sistema.

### Antesala

El responsable la enciende y la apaga en Ajustes › Antesala. `node scripts/antesala/interruptor.mjs` dice cómo está.

**Apagada:** sal de `main` actualizada y abre el PR hacia `main`. Las mismas pruebas son obligatorias y se une con merge commit.

**Encendida:** todo cambio pasa por ella antes de llegar a producción, las urgencias también. Si ha estado apagada, lleva antes `main` a `antesala` con un PR.

1. Sal de `antesala` actualizada y abre el PR **hacia `antesala`, nunca hacia `main`**. No hagas push directo a ninguna de las dos.
2. Al entrar, la CI comprueba que ese contenido exacto ya pasó las pruebas (si no, las repite), marca el commit con `antesala/probada` y el servidor lo publica en https://antesala.agntiapro.com para que el responsable lo audite.
3. Solo el responsable decide el PR `antesala` → `main`. Mientras dure la [campaña de cierre](docs/pendientes/campana/README.md), ha autorizado a quien la lleva a unirlo con las condiciones que allí se dicen. Se une con merge commit, sin squash. Entrar en `main` publica en producción.
4. Un cambio rechazado se revierte en `antesala`.

No escribas en `produccion` ni en `antesala-lista`: las adelanta la CI. No fuerces, borres ni desprotejas estas ramas, ni desactives pruebas para poder pasar. Tampoco uses la cuenta del responsable para aprobar en su nombre.

La antesala trabaja sobre una copia de los datos y con las tareas de fondo apagadas, pero usa claves reales: un envío hecho a mano llega a su destinatario. No la conectes a la base de producción. Ver [Operaciones](docs/manual/14-OPERACIONES.md#antesala).

## Diseño: no se toca sin permiso

No cambies el sitio, la forma, el color, el icono ni lo que hace un botón o una pantalla sin un «sí» del responsable con capturas de antes y después. Un arreglo no rediseña. Ver [normas de diseño](docs/manual/ux-estilo/05-NORMAS.md).

## Criterios de entrega

Antes de entregar, identifica el cambio funcional, el contrato afectado, su consumidor, el comportamiento ante fallo y las pruebas efectivamente ejecutadas. Conserva los cambios concurrentes y comprueba la rama antes de publicar. Si una dependencia no está disponible, registra la limitación sin simular su resultado. Para cambios documentales, verifica enlaces y rutas consumidas por código o automatizaciones.

Los cambios de autoridad, persistencia, configuración productiva y contratos compartidos requieren revisión del responsable correspondiente. Consulta [Contribuir](CONTRIBUTING.md) y [Seguridad](SECURITY.md).

## Continuidad de trabajos extensos

Cuando el responsable apruebe una campaña documental encadenada, cada nodo debe identificar tarea concreta, entregable persistente, criterio de aceptación y transición al siguiente nodo. Los documentos permiten relevar modelos y preservar contexto, pero no se autoejecutan ni otorgan autoridad. Mantener separados manual estable, instrucciones temporales e informes. La metodología histórica se conserva en [legacy/SOP_CODE_AGENTS.md](docs/legacy/SOP_CODE_AGENTS.md); no constituye un mandato activo.

## PostgreSQL local Termux

Antes de intervenir en la base local, consultar [manual PostgreSQL Termux](docs/manual/POSTGRES-TERMUX.md). Usar el inventario real y la conexión derivada de .env; no asumir parámetros ni publicar secretos.
