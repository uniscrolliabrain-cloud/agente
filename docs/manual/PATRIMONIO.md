# Patrimonio: archivos, grafo y propuestas de cambio

Una pantalla para ver juntos los archivos de Drive y lo guardado en Conocimiento. Se abre desde Apps, el buscador o diciendo «abre el patrimonio». No sustituye a Drive ni a Conocimiento: subir, mover, compartir y borrar se sigue haciendo allí.

| Parte | De dónde sale | Estado |
| --- | --- | --- |
| Archivos: por tipo, lista o cuadrícula, orden y buscador | `/api/drive` (los 50 últimos) y `/api/mediateca` | Funciona |
| Colecciones | Colecciones de la mediateca y carpetas de Drive. «Nueva colección» crea una carpeta | Funciona |
| Grafo | Tipos, la etiqueta más usada y lo compartido, contados sobre esa misma lista | Funciona. No es el grafo de negocio |
| Historial | Fecha de guardado y del último cambio | Funciona. No enseña las versiones de en medio |
| Ramas y propuestas de cambio | `/api/patrimonio` | **La pantalla está; falta el servidor.** Mientras dé 404, se dice que no está conectado |

En la demostración, las ramas y la propuesta son de ejemplo.

## Lo que espera la pantalla

Tipos y comprobaciones en `apps/web/src/api/patrimonio.ts`. Toda respuesta lleva `X-Tenant-Id` con la empresa de la sesión; sin ella el cliente la rechaza. Las fechas van en ISO.

| Ruta | Devuelve |
| --- | --- |
| `GET /api/patrimonio` | `EstadoPatrimonio`: ramas y propuestas |
| `GET /api/patrimonio/propuestas/:id` | `Propuesta` |
| `POST /api/patrimonio/propuestas/:id/decision` | La `Propuesta` como queda |

La decisión envía `{ decision: "aprobar" | "pedir_cambios", revision, motivo? }`.

- **Quién decide:** la identidad, el permiso, la procedencia y la firma los calcula el servidor. `puede` solo enseña u oculta botones: el servidor vuelve a comprobarlo al recibir la decisión.
- **Aprobar no es fusionar:** `fusionada` se devuelve solo con la firma del kernel y el efecto confirmado. Si no se sabe, `incierta`.
- **Dos personas a la vez:** si `revision` ya no es la última, 409.
- **Errores:** `{ "error": "frase para una persona" }`. 403 sin permiso, 409 si cambió, 503 si Damask no responde. El 404 de `GET /api/patrimonio` significa «sin conectar»: no usarlo para otra cosa.
- **Corte al enviar:** la pantalla vuelve a leer la propuesta y no repite el envío.

## Damask

La pantalla no habla con Damask. Cuando el adaptador esté listo, sus archivos pueden llegar por `/api/mediateca` con la forma de `MediaItem` y aparecerán aquí sin tocar la pantalla.

Código: `apps/web/src/workspaces/patrimonio-v1`. Pruebas: `apps/web/tests/patrimonio.test.ts`.
