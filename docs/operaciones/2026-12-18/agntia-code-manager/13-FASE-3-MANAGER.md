# Fase 3. El manager de campaña

**Qué consigues:** En el chat lateral diseñas la campaña; a su lado se escribe el doc y se divide en fichas.

**Puerta de salida:** Una conversación real produce un doc con fichas válidas que tú apruebas.

## F3-01 · Guardar el doc de campaña

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F1-01
- **Archivos:**
  - `apps/server/src/engine/code-campaign-doc.ts` (nuevo)
  - `tests/code-campaign-doc.test.ts` (nuevo)
- **Pasos:**
  1. Doc en Markdown con versiones, unido a `CodeCampaign`.
  2. Estados: borrador, aprobado, sustituido. Un doc aprobado no se edita: se crea otra versión.
- **Prueba:** Versiones, dos ediciones a la vez y separación entre empresas.
- **Hecho cuando:** Ninguna edición pisa otra.

## F3-02 · Leer las fichas del doc

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F1-01
- **Archivos:**
  - `packages/domain/src/code-ficha-doc.ts` (nuevo)
  - `tests/code-ficha-doc.test.ts` (nuevo)
- **Pasos:**
  1. Formato: bloque `ficha` dentro del Markdown.
  2. Convertir doc a fichas y fichas a doc sin perder texto.
  3. Errores con número de línea.
- **Prueba:** Ida y vuelta, ficha rota e identificador repetido.
- **Hecho cuando:** Tú puedes editar el doc a mano.

## F3-03 · Revisor automático del reparto

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F3-02
- **Archivos:**
  - `packages/domain/src/code-ficha-check.ts` (nuevo)
  - `tests/code-ficha-check.test.ts` (nuevo)
- **Pasos:**
  1. Avisar si dos agentes del mismo turno tocan el mismo archivo.
  2. Avisar de ciclos, dependencias inexistentes, fichas sin prueba y agentes sin trabajo.
  3. Proponer el orden por turnos.
- **Prueba:** Un caso por regla, con 12 agentes.
- **Hecho cuando:** Los choques bloquean la aprobación; los avisos no.
- **Ojo:** Es la pieza que evita el caos de las campañas anteriores.

## F3-04 · Rutas del doc

- **Quién:** agente
- **Turno:** 10
- **Depende de:** F3-01, F3-03, F2-04
- **Archivos:**
  - `apps/server/src/engine/code-campaign-routes.ts` (nuevo)
  - `apps/server/src/engine/routes.ts`
  - `tests/code-campaign-routes.test.ts` (nuevo)
- **Pasos:**
  1. Leer, guardar borrador, revisar y aprobar.
  2. Sacar aquí las rutas de campaña de `routes.ts`, con el mismo comportamiento.
- **Prueba:** Permisos, versión antigua y otra empresa.
- **Hecho cuando:** Solo una persona aprueba; un modelo nunca.

## F3-05 · El manager propone fichas

- **Quién:** agente
- **Turno:** 11
- **Depende de:** F3-04
- **Archivos:**
  - `apps/server/src/engine/code-campaign-manager.ts` (nuevo)
  - `tests/code-campaign-manager.test.ts` (nuevo)
- **Pasos:**
  1. Recibe la conversación, el doc actual y el árbol de archivos del repo.
  2. Devuelve una propuesta con formato fijo; si no valida, se pide una corrección y, si vuelve a fallar, se muestra el error.
  3. Instrucciones: fichas pequeñas, un objetivo, archivos exactos, prueba concreta.
- **Prueba:** Propuesta válida, inválida y archivo inventado.
- **Hecho cuando:** La propuesta nunca se aplica sola.

## F3-06 · Dos chats a la vez

- **Quién:** agente
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - `apps/web/src/hooks/useCampaignManagerChat.ts` (nuevo)
  - `apps/web/src/App.tsx`
  - `apps/web/src/config/visual-composition.tsx`
  - `apps/web/tests/campaign-manager-chat.test.ts` (nuevo)
- **Pasos:**
  1. El manager usa su propio hilo. Hoy el lateral y el principal comparten el mismo `useChat`.
  2. No cerrar el lateral al abrir Agntia Code.
- **Prueba:** Escribir en los dos a la vez; cambiar de empresa los limpia.
- **Hecho cuando:** Ningún mensaje aparece en el chat equivocado.

## F3-07 · Panel lateral del manager

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F3-06
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CampaignManagerPanel.tsx` (nuevo)
  - `apps/web/src/workspaces/code-v1/components/CanonicalCodeChat.tsx`
- **Pasos:**
  1. Reutilizar `SidebarChat` dentro de Code.
  2. En móvil: pestañas Manager, Doc y Agentes.
- **Prueba:** Navegador a 360 px y en escritorio.
- **Hecho cuando:** Se recuerda la campaña abierta.

## F3-08 · Doc al lado del chat

- **Quién:** agente
- **Turno:** 11
- **Depende de:** F3-04, F3-07
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CampaignDoc.tsx` (nuevo)
  - `apps/web/src/api/codeCampaigns.ts` (nuevo)
- **Pasos:**
  1. Ver y editar el doc y las fichas, con errores en su sitio.
  2. Reutilizar el editor de bloques de `apps/web/src/product/editor`.
- **Prueba:** Editar, guardar y conflicto de versión.
- **Hecho cuando:** Un borrador sin guardar no se pierde.

## F3-09 · De la conversación al doc

- **Quién:** agente
- **Turno:** 12
- **Depende de:** F3-05, F3-08
- **Archivos:**
  - `apps/web/src/workspaces/code-v1/components/CampaignProposal.tsx` (nuevo)
- **Pasos:**
  1. Mostrar qué cambia antes de aplicar: fichas nuevas, editadas y quitadas.
  2. Aceptar todo o ficha a ficha.
- **Prueba:** Aceptar, rechazar y propuesta sobre doc ya cambiado.
- **Hecho cuando:** Siempre ves el cambio antes.

## F3-10 · Aprobar y guardar en GitHub

- **Quién:** agente
- **Turno:** 13
- **Depende de:** F1-11, F3-09
- **Archivos:**
  - `apps/server/src/engine/code-campaign-publish.ts` (nuevo)
  - `tests/code-campaign-publish.test.ts` (nuevo)
- **Pasos:**
  1. Al aprobar, guardar la versión exacta en la rama `campaign/<nombre>`, carpeta `docs/campaigns/<nombre>/`.
  2. Crear esa rama desde el commit base de la campaña.
- **Prueba:** Publicar, repetir y rama ya existente.
- **Hecho cuando:** El doc que leen los agentes es el que aprobaste.
