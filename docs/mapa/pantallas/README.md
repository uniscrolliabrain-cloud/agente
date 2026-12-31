# Mapa de pantallas

253 pantallas y ventanas de AgntiaPro, cada una con su número, su foto, cómo se llega y qué archivo la hace. Sirve para hablar de la interfaz sin perder tiempo buscando: «en la D03, quita esto».

## Cómo se usa

- **El responsable** manda una captura con círculos en **rojo** (no lo quiere) y en **verde** (así lo quiere), y su texto. El número sale en la foto.
- **Quien la recibe** busca ese número en [mapa.json](mapa.json). Ahí está cada botón con su texto, su clase CSS y su sitio exacto en la foto, para saber qué cae dentro de un círculo.
- El mapa orienta; no autoriza a cambiar nada. Manda la regla «Diseño: no se toca sin permiso» de [AGENTS.md](../../../AGENTS.md).

## Qué hay que saber

- Hecho el 31-12-2026 con el commit `6c2b20ce`, en una copia local, a tamaño de móvil (390 puntos de ancho).
- **Todos los datos son inventados**: personas, empresas, correos y teléfonos.
- Después de ese commit cambiaron El Mundo (N), Agntia Code (J14 a J17) y algo del juego. Ahí la app puede verse distinta.
- No están: el ordenador de mesa, algunas ventanas muy interiores, y las llamadas, las voces y los modelos en marcha, porque la copia no tenía sus llaves.
- **Los números no se cambian.** Una pantalla nueva coge el siguiente de su letra. Al rehacer una foto se guarda con el mismo nombre.
- Aquí no entra ninguna foto con datos de verdad: este repositorio es público.

## Zonas

- [A · Entrar y web pública](#a): Lo que se ve sin haber entrado, y las páginas que abre otra persona con un enlace.
- [B · Inicio, menú y buscar](#b): La pantalla de inicio y lo que se abre encima desde cualquier sitio.
- [C · Chat y llamadas](#c): La conversación con un agente y sus llamadas.
- [D · Mi espacio](#d): Drive, documentos, hojas, PDF y correo nuevo.
- [E · Mi empresa](#e): Las 22 aplicaciones de fichas: clientes, facturas, tienda y demás.
- [F · El trabajo](#f): Agenda, tareas, comunicación, cartera, equipo y analítica.
- [G · Archivos y conocimiento](#g): Archivos de la empresa, conocimiento y Patrimonio.
- [H · Apps, Elia y perfil](#h): El escritorio de iconos, los modelos de IA, Elia, el libro, formación y tu perfil.
- [J · Estudio y Agntia Code](#j): Las mesas de creación y el chat de programar.
- [K · Ajustes](#k): Lo que sale de la rueda de arriba a la derecha.
- [L · Mi Empresa (cuaderno)](#l): El cuaderno donde se escribe cómo es la empresa.
- [M · El juego](#m): Jugar, construir y las ventanas de las dos cortinas.
- [N · El Mundo](#n): El espacio de la familia, con Maya y Gonzo.
- [P · Observabilidad](#p): Los informes técnicos de lo que hacen los agentes.

<a id="a"></a>

## A · Entrar y web pública

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [A01](fotos/A01.webp) | Portada pública | app.agntiapro.com sin haber entrado | [landing/Landing.jsx](../../../apps/web/src/landing/Landing.jsx)<br>[landing/sitio.tsx](../../../apps/web/src/landing/sitio.tsx) |
| [A02](fotos/A02.webp) | Acceso | Portada pública › Acceso clientes | [components/login-v3/LoginV3.tsx](../../../apps/web/src/components/login-v3/LoginV3.tsx) |
| [A03](fotos/A03.webp) | Entrar con cuenta Agntia | Acceso clientes › Continuar con Agntia | [components/login-v3/AgntiaAccess.tsx](../../../apps/web/src/components/login-v3/AgntiaAccess.tsx) |
| [A04](fotos/A04.webp) | Entrar con contraseña | Acceso clientes › Entrar con contraseña | [components/login-v3/LoginV3.tsx](../../../apps/web/src/components/login-v3/LoginV3.tsx) |
| [A05](fotos/A05.webp) | Aviso de cookies: configurar | Al entrar por primera vez › Configurar | [components/CookieBanner.tsx](../../../apps/web/src/components/CookieBanner.tsx) |
| [A06](fotos/A06.webp) | Menú de la portada | El menú | [landing/Landing.jsx](../../../apps/web/src/landing/Landing.jsx) |
| [A07](fotos/A07.webp) | Página legal | Abajo del todo en la portada pública | [components/legal/LegalV1.tsx](../../../apps/web/src/components/legal/LegalV1.tsx) |
| [A08](fotos/A08.webp) | Página que ve tu cliente (portal) | Con el enlace que das a un cliente desde Portal | [portal/Portal.tsx](../../../apps/web/src/portal/Portal.tsx) |
| [A09](fotos/A09.webp) | Nácar y Aérea | El juego › Aplicaciones › Nácar | página aparte: /nacar |
| [A10](fotos/A10.webp) | Regalo: entrada con la invitación | Con el enlace de invitación (Ajustes › Regalo para mi hijo) | [gift/GiftEntry.tsx](../../../apps/web/src/gift/GiftEntry.tsx) |

<a id="b"></a>

## B · Inicio, menú y buscar

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [B01](fotos/B01.webp) | Centro de mando (Inicio) | Al abrir la aplicación, o Barra de abajo › Inicio | [workspaces/command-center-spatial/CommandCenterSpatial.tsx](../../../apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx) |
| [B02](fotos/B02.webp) | Menú lateral | El menú | [components/SidebarV2.tsx](../../../apps/web/src/components/SidebarV2.tsx) |
| [B03](fotos/B03.webp) | Menú lateral, segunda mitad | El menú › baja la lista | [components/SidebarV2.tsx](../../../apps/web/src/components/SidebarV2.tsx) |
| [B04](fotos/B04.webp) | Acciones de un chat en el menú | El menú › los tres puntos de un chat | [components/SidebarThreads.tsx](../../../apps/web/src/components/SidebarThreads.tsx) |
| [B05](fotos/B05.webp) | Buscar en toda la app | El menú › Buscar | [components/CommandPalette.tsx](../../../apps/web/src/components/CommandPalette.tsx) |
| [B06](fotos/B06.webp) | Buscar, con resultados | El menú › Buscar › escribe «factura» | [components/CommandPalette.tsx](../../../apps/web/src/components/CommandPalette.tsx) |
| [B07](fotos/B07.webp) | Chat rápido (hoja que sube) | El logo de abajo | [components/MobileChatSheet.tsx](../../../apps/web/src/components/MobileChatSheet.tsx) |
| [B08](fotos/B08.webp) | Grabar conocimiento (cámara)<br>La imagen verde es una cámara de prueba. | Grabar conocimiento | [components/KnowledgeCamera.tsx](../../../apps/web/src/components/KnowledgeCamera.tsx) |
| [B09](fotos/B09.webp) | Revisar y decidir<br>Con un trabajo de verdad, aquí salen lo que propone el agente y los botones para decidir. | Revisar y decidir | [components/ApprovalModal.tsx](../../../apps/web/src/components/ApprovalModal.tsx) |
| [B10](fotos/B10.webp) | Detalle de una tarea | Ver la tarea completa | [components/TaskDetailModal.tsx](../../../apps/web/src/components/TaskDetailModal.tsx) |
| [B11](fotos/B11.webp) | Inicio: ficha «Para ti» | La ficha «Para ti» | [workspaces/command-center-spatial/CommandCenterSpatial.tsx](../../../apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx) |
| [B12](fotos/B12.webp) | Pantalla partida en dos | El menú › arrastra Agenda a la pantalla | [components/SidebarV2.tsx](../../../apps/web/src/components/SidebarV2.tsx) |
| [B13](fotos/B13.webp) | Inicio en modo oscuro | Rueda de Ajustes › la luna | [workspaces/command-center-spatial/CommandCenterSpatial.tsx](../../../apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx) |

<a id="c"></a>

## C · Chat y llamadas

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [C01](fotos/C01.webp) | Chat vacío<br>El nombre es el del último agente con quien hablaste. | Barra de abajo › el logo | [components/ChatPanel.tsx](../../../apps/web/src/components/ChatPanel.tsx)<br>[components/ComposerKeys.tsx](../../../apps/web/src/components/ComposerKeys.tsx) |
| [C02](fotos/C02.webp) | Chat con conversación | El menú › un chat de la lista | [components/ChatPanel.tsx](../../../apps/web/src/components/ChatPanel.tsx)<br>[components/chat/ResponseActions.tsx](../../../apps/web/src/components/chat/ResponseActions.tsx)<br>[components/ComposerKeys.tsx](../../../apps/web/src/components/ComposerKeys.tsx) |
| [C04](fotos/C04.webp) | Chat: escribiendo | El menú › un chat de la lista › escribe «Prepara el recordatorio» | [components/ComposerKeys.tsx](../../../apps/web/src/components/ComposerKeys.tsx)<br>[components/chat-ux-v2/ChatComposerUX.tsx](../../../apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx) |
| [C05](fotos/C05.webp) | Micrófono mantenido: teléfono y cámara | El menú › un chat de la lista › mantén pulsado el micrófono | [components/ComposerKeys.tsx](../../../apps/web/src/components/ComposerKeys.tsx) |
| [C06](fotos/C06.webp) | Chat: opciones de una respuesta | El menú › un chat de la lista › el lápiz de una respuesta | [components/chat/InlineResponseEditor.tsx](../../../apps/web/src/components/chat/InlineResponseEditor.tsx)<br>[components/chat/ResponseActions.tsx](../../../apps/web/src/components/chat/ResponseActions.tsx) |
| [C07](fotos/C07.webp) | Llamada de voz<br>En la copia no hay voz: en tu móvil sale la llamada en marcha. | El menú › un chat de la lista › mantén pulsado el micrófono › el teléfono | [components/LiveCall.tsx](../../../apps/web/src/components/LiveCall.tsx) |
| [C08](fotos/C08.webp) | Videollamada<br>En la copia no hay voz ni cara: en tu móvil sale la videollamada en marcha. | El menú › un chat de la lista › mantén pulsado el micrófono › mantén pulsado el teléfono › el botón de videollamada | [components/LiveCall.tsx](../../../apps/web/src/components/LiveCall.tsx) |

<a id="d"></a>

## D · Mi espacio

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [D01](fotos/D01.webp) | Drive | Menú › Drive | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D02](fotos/D02.webp) | Drive: añadir | Menú › Drive › el botón redondo + | [workspaces/piel-v1/Acciones.tsx](../../../apps/web/src/workspaces/piel-v1/Acciones.tsx)<br>[workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D03](fotos/D03.webp) | Drive: opciones de un archivo | Menú › Drive › los tres puntos de un archivo | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D04](fotos/D04.webp) | Drive: compartir | Menú › Drive › los tres puntos de un archivo › Compartir | [workspaces/drive-v1/hojas.tsx](../../../apps/web/src/workspaces/drive-v1/hojas.tsx) |
| [D05](fotos/D05.webp) | Drive: mover | Menú › Drive › los tres puntos de un archivo › Mover | [workspaces/drive-v1/hojas.tsx](../../../apps/web/src/workspaces/drive-v1/hojas.tsx) |
| [D06](fotos/D06.webp) | Drive: versiones | Menú › Drive › los tres puntos de un archivo › Versiones | [workspaces/drive-v1/Versiones.tsx](../../../apps/web/src/workspaces/drive-v1/Versiones.tsx) |
| [D07](fotos/D07.webp) | Drive: editar, desde el botón redondo | Menú › Drive › desliza el botón redondo + y tócalo | [workspaces/piel-v1/Acciones.tsx](../../../apps/web/src/workspaces/piel-v1/Acciones.tsx)<br>[workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D08](fotos/D08.webp) | Drive: papelera | Menú › Drive › Papelera | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D09](fotos/D09.webp) | Drive: una foto abierta | Menú › Drive › Escaparate.webp | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D10](fotos/D10.webp) | Documentos | Menú › Documentos | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D11](fotos/D11.webp) | Un documento abierto | Menú › Documentos › Propuesta de la terraza | [workspaces/drive-v1/Documento.tsx](../../../apps/web/src/workspaces/drive-v1/Documento.tsx) |
| [D12](fotos/D12.webp) | Documento: opciones | Menú › Documentos › Propuesta de la terraza › los tres puntos | [workspaces/drive-v1/Documento.tsx](../../../apps/web/src/workspaces/drive-v1/Documento.tsx) |
| [D13](fotos/D13.webp) | Documento: comentarios | Menú › Documentos › Propuesta de la terraza › los tres puntos › Comentarios | [workspaces/drive-v1/Documento.tsx](../../../apps/web/src/workspaces/drive-v1/Documento.tsx) |
| [D14](fotos/D14.webp) | Hojas de cálculo | Menú › Hojas de cálculo | [workspaces/hojas-v1/SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) |
| [D15](fotos/D15.webp) | Hojas: lista de hojas | Menú › Hojas de cálculo › el nombre de la hoja | [workspaces/hojas-v1/SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) |
| [D16](fotos/D16.webp) | Hojas: compartir | Menú › Hojas de cálculo › Compartir | [workspaces/hojas-v1/SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) |
| [D17](fotos/D17.webp) | Hojas: gráfica | Menú › Hojas de cálculo › Gráfica | [workspaces/hojas-v1/SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) |
| [D18](fotos/D18.webp) | Hojas: filtrar | Menú › Hojas de cálculo › Filtrar | [workspaces/hojas-v1/SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) |
| [D19](fotos/D19.webp) | PDF | Menú › PDF | [workspaces/drive-v1/Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) |
| [D20](fotos/D20.webp) | Un PDF abierto | Menú › PDF › Contrato de colaboración | [workspaces/drive-v1/LectorPdf.tsx](../../../apps/web/src/workspaces/drive-v1/LectorPdf.tsx) |
| [D21](fotos/D21.webp) | PDF: firmar | Menú › PDF › Contrato de colaboración › Firmar | [workspaces/drive-v1/Firma.tsx](../../../apps/web/src/workspaces/drive-v1/Firma.tsx) |
| [D22](fotos/D22.webp) | Nuevo correo | Menú › Nuevo correo | [workspaces/correo-v1/ComposeWorkspace.tsx](../../../apps/web/src/workspaces/correo-v1/ComposeWorkspace.tsx) |
| [D23](fotos/D23.webp) | Correo: elegir desde qué dirección | Menú › Nuevo correo › la dirección «De» | [workspaces/correo-v1/ComposeWorkspace.tsx](../../../apps/web/src/workspaces/correo-v1/ComposeWorkspace.tsx) |
| [D24](fotos/D24.webp) | Correo: tono | Menú › Nuevo correo › Tono | [workspaces/correo-v1/ComposeWorkspace.tsx](../../../apps/web/src/workspaces/correo-v1/ComposeWorkspace.tsx) |
| [D25](fotos/D25.webp) | Correo: ajustes | Menú › Nuevo correo › Ajustes del correo | [workspaces/correo-v1/ComposeWorkspace.tsx](../../../apps/web/src/workspaces/correo-v1/ComposeWorkspace.tsx) |

<a id="e"></a>

## E · Mi empresa

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [E01](fotos/E01.webp) | Clientes | Menú › Clientes | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E02](fotos/E02.webp) | Compras | Menú › Compras | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E03](fotos/E03.webp) | Gastos | Menú › Gastos | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/VistasDinero.tsx](../../../apps/web/src/workspaces/fichas-v1/VistasDinero.tsx) |
| [E04](fotos/E04.webp) | Inventario | Menú › Inventario | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E05](fotos/E05.webp) | Contratos | Menú › Contratos | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E06](fotos/E06.webp) | Personal | Menú › Personal | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E07](fotos/E07.webp) | Facturas | Apps › Facturas | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/VistasDinero.tsx](../../../apps/web/src/workspaces/fichas-v1/VistasDinero.tsx) |
| [E08](fotos/E08.webp) | Tesorería | Apps › Tesorería | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/VistasDinero.tsx](../../../apps/web/src/workspaces/fichas-v1/VistasDinero.tsx) |
| [E09](fotos/E09.webp) | Cobros | Apps › Cobros | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/VistasDinero.tsx](../../../apps/web/src/workspaces/fichas-v1/VistasDinero.tsx) |
| [E10](fotos/E10.webp) | Tienda | Apps › Tienda | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E11](fotos/E11.webp) | Atención | Apps › Atención | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E12](fotos/E12.webp) | Posventa | Apps › Posventa | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E13](fotos/E13.webp) | Portal | Apps › Portal | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E14](fotos/E14.webp) | Diseño | Apps › Diseño | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E15](fotos/E15.webp) | Redes | Apps › Redes | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E16](fotos/E16.webp) | Objetivos | Apps › Objetivos | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E17](fotos/E17.webp) | Selección | Apps › Selección | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E18](fotos/E18.webp) | Automatizaciones | Apps › Automático | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E19](fotos/E19.webp) | Procedimientos | Apps › Procesos | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E20](fotos/E20.webp) | Mantenimiento | Apps › Mantener | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E21](fotos/E21.webp) | Producción | Apps › Producción | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E22](fotos/E22.webp) | Cumplimiento | Apps › Normas | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx)<br>[workspaces/fichas-v1/Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) |
| [E23](fotos/E23.webp) | Una ficha abierta (cliente) | Menú › Clientes › una ficha | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) |
| [E24](fotos/E24.webp) | Añadir una ficha (cliente) | Menú › Clientes › el botón redondo + | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) |
| [E25](fotos/E25.webp) | La misma aplicación vista como lista | Menú › Clientes › Ver como lista | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) |
| [E26](fotos/E26.webp) | Una factura abierta | Apps › Facturas › una factura | [workspaces/fichas-v1/Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) |

<a id="f"></a>

## F · El trabajo

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [F01](fotos/F01.webp) | Agenda | Menú › Agenda | [workspaces/agenda-v1/AgendaWorkspace.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx) |
| [F02](fotos/F02.webp) | Agenda: añadir tarea | Menú › Agenda › Añadir tarea | [workspaces/agenda-v1/AgendaSheet.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaSheet.tsx) |
| [F03](fotos/F03.webp) | Agenda: pendientes | Menú › Agenda › Pendientes | [workspaces/agenda-v1/AgendaWorkspace.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx) |
| [F04](fotos/F04.webp) | Agenda: tu tablero | Menú › Agenda › Tú | [workspaces/agenda-v1/AgendaWorkspace.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx) |
| [F05](fotos/F05.webp) | Agenda: un agente | Menú › Agenda › Marcos | [workspaces/agenda-v1/AgendaWorkspace.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx) |
| [F07](fotos/F07.webp) | Tareas | Menú › Tareas | [workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx)<br>[workspaces/tasks-automations-v1/LiveTaskBoard.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/LiveTaskBoard.tsx) |
| [F08](fotos/F08.webp) | Tareas: calendario | Menú › Tareas › Calendario | [workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx)<br>[workspaces/tasks-automations-v1/LiveTaskBoard.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/LiveTaskBoard.tsx) |
| [F09](fotos/F09.webp) | Tareas: lo que saben hacer | Menú › Tareas › Lo que saben hacer | [product/procedures/ProcedureLibrary.tsx](../../../apps/web/src/product/procedures/ProcedureLibrary.tsx) |
| [F10](fotos/F10.webp) | Un procedimiento abierto | Menú › Tareas › Lo que saben hacer › Briefing del día | [product/procedures/ProcedureLibrary.tsx](../../../apps/web/src/product/procedures/ProcedureLibrary.tsx) |
| [F11](fotos/F11.webp) | Comunicación: correo | Menú › Comunicación | [workspaces/comunicacion-v1/Mail.tsx](../../../apps/web/src/workspaces/comunicacion-v1/Mail.tsx) |
| [F12](fotos/F12.webp) | Un correo abierto | Menú › Comunicación › un correo | [workspaces/comunicacion-v1/MailThread.tsx](../../../apps/web/src/workspaces/comunicacion-v1/MailThread.tsx) |
| [F13](fotos/F13.webp) | Correo: más acciones | Menú › Comunicación › un correo › Más acciones | [workspaces/comunicacion-v1/MailThread.tsx](../../../apps/web/src/workspaces/comunicacion-v1/MailThread.tsx) |
| [F14](fotos/F14.webp) | Correo: buzones | Menú › Comunicación › Buzones | [workspaces/comunicacion-v1/Mail.tsx](../../../apps/web/src/workspaces/comunicacion-v1/Mail.tsx) |
| [F15](fotos/F15.webp) | Comunicación: WhatsApp | Menú › Comunicación › WhatsApp | [workspaces/comunicacion-v1/WhatsApp.tsx](../../../apps/web/src/workspaces/comunicacion-v1/WhatsApp.tsx) |
| [F16](fotos/F16.webp) | Comunicación: teléfono<br>Sale así mientras no haya teléfono conectado. | Menú › Comunicación › Teléfono | [workspaces/comunicacion-v1/Comunicacion.tsx](../../../apps/web/src/workspaces/comunicacion-v1/Comunicacion.tsx) |
| [F17](fotos/F17.webp) | Cartera (Proyectos) | Menú › Cartera | [workspaces/cartera-v1/LivePortfolio.tsx](../../../apps/web/src/workspaces/cartera-v1/LivePortfolio.tsx) |
| [F18](fotos/F18.webp) | Un proyecto abierto | Menú › Cartera › Terraza del Hotel | [workspaces/cartera-v1/LivePortfolio.tsx](../../../apps/web/src/workspaces/cartera-v1/LivePortfolio.tsx) |
| [F19](fotos/F19.webp) | Cartera: oportunidades | Menú › Cartera › Oportunidades | [workspaces/cartera-v1/LeadShelf.tsx](../../../apps/web/src/workspaces/cartera-v1/LeadShelf.tsx) |
| [F20](fotos/F20.webp) | Cartera: proyecto nuevo | Menú › Cartera › el botón redondo + | [workspaces/cartera-v1/LivePortfolio.tsx](../../../apps/web/src/workspaces/cartera-v1/LivePortfolio.tsx) |
| [F21](fotos/F21.webp) | Equipo | Menú › Equipo | [product/company/TeamDirectory.tsx](../../../apps/web/src/product/company/TeamDirectory.tsx) |
| [F22](fotos/F22.webp) | Ficha de un profesional | Menú › Equipo › Marcos | [workspaces/agenda-v1/ProfessionalSheet.tsx](../../../apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx) |
| [F23](fotos/F23.webp) | Analítica | Menú › Analítica | [workspaces/analytics-v1/RealAnalytics.tsx](../../../apps/web/src/workspaces/analytics-v1/RealAnalytics.tsx) |

<a id="g"></a>

## G · Archivos y conocimiento

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [G01](fotos/G01.webp) | Archivos de la empresa | Menú › Archivos de la empresa | [workspaces/documents-explorer/LiveDocumentsExplorer.tsx](../../../apps/web/src/workspaces/documents-explorer/LiveDocumentsExplorer.tsx) |
| [G02](fotos/G02.webp) | Un archivo abierto | Menú › Archivos de la empresa › campaign.webp | [workspaces/documents-explorer/LiveDocumentsExplorer.tsx](../../../apps/web/src/workspaces/documents-explorer/LiveDocumentsExplorer.tsx) |
| [G03](fotos/G03.webp) | Archivos: papelera | Menú › Archivos de la empresa › Papelera | [workspaces/documents-explorer/LiveDocumentsExplorer.tsx](../../../apps/web/src/workspaces/documents-explorer/LiveDocumentsExplorer.tsx) |
| [G04](fotos/G04.webp) | Conocimiento: lo que sabe tu equipo<br>Está vacía en la copia; en la tuya salen tus datos. | Menú › Conocimiento | [workspaces/knowledge-v1/RealKnowledge.tsx](../../../apps/web/src/workspaces/knowledge-v1/RealKnowledge.tsx) |
| [G05](fotos/G05.webp) | Conocimiento: fotos y vídeos | Menú › Conocimiento › Fotos y vídeos | [workspaces/knowledge-v1/Mediateca.tsx](../../../apps/web/src/workspaces/knowledge-v1/Mediateca.tsx) |
| [G06](fotos/G06.webp) | Conocimiento: una foto abierta | Menú › Conocimiento › Fotos y vídeos › Campaña de primavera | [workspaces/knowledge-v1/Mediateca.tsx](../../../apps/web/src/workspaces/knowledge-v1/Mediateca.tsx) |
| [G07](fotos/G07.webp) | Conocimiento: buscar en todo<br>Vacía hasta que escribes algo. | Menú › Conocimiento › Buscar en todo | [workspaces/knowledge-v1/BuscadorTodo.tsx](../../../apps/web/src/workspaces/knowledge-v1/BuscadorTodo.tsx) |
| [G08](fotos/G08.webp) | Patrimonio | Apps › Patrimonio | [workspaces/patrimonio-v1/Patrimonio.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Patrimonio.tsx) |
| [G09](fotos/G09.webp) | Patrimonio: archivos | Apps › Patrimonio › Archivos | [workspaces/patrimonio-v1/Archivos.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Archivos.tsx) |
| [G10](fotos/G10.webp) | Patrimonio: colecciones | Apps › Patrimonio › Colecciones | [workspaces/patrimonio-v1/Patrimonio.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Patrimonio.tsx) |
| [G12](fotos/G12.webp) | Patrimonio: historial | Apps › Patrimonio › Historial | [workspaces/patrimonio-v1/Patrimonio.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Patrimonio.tsx) |
| [G13](fotos/G13.webp) | Patrimonio: Neo<br>Está vacía en la copia: Neo necesita fichas escritas. | Apps › Patrimonio › Neo | [workspaces/patrimonio-v1/Neo.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Neo.tsx) |
| [G14](fotos/G14.webp) | Patrimonio: siete versiones | Apps › Patrimonio › Siete versiones | [workspaces/patrimonio-v1/Patrimonio.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Patrimonio.tsx)<br>[workspaces/patrimonio-v1/Taller.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Taller.tsx) |
| [G15](fotos/G15.webp) | Patrimonio: sala | Apps › Patrimonio › Sala | [workspaces/patrimonio-v1/Sala.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Sala.tsx) |
| [G16](fotos/G16.webp) | Patrimonio: opciones de un archivo | Apps › Patrimonio › Reunión de ventas | [workspaces/patrimonio-v1/piezas.tsx](../../../apps/web/src/workspaces/patrimonio-v1/piezas.tsx) |
| [G17](fotos/G17.webp) | Patrimonio: permisos de los agentes | Apps › Patrimonio › Reunión de ventas › Permisos de los agentes | [workspaces/permisos-v1/Permisos.tsx](../../../apps/web/src/workspaces/permisos-v1/Permisos.tsx) |
| [G18](fotos/G18.webp) | Patrimonio: ficha de un archivo | Apps › Patrimonio › Reunión de ventas › Ficha | [workspaces/patrimonio-v1/EditarFicha.tsx](../../../apps/web/src/workspaces/patrimonio-v1/EditarFicha.tsx) |

<a id="h"></a>

## H · Apps, Elia y perfil

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [H01](fotos/H01.webp) | Apps, primera página | Barra de abajo › Apps | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H02](fotos/H02.webp) | Apps, segunda página | Barra de abajo › Apps › desliza a la segunda página | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H03](fotos/H03.webp) | Apps: una carpeta | Barra de abajo › Apps › Carpeta Dinero | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H04](fotos/H04.webp) | Apps: carpeta Modelos IA | Barra de abajo › Apps › Carpeta Modelos IA | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H05](fotos/H05.webp) | Apps: buscador | Barra de abajo › Apps › Buscar | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H06](fotos/H06.webp) | Apps: ordenar | Barra de abajo › Apps › mantén pulsado un icono | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H07](fotos/H07.webp) | Un modelo de IA (Claude)<br>En la copia no hay llave del modelo; en la tuya sale el chat. | Apps › Claude | [workspaces/modelos-v1/Modelo.tsx](../../../apps/web/src/workspaces/modelos-v1/Modelo.tsx) |
| [H08](fotos/H08.webp) | Modelo de IA: tus chats | Apps › Claude › Tus chats | [workspaces/modelos-v1/Hojas.tsx](../../../apps/web/src/workspaces/modelos-v1/Hojas.tsx) |
| [H09](fotos/H09.webp) | Modelo de IA: ajustes<br>En la copia falta la llave del modelo. | Apps › Claude › Ajustes | [workspaces/modelos-v1/Hojas.tsx](../../../apps/web/src/workspaces/modelos-v1/Hojas.tsx) |
| [H10](fotos/H10.webp) | Elia<br>En la copia Elia está dormida; en la tuya contesta. | Menú › Elia | [workspaces/elia-v1/Elia.tsx](../../../apps/web/src/workspaces/elia-v1/Elia.tsx) |
| [H11](fotos/H11.webp) | Elia: recuerdos | Menú › Elia › Recuerdos | [workspaces/elia-v1/Elia.tsx](../../../apps/web/src/workspaces/elia-v1/Elia.tsx) |
| [H12](fotos/H12.webp) | El libro | Apps › El libro | [workspaces/libro-v1/Libro.tsx](../../../apps/web/src/workspaces/libro-v1/Libro.tsx) |
| [H13](fotos/H13.webp) | El libro: una parte | Apps › El libro › Las aplicaciones | [workspaces/libro-v1/Libro.tsx](../../../apps/web/src/workspaces/libro-v1/Libro.tsx) |
| [H14](fotos/H14.webp) | El libro: una página | Apps › El libro › Tus agentes › LAIA | [workspaces/libro-v1/Libro.tsx](../../../apps/web/src/workspaces/libro-v1/Libro.tsx) |
| [H15](fotos/H15.webp) | Formación | Menú › Formación | [workspaces/formation-v4/FormationV4Workspace.tsx](../../../apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx) |
| [H16](fotos/H16.webp) | Formación: una lección | Menú › Formación › Descubrir la lección | [workspaces/formation-v4/FormationV4Workspace.tsx](../../../apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx) |
| [H17](fotos/H17.webp) | Formación: buscar | Menú › Formación › Buscar | [workspaces/formation-v4/FormationV4Workspace.tsx](../../../apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx) |
| [H18](fotos/H18.webp) | Mi perfil | Menú › Perfil y cuenta | [workspaces/perfil-v1/Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) |
| [H19](fotos/H19.webp) | Perfil: editar | Menú › Perfil y cuenta › Editar tu perfil | [workspaces/perfil-v1/Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) |
| [H20](fotos/H20.webp) | Perfil: muro | Menú › Perfil y cuenta › Muro | [workspaces/perfil-v1/Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) |
| [H21](fotos/H21.webp) | Perfil: memoria | Menú › Perfil y cuenta › Memoria | [workspaces/perfil-v1/Memoria.tsx](../../../apps/web/src/workspaces/perfil-v1/Memoria.tsx) |
| [H22](fotos/H22.webp) | Perfil: personas | Menú › Perfil y cuenta › Personas | [workspaces/perfil-v1/Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) |
| [H23](fotos/H23.webp) | Perfil: mi cuenta | Menú › Perfil y cuenta › Mi cuenta | [workspaces/perfil-v1/Cuenta.tsx](../../../apps/web/src/workspaces/perfil-v1/Cuenta.tsx) |
| [H24](fotos/H24.webp) | Apps: carpeta Atender | Barra de abajo › Apps › Carpeta Atender | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H25](fotos/H25.webp) | Apps: carpeta Crecer | Barra de abajo › Apps › Carpeta Crecer | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |
| [H26](fotos/H26.webp) | Apps: carpeta Operar | Barra de abajo › Apps › Carpeta Operar | [workspaces/escritorio-v1/Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx)<br>[workspaces/escritorio-v1/catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) |

<a id="j"></a>

## J · Estudio y Agntia Code

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [J01](fotos/J01.webp) | Estudio<br>«Navegador» sale en preparación y no se abre. | Menú › Estudio | [workspaces/estudio-v1/Estudio.tsx](../../../apps/web/src/workspaces/estudio-v1/Estudio.tsx) |
| [J03](fotos/J03.webp) | Estudio: Motion | Menú › Estudio › Motion | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J04](fotos/J04.webp) | Estudio: Visor 3D | Menú › Estudio › Visor 3D | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J05](fotos/J05.webp) | Estudio: Personajes | Menú › Estudio › Personajes | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J06](fotos/J06.webp) | Estudio: Imagen | Menú › Estudio › Imagen | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J07](fotos/J07.webp) | Estudio: Música | Menú › Estudio › Música | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J08](fotos/J08.webp) | Estudio: Webs | Menú › Estudio › Webs | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J09](fotos/J09.webp) | Estudio: Guion | Menú › Estudio › Guion | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J10](fotos/J10.webp) | Estudio: Pizarra | Menú › Estudio › Pizarra | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J11](fotos/J11.webp) | Estudio: Sonido y voces | Menú › Estudio › Sonido y voces | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J12](fotos/J12.webp) | Estudio: Kit de marca | Menú › Estudio › Kit de marca | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J13](fotos/J13.webp) | Estudio: Nodos | Menú › Estudio › Nodos | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx)<br>[workspaces/code-v1/estudio/mesas](../../../apps/web/src/workspaces/code-v1/estudio/mesas) |
| [J14](fotos/J14.webp) | Agntia Code | Ajustes (la rueda de arriba) › Agntia Code | [workspaces/code-v1/components/CodeChatShell.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx)<br>[workspaces/code-v1/components/CodeComposer.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeComposer.tsx) |
| [J15](fotos/J15.webp) | Agntia Code: menú | Ajustes (la rueda de arriba) › Agntia Code › Alternar menú | [workspaces/code-v1/components/CodeChatShell.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeChatShell.tsx) |
| [J16](fotos/J16.webp) | Agntia Code: añadir | Ajustes (la rueda de arriba) › Agntia Code › Añadir | [workspaces/code-v1/components/CodeComposer.tsx](../../../apps/web/src/workspaces/code-v1/components/CodeComposer.tsx) |
| [J17](fotos/J17.webp) | Agntia Code: configuración | Ajustes (la rueda de arriba) › Agntia Code › Configuración | [workspaces/code-v1/components/CodePermissions.tsx](../../../apps/web/src/workspaces/code-v1/components/CodePermissions.tsx) |
| [J18](fotos/J18.webp) | Estudio: mediateca | Menú › Estudio › Imagen › Mediateca | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx) |
| [J19](fotos/J19.webp) | Estudio: trabajos<br>Vacía hasta que exportas algo. | Menú › Estudio › Imagen › Trabajos | [workspaces/code-v1/estudio/EstudioPanel.tsx](../../../apps/web/src/workspaces/code-v1/estudio/EstudioPanel.tsx) |
| [J20](fotos/J20.webp) | Estudio: control | Menú › Estudio › Imagen › Control | [workspaces/code-v1/estudio/Control.tsx](../../../apps/web/src/workspaces/code-v1/estudio/Control.tsx) |

<a id="k"></a>

## K · Ajustes

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [K01](fotos/K01.webp) | Ajustes | Ajustes (la rueda de arriba) | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K02](fotos/K02.webp) | Ajustes: Mi cuenta | Ajustes (la rueda de arriba) › Mi cuenta | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K03](fotos/K03.webp) | Ajustes: Google<br>El aviso rojo es de la copia, que no tiene Google. | Ajustes (la rueda de arriba) › Google | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K04](fotos/K04.webp) | Ajustes: GitHub<br>El aviso rojo es de la copia, que no tiene GitHub. | Ajustes (la rueda de arriba) › GitHub | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K05](fotos/K05.webp) | Ajustes: Asistente | Ajustes (la rueda de arriba) › Asistente | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K06](fotos/K06.webp) | Ajustes: Modelos | Ajustes (la rueda de arriba) › Modelos | [components/ModelsPage.tsx](../../../apps/web/src/components/ModelsPage.tsx) |
| [K07](fotos/K07.webp) | Ajustes: Voces y caras<br>El aviso rojo es de la copia, que no tiene voces. | Ajustes (la rueda de arriba) › Voces y caras | [components/CallFacesPage.tsx](../../../apps/web/src/components/CallFacesPage.tsx) |
| [K08](fotos/K08.webp) | Ajustes: Regalo para mi hijo | Ajustes (la rueda de arriba) › Regalo para mi hijo | [gift/GiftSettings.tsx](../../../apps/web/src/gift/GiftSettings.tsx) |
| [K09](fotos/K09.webp) | Ajustes: Espacio de juegos | Ajustes (la rueda de arriba) › Espacio de juegos | [components/JuegoSettings.tsx](../../../apps/web/src/components/JuegoSettings.tsx) |
| [K10](fotos/K10.webp) | Ajustes: Instalar la app | Ajustes (la rueda de arriba) › Instalar la app | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [K11](fotos/K11.webp) | Ajustes: Marca de empresa | Ajustes (la rueda de arriba) › Marca de empresa | [components/CompanyBrandSettings.tsx](../../../apps/web/src/components/CompanyBrandSettings.tsx) |
| [K12](fotos/K12.webp) | Probar voces en directo<br>El aviso rojo es de la copia, que no tiene voces. | Ajustes (la rueda de arriba) › Probar voces en directo | [voces/Voces.tsx](../../../apps/web/src/voces/Voces.tsx) |

<a id="l"></a>

## L · Mi Empresa (cuaderno)

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [L01](fotos/L01.webp) | Mi Empresa (cuaderno) | Ajustes (la rueda de arriba) › Mi Empresa | [workspaces/company-v2/NotebookCanvas.tsx](../../../apps/web/src/workspaces/company-v2/NotebookCanvas.tsx)<br>[workspaces/company-v2/CompanyNotebook.tsx](../../../apps/web/src/workspaces/company-v2/CompanyNotebook.tsx) |
| [L02](fotos/L02.webp) | Mi Empresa: menú<br>Identidad, Objetivos, Relaciones y Equipo usan la misma pantalla que L01, con otras preguntas. | Ajustes (la rueda de arriba) › Mi Empresa › el menú | [workspaces/company-v2/CompanyNotebook.tsx](../../../apps/web/src/workspaces/company-v2/CompanyNotebook.tsx) |
| [L03](fotos/L03.webp) | Mi Empresa: añadir bloque | Ajustes (la rueda de arriba) › Mi Empresa › Añadir bloque | [workspaces/company-v2/CompanyNotebook.tsx](../../../apps/web/src/workspaces/company-v2/CompanyNotebook.tsx)<br>[workspaces/company-v2/NotebookCanvas.tsx](../../../apps/web/src/workspaces/company-v2/NotebookCanvas.tsx) |

<a id="m"></a>

## M · El juego

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [M01](fotos/M01.webp) | El juego: construir<br>También se llega desde el menú de AgntiaPro, en Gaming. En la copia faltan algunas piezas del mundo. | En El Mundo: Jugar | [workspaces/world-studio-v1/WorldStudioWorkspace.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldStudioWorkspace.tsx) |
| [M02](fotos/M02.webp) | El juego: jugar<br>En la rueda se ven botones sin dibujo. Pasa también en el código de verdad: es un fallo, no de la copia. | En El Mundo: Jugar › el botón dorado ▸ | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx)<br>[workspaces/world-studio-v1/live/Cortinas.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Cortinas.tsx) |
| [M03](fotos/M03.webp) | El juego: aplicaciones<br>Los iconos en blanco son el mismo fallo de dibujo que en M02. | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) | [workspaces/world-studio-v1/live/Lanzador.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Lanzador.tsx)<br>[workspaces/world-studio-v1/live/Cortinas.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Cortinas.tsx) |
| [M04](fotos/M04.webp) | El juego tumbado, con las aplicaciones<br>Con el móvil tumbado. | En El Mundo: Jugar › el botón dorado ▸ | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx)<br>[workspaces/world-studio-v1/live/Cortinas.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Cortinas.tsx) |
| [M05](fotos/M05.webp) | El juego: la charla (cortina izquierda) | En El Mundo: Jugar › el botón dorado ▸ › el botón Charla (rueda izquierda) | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M06](fotos/M06.webp) | El juego: Mapa | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Mapa | [workspaces/world-studio-v1/live/campus/MapaCampus.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/campus/MapaCampus.tsx) |
| [M07](fotos/M07.webp) | El juego: Criaturas | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Criaturas | [workspaces/world-studio-v1/live/campus/MandosCriatura.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/campus/MandosCriatura.tsx) |
| [M08](fotos/M08.webp) | El juego: Misiones | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Misiones | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M09](fotos/M09.webp) | El juego: Bosque | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Bosque | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M10](fotos/M10.webp) | El juego: Juntos | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Juntos | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M11](fotos/M11.webp) | El juego: Mastermind | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Mastermind | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M12](fotos/M12.webp) | El juego: Sonido | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Sonido | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M13](fotos/M13.webp) | El juego: Mi vida | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Mi vida | [workspaces/world-studio-v1/live/VidaPanel.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/VidaPanel.tsx) |
| [M14](fotos/M14.webp) | El juego: Personajes | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Personajes | [workspaces/world-studio-v1/live/FichaPersonaje.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/FichaPersonaje.tsx) |
| [M15](fotos/M15.webp) | El juego: Rodaje | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Rodaje | [workspaces/world-studio-v1/live/RodajePanel.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/RodajePanel.tsx) |
| [M16](fotos/M16.webp) | El juego: Mesa DJ | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Mesa DJ | [dj/MesaDJ.tsx](../../../apps/web/src/dj/MesaDJ.tsx) |
| [M17](fotos/M17.webp) | El juego: Biblioteca | En El Mundo: Jugar › el botón dorado ▸ › el botón Aplicaciones (rueda derecha) › Biblioteca | [cultura/Cultura.tsx](../../../apps/web/src/cultura/Cultura.tsx) |
| [M18](fotos/M18.webp) | El juego: qué hace un botón (subir el dedo) | En El Mundo: Jugar › el botón dorado ▸ › mantén un botón de la rueda y sube el dedo | [workspaces/world-studio-v1/MorphingToolButton.tsx](../../../apps/web/src/workspaces/world-studio-v1/MorphingToolButton.tsx) |
| [M19](fotos/M19.webp) | El juego: solo el juego, sin botones | En El Mundo: Jugar › el botón dorado ▸ › Solo el juego | [workspaces/world-studio-v1/live/GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) |
| [M20](fotos/M20.webp) | Construir: menú de piezas | En El Mundo: Jugar › Abrir el menú de construcción | [workspaces/world-studio-v1/WorldStudioWorkspace.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldStudioWorkspace.tsx) |
| [M21](fotos/M21.webp) | Construir: recursos | En El Mundo: Jugar › Ver todo | [workspaces/world-studio-v1/WorldStudioWorkspace.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldStudioWorkspace.tsx)<br>[workspaces/world-studio-v1/AssetViews.tsx](../../../apps/web/src/workspaces/world-studio-v1/AssetViews.tsx) |
| [M22](fotos/M22.webp) | Construir: crear personaje | En El Mundo: Jugar › Crear personaje | [workspaces/world-studio-v1/CharacterPage.tsx](../../../apps/web/src/workspaces/world-studio-v1/CharacterPage.tsx) |
| [M23](fotos/M23.webp) | Construir, tumbado<br>Con el móvil tumbado. | En El Mundo: Jugar | [workspaces/world-studio-v1/WorldStudioWorkspace.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldStudioWorkspace.tsx) |

<a id="n"></a>

## N · El Mundo

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [N01](fotos/N01.webp) | El Mundo: portada | Al entrar | [juego/Casa.tsx](../../../apps/web/src/juego/Casa.tsx) |
| [N02](fotos/N02.webp) | El Mundo: menú | En El Mundo: El menú | [juego/Casa.tsx](../../../apps/web/src/juego/Casa.tsx) |
| [N03](fotos/N03.webp) | El Mundo: Cursos | En El Mundo: El menú › Cursos | [juego/Cursos.tsx](../../../apps/web/src/juego/Cursos.tsx) |
| [N04](fotos/N04.webp) | El Mundo: Crear juego | En El Mundo: El menú › Crear juego | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N05](fotos/N05.webp) | El Mundo: Agntia Code<br>Sale así mientras El Mundo no tenga su propio servidor de código. | En El Mundo: El menú › Agntia Code | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N06](fotos/N06.webp) | El Mundo: Chat | En El Mundo: El menú › Chat | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N07](fotos/N07.webp) | El Mundo: Maya | En El Mundo: El menú › Maya | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N08](fotos/N08.webp) | El Mundo: Gonzo | En El Mundo: El menú › Gonzo | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N09](fotos/N09.webp) | El Mundo: Mi perfil | En El Mundo: El menú › Mi perfil | [workspaces/perfil-v1/Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) |
| [N10](fotos/N10.webp) | El Mundo: Mi cara | En El Mundo: El menú › Mi cara | [juego/Retratos.tsx](../../../apps/web/src/juego/Retratos.tsx) |
| [N11](fotos/N11.webp) | El Mundo: Los chats de todos | En El Mundo: El menú › Los chats de todos | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N12](fotos/N12.webp) | El Mundo: Cómo son Maya y Gonzo | En El Mundo: El menú › Cómo son Maya y Gonzo | [juego/Pantallas.tsx](../../../apps/web/src/juego/Pantallas.tsx) |
| [N13](fotos/N13.webp) | El Mundo: llamada de la familia | En El Mundo: Llamada de la familia | [juego/Llamada.tsx](../../../apps/web/src/juego/Llamada.tsx) |
| [N14](fotos/N14.webp) | El Mundo: llamar a Maya<br>En la copia no hay voz. | En El Mundo: El menú › Maya › el teléfono | [components/LiveCall.tsx](../../../apps/web/src/components/LiveCall.tsx) |
| [N15](fotos/N15.webp) | El Mundo: un curso | En El Mundo: El menú › Cursos › un curso | [juego/Cursos.tsx](../../../apps/web/src/juego/Cursos.tsx) |
| [N16](fotos/N16.webp) | El Mundo: ajustes | En El Mundo: El menú › Ajustes | [components/SettingsMenu.tsx](../../../apps/web/src/components/SettingsMenu.tsx) |
| [N17](fotos/N17.webp) | El Mundo, como lo ve tu hijo<br>Es casi igual que la de quien dirige; cambia el nombre de arriba. | Al entrar con la cuenta del niño | [juego/Casa.tsx](../../../apps/web/src/juego/Casa.tsx) |
| [N18](fotos/N18.webp) | El menú, como lo ve tu hijo<br>No tiene «Los chats de todos» ni «Cómo son Maya y Gonzo». | Con la cuenta del niño › el menú | [juego/Casa.tsx](../../../apps/web/src/juego/Casa.tsx) |

<a id="p"></a>

## P · Observabilidad

| Número | Pantalla | Cómo se llega | Código, en `apps/web/src` |
|---|---|---|---|
| [P01](fotos/P01.webp) | Observabilidad: menú | Ajustes (la rueda de arriba) › Observabilidad › el menú | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx) |
| [P02](fotos/P02.webp) | Observabilidad: Informe | Ajustes (la rueda de arriba) › Observabilidad › el menú › Informe | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/OverviewPanel.tsx](../../../apps/web/src/workspaces/observability-v1/OverviewPanel.tsx) |
| [P03](fotos/P03.webp) | Observabilidad: Traza completa | Ajustes (la rueda de arriba) › Observabilidad › el menú › Traza completa | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P04](fotos/P04.webp) | Observabilidad: Thoughts | Ajustes (la rueda de arriba) › Observabilidad › el menú › Thoughts | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P05](fotos/P05.webp) | Observabilidad: Contexto y snapshots | Ajustes (la rueda de arriba) › Observabilidad › el menú › Contexto y snapshots | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P06](fotos/P06.webp) | Observabilidad: Entregas y recibos | Ajustes (la rueda de arriba) › Observabilidad › el menú › Entregas y recibos | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P07](fotos/P07.webp) | Observabilidad: Panorama cognitivo | Ajustes (la rueda de arriba) › Observabilidad › el menú › Panorama cognitivo | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P08](fotos/P08.webp) | Observabilidad: Agentes | Ajustes (la rueda de arriba) › Observabilidad › el menú › Agentes | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P09](fotos/P09.webp) | Observabilidad: Informes | Ajustes (la rueda de arriba) › Observabilidad › el menú › Informes | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P10](fotos/P10.webp) | Observabilidad: Cuaderno y métodos | Ajustes (la rueda de arriba) › Observabilidad › el menú › Cuaderno y métodos | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P11](fotos/P11.webp) | Observabilidad: Empresa en el tiempo | Ajustes (la rueda de arriba) › Observabilidad › el menú › Empresa en el tiempo | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P12](fotos/P12.webp) | Observabilidad: Entrenamiento | Ajustes (la rueda de arriba) › Observabilidad › el menú › Entrenamiento | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P13](fotos/P13.webp) | Observabilidad: Efectos y recibos | Ajustes (la rueda de arriba) › Observabilidad › el menú › Efectos y recibos | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P14](fotos/P14.webp) | Observabilidad: Capacidades | Ajustes (la rueda de arriba) › Observabilidad › el menú › Capacidades | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P15](fotos/P15.webp) | Observabilidad: SOPs y workflows | Ajustes (la rueda de arriba) › Observabilidad › el menú › SOPs y workflows | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P16](fotos/P16.webp) | Observabilidad: Consumo de modelos | Ajustes (la rueda de arriba) › Observabilidad › el menú › Consumo de modelos | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P17](fotos/P17.webp) | Observabilidad: Fast | Ajustes (la rueda de arriba) › Observabilidad › el menú › Fast | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P18](fotos/P18.webp) | Observabilidad: Slow | Ajustes (la rueda de arriba) › Observabilidad › el menú › Slow | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P19](fotos/P19.webp) | Observabilidad: JEV | Ajustes (la rueda de arriba) › Observabilidad › el menú › JEV | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P20](fotos/P20.webp) | Observabilidad: Tarjetas | Ajustes (la rueda de arriba) › Observabilidad › el menú › Tarjetas | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P21](fotos/P21.webp) | Observabilidad: RAG | Ajustes (la rueda de arriba) › Observabilidad › el menú › RAG | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P22](fotos/P22.webp) | Observabilidad: Grafo | Ajustes (la rueda de arriba) › Observabilidad › el menú › Grafo | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P23](fotos/P23.webp) | Observabilidad: Memoria longitudinal | Ajustes (la rueda de arriba) › Observabilidad › el menú › Memoria longitudinal | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P24](fotos/P24.webp) | Observabilidad: Código | Ajustes (la rueda de arriba) › Observabilidad › el menú › Código | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P25](fotos/P25.webp) | Observabilidad: Fábrica de integraciones | Ajustes (la rueda de arriba) › Observabilidad › el menú › Fábrica de integraciones | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P26](fotos/P26.webp) | Observabilidad: Kernel | Ajustes (la rueda de arriba) › Observabilidad › el menú › Kernel | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P27](fotos/P27.webp) | Observabilidad: Bus de eventos | Ajustes (la rueda de arriba) › Observabilidad › el menú › Bus de eventos | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P28](fotos/P28.webp) | Observabilidad: Métricas y SLO | Ajustes (la rueda de arriba) › Observabilidad › el menú › Métricas y SLO | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P29](fotos/P29.webp) | Observabilidad: Alertas y readiness | Ajustes (la rueda de arriba) › Observabilidad › el menú › Alertas y readiness | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P30](fotos/P30.webp) | Observabilidad: Aislamiento y RLS | Ajustes (la rueda de arriba) › Observabilidad › el menú › Aislamiento y RLS | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P31](fotos/P31.webp) | Observabilidad: Secretos y egress | Ajustes (la rueda de arriba) › Observabilidad › el menú › Secretos y egress | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
| [P32](fotos/P32.webp) | Observabilidad: Auditoría y cumplimiento | Ajustes (la rueda de arriba) › Observabilidad › el menú › Auditoría y cumplimiento | [workspaces/observability-v1/ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx)<br>[workspaces/observability-v1/RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) |
