# 07 · Certificación e integración (agente integrador)

> v1 · 2026-12-09 · Estado: integrado en `main` con el OK del founder ("llevar todo a main")

## Qué se integró

| Origen | Contenido | Estado al recibirlo |
| --- | --- | --- |
| `conexion/dogfooding` (`ad098c86`) | B01–B20 del agente de UX: 19 commits sobre `main` `0643edc9`, incluye `conexion/*` (B04–B08 trasplantados) | NO_GO propio; gate run 48357858544 en rojo |
| `docs/conexion-interfaces` (`53c93c33`) | Orquestación, prompts, 20+20 informes, bitácora | solo `docs/` |
| `agntiapro-tenant` `feat/enterprise-reality-middleware` (`0523f22`, MT20) | Paquete `@agntia/enterprise-reality` 0.3.0-rc.18 | 59/59 tests |
| `agntiapro-tenant` `instalacion/tres-empresas`, `compilador-tenants`, `campaign/jev-dogfooding`, `campaign/procedural-convergence` | humanos de las tres empresas, informe del compilador, evaluación JEV, descriptor de conocimiento | sin integrar |

## Hallazgos y arreglos del integrador

1. **Gate en rojo** (`RealCompany.tsx`, tipo sin usar). Eliminado.
2. **Las lecturas nuevas devolvían 403 al propio dueño** con la política real
   (`/api/portfolio/projects`, `/api/documents`, `/api/agent/tasks`,
   `/api/chat-sop-catalog`). El PDP es fail-closed y no había regla de lectura
   para humanos; la QA intercepta la red y no lo vio.
   `OWNER_SELF_READ_V1`: allow de **solo lectura**, **solo** project/file/task/sop
   y **solo** `ownedBy`. La pertenencia la siguen exigiendo la ruta y el PEP.
3. **Fuga multiempresa previa en `/api/projects`**: se guardaba por usuario, no
   por empresa; el mismo proyecto salía en todas sus empresas y Cartera no lo
   veía. `PROJECTS_TENANT_STORE_V1`: montada con el store por empresa.
   Las filas antiguas guardadas bajo el usuario se conservan pero no se listan
   (no hay migración: decisión pendiente si existen en producción).
4. **Cabecera de empresa en el stream del chat**: la web exige `X-Tenant-Id`
   en la respuesta SSE. Verificado que el servidor la envía en V1 y V2 y
   fijado con un test (`CHAT_STREAM_TENANT_HEADER_V1`).
5. **Espacios conectados (`CONNECTED_SPACES_V2`)**: Tareas, Cartera,
   Documentos, Apps y Analítica pasan al registro, y Mi Empresa como metaapp,
   porque sus lecturas quedan certificadas con la app real en dos empresas.
   Conocimiento y Observabilidad siguen como piloto (dependen de cognición V2
   por empresa; responden 404 donde no está activa).
6. **QA canónica**: cada espacio conectado debe pedir su endpoint real y
   enseñar error honesto si la API falla; se eliminó una carrera en Mi Empresa.
7. **Tenant**: el descriptor de conocimiento tenía un documento desfasado
   (`AUTONOMO/README.md`); re-fijado a la revisión actual (83/84 sin cambios).

## Evidencia

- `tests/conexion/read-spaces-isolation.test.ts`: rojo antes / verde después
  para los arreglos 2 y 3 (demostrado revirtiendo cada uno).
- Suite completa del servidor: 1.526 ok; 8 fallos conocidos del entorno
  (reconciliación C10, catálogo FRACTAL, inventario canónico: requieren
  historial git completo; pasan en CI).
- Web: typecheck limpio, 44 tests. Auditorías de capas, bridges, anchors,
  consola, tenant-default, idempotencia y contratos: ok.
- QA de navegador canónica (producción) y piloto: ok.
- Tenant: `npm test` 59/59, smoke de pack/instalación/rollback ok,
  `validate_library` ok, CI del tenant en `main` verde.

## Lo que queda abierto (no es de código)

- **Instalar el paquete tenant en el padre**: el lector RC9
  (`apps/server/src/engine/reality/`) está listo e inerte. El paquete vive en
  un repo privado: la CI y el build de Fly necesitan una credencial de lectura
  para ese repo. Decisión del founder.
- **Etiqueta de release** `v0.3.0-rc.18` en el repo tenant y **borrado de
  ramas**: la sesión del integrador no tiene permiso para crear etiquetas ni
  borrar ramas remotas (403). Comandos en el informe al founder.
- **Proyectos antiguos guardados por usuario**: si existen en producción,
  decidir migración a la empresa correcta.
- **Escrituras** (crear tareas, proyectos, subir documentos, publicar SOPs):
  siguen sin circuito gobernado en estos espacios; los botones no escriben.
- Fuera de alcance y sin tocar: `campaign/core-11..13` (core-13 contiene 11 y
  12) y `algoritmos-bots-crawlers` (historial sin ancestro común con `main`).
