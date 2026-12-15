# MT08 — Capacidades instaladas, repositorios hijos y conectores

**Base inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Hallazgo importante sobre la instalación de repositorios hijos

En [`capability-installations.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/capability-installations.ts) existe el mecanismo de instalación compartido por API y workers.

Admite:

- Nombre del paquete.
- Versión.
- Procedencia.
- Digest del manifiesto.
- Digest del artefacto.
- Instalador autorizado.
- Registro de ejecutores y capacidades.

Sin embargo, en el commit inspeccionado, el mapa predeterminado de instaladores contiene:

```typescript
const installers = new Map<string, CapabilityInstaller>([
  // Add package entries here as their adapters are integrated.
]);
```

Está vacío.

Esto no demuestra que no existan instalaciones por otros mecanismos, pero sí que **este punto de entrada concreto todavía no tiene registrados sus instaladores verticales predeterminados**.

Tenemos que contrastarlo con las capacidades construidas en los hijos y los mecanismos alternativos de instalación que ya existen.

## 2. Existe un reconciliador de inventario de capacidades profesionales

En [`professional-inventory.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/capabilities/professional-inventory.ts) tenemos `reconcileCapabilityInventory()`.

Esta función compara las capacidades declaradas de un profesional con:

- El bundle efectivo de la empresa.
- El registro nativo.
- El léxico semántico publicado.
- Las versiones.
- Los digests.
- Las capacidades realmente resolubles.

Devuelve, entre otros, los estados `registered-in-bundle` y `unresolved`.

Es exactamente el tipo de implementación que debemos reutilizar para distinguir las competencias declaradas de Ana de sus capacidades operativas efectivas.

No necesitamos otro inventario paralelo.

## 3. Generación de imágenes: workflow existente confirmado

He vuelto a inspeccionar tanto el workflow de GitHub como su implementación Python.

| Funcionalidad | Código encontrado |
|---|---|
| Lanzamiento manual | Sí |
| Lanzamiento mediante commit | Sí |
| Modelo configurable | Sí |
| GPT Image mediante OpenRouter | Configurado |
| Generación por lotes | 1–12 imágenes |
| Validación previa | Sí |
| Conversión a WebP | Sí |
| Manifiesto de resultados | Sí |
| Rama de revisión | Sí |
| Pull request de revisión | Sí |
| Imágenes de referencia en la petición | No implementadas en este script |
| Recuperación de archivos de Drive | No implementada en este script |
| Entrega en Drive | No implementada en este script |

Fuentes: [workflow de generación](https://github.com/uniscrolliabrain-cloud/agente/blob/main/.github/workflows/generate-editorial-images.yml) y [generate.py](https://github.com/uniscrolliabrain-cloud/agente/blob/main/tools/image-pipeline/generate.py).

La generación de imágenes ya tiene una implementación reutilizable. Las conexiones con Drive y el runtime deben investigarse separadamente.

## 4. Comprobación de los repositorios hijos

He podido acceder a las ramas `main` de nueve repositorios verticales y resolver sus commits actuales:

| Repositorio | Commit |
|---|---|
| `agntia-redes` | `1ff29c2a` |
| `agntia-marketing` | `cda1ed7e` |
| `agntia-branding` | `3048b86b` |
| `agntia-video` | `a89063a3` |
| `agntia-iamotion` | `3f76b101` |
| `agntia-webstudio` | `52d9b415` |
| `agntia-clientes` | `b2afd039` |
| `agntia-ventas` | `d7d121e1` |
| `agntia-ciberseguridad` | `0e2ef3cd` |

En IAMotion ya he localizado:

```text
src/sdk/capability-registry.ts
src/sdk/capability-package.ts
src/sdk/living-skill.ts
src/integration/host.ts
```

La búsqueda textual no ha devuelto resultados útiles en los otros ocho repositorios. No interpretaré esto como ausencia de capacidades: hay que recuperar los archivos y manifiestos directamente, incluyendo los trabajos de las campañas de instalación y dogfooding.

### Patrimonio recuperado de los verticales creativos

| Repositorio | Implementaciones y recursos localizados |
|---|---|
| [agntia-branding](https://github.com/uniscrolliabrain-cloud/agntia-branding) | SDK, design tokens, identidad visual, QA, brandbook y exportación |
| [agntia-redes](https://github.com/uniscrolliabrain-cloud/agntia-redes) | Paquete TypeScript, instalador del padre y circuitos de publicación y reconciliación |
| [agntia-marketing](https://github.com/uniscrolliabrain-cloud/agntia-marketing) | SDK, audiencias, consentimiento, campañas, medición, outbox y worker |
| [agntia-video](https://github.com/uniscrolliabrain-cloud/agntia-video) | Cliente TypeScript, herramientas para agentes, integración Hono, edición y renderizado |
| [agntia-iamotion](https://github.com/uniscrolliabrain-cloud/agntia-iamotion) | Registro de capacidades, SDK, factoría audiovisual, biblioteca estética y empaquetado |

Los `package.json` confirman que hay mecanismos de compilación y empaquetado. Los README aportan evidencia histórica adicional, aunque todavía no equivalen a una certificación actual del código ni a instalaciones verificadas en producción.

Hay una cantidad considerable de software que Ana podría aprovechar sin desarrollar nuevamente las funciones de esos verticales.

## 5. Existe un adaptador universal de paquetes hacia el runtime

En [`package-tools.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/capabilities/package-tools.ts) he encontrado:

```typescript
packageExecutorTool()
installCapabilityPackages()
```

El propio código documenta su propósito:

> Un único adaptador para cualquier paquete de capacidades: convierte su ejecutor en un ToolExecutor del runner gobernado.

Este adaptador ya integra:

| Garantía | Implementación |
|---|---|
| Identidad empresarial | Sí |
| Identidad del actor | Sí |
| Idempotencia | Sí |
| Aprobaciones | Sí |
| Claims de efectos | Sí |
| Cancelación | Sí |
| Validación de resultados | Sí |
| Referencias externas | Sí |
| Resultado incierto | Sí |
| Instalación sin colisiones | Sí |
| Registro conjunto de contratos y ejecutores | Sí |

También existe un ejemplo específico de integración vertical en `cyber-package.ts`, mediante `installCyberCapabilityPackage()`.

**No debemos construir adaptadores de ejecución diferentes para cada profesional digital.** El mecanismo genérico para incorporar proveedores de capacidades ya está implementado.

## 6. Google Drive: recuperación de los componentes existentes

En el padre tenemos [`GoogleClient`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/integrations/src/google.ts) y [`WorkspaceService`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/workspace.ts).

He confirmado estos recorridos:

| Método | Funcionalidad |
|---|---|
| `driveFiles()` | Listado de archivos de Drive |
| `listDriveFiles()` | Consulta mediante Google |
| `readDriveFile()` | Lectura documental |
| `indexDriveFile()` | Indexación explícita |
| `reconcileDriveSources()` | Reconciliación de fuentes |
| `requestBytes()` | Recuperación acotada de contenido |
| `connection()` | Resolución de conexión |
| `connected()` | Comprobación de conexión |

Para el caso de la caracola, tenemos que aprovechar estas implementaciones.

No he acreditado todavía el recorrido completo para recuperar imágenes binarias de una carpeta de encargos, transmitirlas al proveedor de generación y entregar el resultado en esa misma carpeta.

## 7. Redes sociales: distinguir registro local y efecto real

He comprobado dos recorridos del padre.

### social-routes.ts

La ruta de publicación devuelve HTTP 501 cuando existe una conexión. Su ruta OAuth todavía contiene una URL de ejemplo.

### Workspace Buffer

Los comandos existentes son:

```text
post.compose
post.schedule
post.publish
post.cancel
post.metrics.collect
post.read
```

Sin embargo, los comandos actuales persisten registros locales y emiten `post.composed`.

La consulta `post.metrics.collect` recupera registros del almacenamiento local.

Por tanto, **estos handlers no acreditan publicaciones reales, programación externa ni recuperación efectiva de KPIs de redes sociales**.

El repositorio hijo `agntia-redes` dispone de su propio patrimonio de publicación y reconciliación. Debemos estudiar la instalación de ese código antes de desarrollar nuevamente estas funciones.

## 8. Envío de correo: dos implementaciones existentes

| Implementación | Estado observado |
|---|---|
| Gmail mediante `GoogleClient.sendEmail()` | Código existente |
| `WorkspaceService` | Consumidor de Gmail |
| `ResendClient.send()` | Código existente |
| Idempotencia de Resend | Implementada |
| Tratamiento de resultado incierto | Implementado |
| Resend en registro de usuarios | Conectado |
| Resend como capacidad empresarial general | Consumidor no localizado |

Ana no necesita un sistema de correo propio.

La solicitud de enviar un email cuando termine una campaña debe aprovechar las capacidades de correo, programación, eventos terminales y ejecución gobernada que ya tenemos.

## 9. Balance del caso de prueba de Ana

| Acción de la experiencia | Patrimonio existente |
|---|---|
| Contactar con Ana | Registro y selector profesional |
| Recuperar sus conocimientos | Perfil publicado y RAG |
| Recordar conversaciones anteriores | Diario y memorias |
| Consultar carpeta de Drive | GoogleClient y WorkspaceService |
| Interpretar el encargo | Slow |
| Preparar propuesta operativa | OperationDraft |
| Autorizar trabajo | AuthorityGate |
| Ejecutar trabajo durable | OperationExecutor |
| Generar imagen | Workflow GitHub |
| Revisar resultado | Aprobaciones y recibos |
| Entregar imagen en Drive | Recorrido por acreditar |
| Mostrar imagen en el chat | Recorrido por acreditar |
| Preparar publicación | Capacidades sociales y repositorio hijo |
| Consultar KPIs reales | Proveedor operativo por acreditar |
| Programar publicación | Infraestructura parcial |
| Publicar | Adaptador externo por acreditar |
| Continuar campaña independiente | Runtime durable |
| Notificar finalización | Eventos y notificaciones |
| Enviar email | Gmail y Resend |
| Volver a LAIA | Selección profesional existente |

## 10. Inventario de instalaciones

También he recuperado [`child-inventory.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/child-inventory.ts), que ya contempla un inventario de 16 repositorios verticales con estados de evidencia.

El contrato distingue expresamente entre observar un manifiesto, observar una dependencia instalada y demostrar una operación ejecutable.

Esa distinción debe mantenerse en nuestra campaña.

---

**8/9 — Investigación acumulada.**

**MT08 terminado.** He inspeccionado código del padre, resuelto los commits de nueve repositorios hijos y recuperado los manifiestos de cinco verticales creativos. No he ejecutado sus pruebas ni acreditado sus instalaciones en producción. Tampoco he modificado código.

Queda **MT09: reconciliación integral** de los ocho macroturnos, recuperación de las conexiones pendientes y clasificación definitiva del patrimonio reutilizable.

Después podremos diseñar la campaña en MT10 con evidencias, en lugar de partir de una arquitectura imaginada.
