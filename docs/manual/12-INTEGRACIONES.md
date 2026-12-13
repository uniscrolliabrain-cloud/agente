# Integraciones y conectores

Las integraciones comunican el núcleo con aplicaciones y servicios externos mediante puertos, SDK o APIs. No son una fuente de autoridad: el sistema resuelve la identidad de conexión y los permisos del tenant antes de utilizarlos.

## Dominios

Correo, calendario, documentos, CRM, redes sociales, servicios de modelos, navegador y Computer son dominios previstos o representados por adaptadores existentes. Google dispone de módulos específicos; otros proveedores pueden emplear APIs directas o conectores intermediarios, incluyendo Composio/MCP cuando se integren mediante contratos gobernados. No presuponer soporte de una operación por el nombre del proveedor.

Código de referencia: `packages/integrations`, `packages/workspaces`, `apps/server/src/google-auth.ts`, `workspace.ts`, `computer.ts`, `browser.ts` y las rutas correspondientes.

## Ciclo de conexión

Resolver cuenta autorizada → comprobar scopes y vigencia → validar entrada → admitir operación → invocar con límites y cancelación → normalizar resultado → conservar evidencia minimizada. Revocar acceso debe impedir nueva utilización y controlar la exposición de resultados anteriores.

Una lectura autorizada por OAuth no demuestra por sí sola el cumplimiento de una ACL empresarial más restrictiva. Las escrituras externas requieren su política y recibo; timeout o aceptación asíncrona no equivalen a éxito. No repetir efectos inciertos sin reconciliación.

El inventario operativo de un despliegue se obtiene de su configuración y de pruebas de conexión autorizadas. Los tests con dobles, las sondas y el uso real son niveles de evidencia distintos.

## Responsabilidades del adaptador

Un adaptador traduce el contrato interno al contrato del proveedor y normaliza la respuesta. Debe conservar la identidad de operación, respetar cancelación y límites, y clasificar errores sin afirmar efectos que no puede verificar. Los identificadores externos se tratan como referencias, no como permisos.

La conexión, la disponibilidad del contrato y la autorización del actor son condiciones independientes. Las capacidades de lectura, escritura y notificación tienen riesgos diferentes. Un proveedor puede aceptar trabajo asíncrono sin haberlo concluido.

## Comprobaciones

Antes de declarar un recorrido operativo, comprobar cuenta y tenant, scopes, errores de autenticación, revocación, timeout, límites, resultado y recuperación. Utilizar fixtures para regresiones repetibles y una cuenta de prueba autorizada para validar el contrato externo.

Véase [Capacidades](11-CAPACIDADES.md), [Configuración](06-CONFIGURACION.md) y [Runtime](08-RUNTIME.md).
