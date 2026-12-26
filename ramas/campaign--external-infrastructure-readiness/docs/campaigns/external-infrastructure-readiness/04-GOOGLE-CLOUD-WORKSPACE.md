# MT04 · Google Cloud y Workspace

`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REFRESH_TOKEN` canjearon un grant 200. Se observó el
siguiente conjunto de scopes, con prefijo `https://www.googleapis.com/auth/`:

`calendar.events`, `calendar.readonly`, `contacts.readonly`, `documents`, `drive.file`, `drive.readonly`,
`gmail.modify`, `meetings.space.created`, `meetings.space.readonly`, `presentations`, `spreadsheets`, `tasks`.

La cuenta se probó con proyección mínima y sin exportar identificadores ni contenido. No había
`GOOGLE_TEST_ACCOUNT_EMAIL` para certificar la relación con una cuenta sandbox. El grant ya incluye ámbitos de
escritura. Una cuenta futura de lectura debe obtener scopes limitados a la operación solicitada.

| API | Verificación |
| --- | --- |
| Gmail, Drive, Calendar, Meet y People | GET de perfil o listado mínimo 200 con token real. |
| Tasks | GET 204. Falta validar lista de prueba y forma de respuesta. |
| Docs, Sheets y Slides | Scopes presentes; faltan recursos de prueba autorizados para GET por ID y mutaciones reversibles. |
| Classroom, Business Profile, Analytics, Search Console, YouTube, BigQuery | 403 por scope insuficiente en el endpoint probado. No acredita estado de habilitación o cuota. |
| Maps y Places | Places Text Search IDs-only devolvió 200 con un resultado público. Geocoding v4beta devolvió 403. Revisar restricciones y cuotas. |
| Vertex AI y Generative Language | Gemini se verifica aparte. Vertex requiere ADC/IAM, proyecto y región. |
| Logging, Monitoring, Trace, Secret Manager, Pub/Sub, Datastore | Pendiente acreditar proyecto/cuenta de servicio. No reutilizar el grant de Workspace. |

## Directo frente a Composio

El [cliente de Workspace](../../../packages/integrations/src/google.ts) y
[autorización OAuth](../../../apps/server/src/google-auth.ts) son los puntos de conexión. Los tokens del producto
se resuelven desde una conexión de la empresa y un actor verificado, con rotación y revocación en su circuito.
En el inventario de capacidades hay disparador de correo y aprobación de acciones. C4/C5/C6/C7 definen el
traslado de escrituras empresariales. Conservar lectura directa de Gmail, Calendar, Drive y documentos;
comparar Composio solo para acciones no cubiertas con scopes y autoridad comprobados.

Para GCP, aprovisionar un proyecto no productivo y una identidad de workload por familia. Consultar quotas
del proyecto con rol viewer. Secret Manager se inventaría por metadatos. Pub/Sub distingue listar, consumir con
ack y publicar. Datastore y BigQuery requieren autorización sobre recursos y aislamiento de datos; usar dry-run
y límites facturables en BigQuery. IAM y cuotas efectivas permanecen pendientes.

[OAuth Workspace](https://developers.google.com/identity/protocols/oauth2/web-server) ·
[IAM de Google Cloud](https://cloud.google.com/iam/docs)
