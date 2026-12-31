# Handoff general

30 de diciembre de 2026. Para quien siga, persona o agente. Dice qué se ha hecho, qué falta y dónde está cada cosa. Manda sobre los demás relevos en lo que se contradigan. Lo del servidor (rutas, copias, variables) no está aquí porque este repositorio es público: está en un archivo privado del propio servidor, `RELEVO.md`, en la carpeta de inicio del administrador.

## Por dónde empezar

1. Lee [AGENTS.md](../../AGENTS.md) entero y este archivo.
2. Mira `git log --oneline -20 origin/main` y las propuestas abiertas: varios agentes trabajan a la vez.
3. Comprueba la antesala: `node scripts/antesala/interruptor.mjs`. El 30-12 estaba **apagada**: rama desde `main`, PR a `main`, comprobaciones en verde y merge commit. La CI adelanta `produccion` y el servidor lo instala solo en unos minutos.
4. Elige un punto de «Lo que falta», de arriba abajo.

**Dónde se ha dejado:** todo lo terminado está en `main`. La última entrega de esta tanda es el [PR 321](https://github.com/uniscrolliabrain-cloud/agente/pull/321). No queda nada a medias sin subir, salvo lo que diga la sección «En curso».

## Cómo quiere trabajar el fundador

- Español sencillo y corto. No programa y usa un móvil Android.
- No preguntar lo que ya ha contestado: en pantallas y arreglos, hacerlo, enseñar capturas y llevarlo a `main`.
- **Prohibido gastar en pruebas:** ni modelos, ni imágenes, ni vídeos de pago. Se simula y se dice.
- Los agentes no trabajan ni gastan si nadie habla con ellos, salvo una alarma puesta por una persona.
- No tocar la voz, el teléfono, el vídeo ni Slow. No tocar los avatares que él ha hecho. No crear cuentas ni pedir contraseñas.
- El juego se prueba siempre tumbado (844 × 390).
- Ni claves, ni direcciones, ni correos, ni rutas del servidor en GitHub.

## Hecho en esta tanda

| Qué | Dónde | Entrega |
|---|---|---|
| **Patrimonio › Sala**: preguntar, unir, mapas, mesas, expedientes, leer carpetas, versiones | `apps/server/src/patrimonio/`, `apps/web/src/workspaces/patrimonio-v1/`, [manual](../manual/PATRIMONIO.md) | PR 310 |
| Damask (versiones de archivos) y Neo4j (grafo) conectados; diez procedimientos cargados; lectura de audio, vídeo y escaneos encendida | [informe](DAMASK-INFORME.md) | Servidor |
| **Un botón** para crear, editar, borrar y enviar | `apps/web/src/workspaces/piel-v1/Acciones.tsx`, `acciones.css` | PR 311 |
| **Enviar** a agentes, redes y mediateca | `piel-v1/Enviar.tsx`, `piel-v1/envio.ts` | PR 311 |
| **Chat nuevo** siempre limpio, y visible en el móvil | `abreChat` en `apps/web/src/App.tsx`, `restart` en `hooks/useChat.ts`, `components/chat/AgentTimeline.tsx` | PR 311 |
| **Atrás** del móvil y salidas en todas las ventanas | `apps/web/src/lib/atras.ts`, `hooks/useAtras.ts`, `components/CommandPalette.tsx` | PR 311 |
| Menú «Chat» y «Equipo» que se deslizan por los agentes | `components/FilaAgentes.tsx`, `SidebarV2.tsx` | PR 311 |
| «Mi perfil» abre en el propio, con el muro debajo | `workspaces/perfil-v1/Perfil.tsx` | PR 311 |
| **Elegir cualquier modelo** en Agntia Code y cambiarlo a mitad de chat | `apps/server/src/code/modelos-abiertos.ts`, `apps/web/src/workspaces/code-v1/components/ElegirModelo.tsx`, `code-v1/adapters/modelos.ts` | PR 321 |
| Terminal «Servidor» con permisos de administrador; el modelo no puede escribir en él | `apps/server/src/code/terminal-control.ts` | PR 321 y servidor |
| **Borrar** en mediateca y archivos, con papelera | `apps/server/src/papelera-archivos.ts`, `apps/web/src/api/papelera.ts`, `piel-v1/Papelera.tsx` | PR 314 |

Pruebas que lo guardan: `apps/web/tests/acciones-y-salidas.test.ts`, `tests/papelera-archivos.test.ts`. Normas de las piezas nuevas: [05-NORMAS](../manual/ux-estilo/05-NORMAS.md).

**31-12-2026, Proyectos.** La app Proyectos usa ya Patrimonio: tablero, documentos, decisiones, apps y El libro ([manual](../manual/PATRIMONIO.md#proyectos)). Este trabajo viene preparado como proyecto en [agntiapro.md](../../clientes/agntia/proyectos/agntiapro.md): cuando el fundador lo ponga, la lista viva es la de la app. Los agentes que trabajan desde fuera no la ven todavía y siguen esta.

## En curso

Nada a medias.

## Lo que falta

### 1. Pedido por el fundador y sin cerrar

- [ ] **Agntia Code, modelos con llave propia.** Ya se elige cualquiera de los 284 de OpenRouter. Usar directamente las llaves de otras casas (NVIDIA, Groq, Gemini, Meta) no está: Codex solo habla la API Responses y haría falta un traductor o comprobar cuál la ofrece. Ver [MODELOS](../manual/MODELOS.md#elegir-modelo-en-agntia-code).
- [ ] Poner un tope de gasto a la llave `AGNTIA_CODE` en OpenRouter: ahora se pueden elegir modelos caros.
- [ ] Cambios futuros en `apps/server/src/code/` o `apps/computer/`: el puente de Agntia Code **no se instala con el publicador**. Hay que reconstruir su imagen; los pasos están en el relevo privado del servidor.
- [ ] Enseñarle en su móvil el «Atrás», el botón de acciones y la papelera. Solo se han probado con un móvil simulado.
- [ ] El botón de acciones no está en: Equipo, Analítica, Elia, El libro, Formación, Estudio, Agntia Code ni el juego. En Conocimiento solo está en «Fotos y vídeos».
- [ ] La papelera de archivos no se vacía sola ni tiene «vaciar todo». La de Drive sí tiene «vaciar».
- [ ] Desde el visor de la mediateca abierto no se puede borrar: hay que volver a la lista (`Viewer` en `knowledge-v1/Mediateca.tsx`).

### 2. Solo lo puede hacer el fundador

- [ ] Permiso de Google para la copia de seguridad fuera del servidor: `DRIVE_COPIA_ID` y `DRIVE_COPIA_SECRET`.
- [ ] `GITHUB_ETHICAL_HACKER` en Doppler: llave de GitHub limitada a dos repositorios.
- [ ] `NANOGPT_API_KEY` en Doppler: muñecos 3D y vídeos que hablan.
- [ ] Crear las cuentas de «Espacio de juegos» en Ajustes.
- [ ] «Volver a hacer la copia» en Patrimonio › Sala › Repasos.
- [ ] El NIF y los datos fiscales de la gestoría, nunca por chat. `docs/manual/` y el repositorio `agntia-gestoria`.
- [ ] Revisión legal de los datos de clientes. Clave de correo si quiere el envío semanal (`CHATS_SEMANALES`).
- [ ] Desconectar Vercel de GitHub: su comprobación falla siempre y no cuenta.
- [ ] Elegir los niveles «solo / prepara / contigo».
- [ ] Probar en su móvil: la Sala con IA real, el bosque, Nácar y Aérea (`/nacar/`), las apps de modelos y el juego.

### 3. Terminar todo

El orden está en [TERMINAR](TERMINAR.md). Queda:

- [ ] Manejar **Estudio y Gaming desde el chat** (`apps/server/src/code/estudio/`, `apps/web/src/workspaces/world-studio-v1/`).
- [ ] Niveles «solo / prepara / contigo». Cambia pantallas: con capturas.
- [ ] **Paso 9:** dos revisiones seguidas, de agentes distintos, sin fallos graves. El encargo está en [HANDOFF-EJECUCION](campana-integracion-circuito/HANDOFF-EJECUCION.md).
- [ ] Prueba del botón «deshacer» del circuito.
- [ ] Correo: un corte entre guardar y avisar pierde el aviso, no el correo.
- [ ] Pasar el anonimizador por cualquier salida nueva de datos.

### 4. Que los agentes sepan y recuerden mejor

Lista entera en [LISTA](LISTA.md), apartado 2. En este orden:

- [ ] Medir con 20 o 30 preguntas reales antes y después de cada cambio.
- [ ] Búsqueda por significado: avisar en la app cuando falte la clave de embeddings.
- [ ] Elegir mejor el contexto (`apps/server/src/engine/cognition/v2/context.ts`) y enseñar de dónde sale cada respuesta.
- [ ] Un solo camino: hoy conviven `engine/conversation.ts` y `engine/cognition/v2/`.
- [ ] Documentos propios de cada profesional (`cognition/v2/professional-rag-bindings.ts`) y correcciones que se queden.
- [ ] Unir `engine/rag.ts` y `cognition/v2/rag.ts`.

### 5. El juego y Sol World

Lo llevan otros hilos: mira sus PR antes de tocar.

- [ ] Relevos: [JUEGO-RELEVO](JUEGO-RELEVO.md), [SOL-WORLD](SOL-WORLD.md), [bosque](agntia-world-bosque.md).
- [x] PR 319 (vida, dinero de juego y ciudad): ya en `main`.

### 6. Otros frentes con relevo propio

- [ ] Traducción: [TRADUCCION-RELEVO](TRADUCCION-RELEVO.md).
- [ ] Patrimonio y Damask: [PATRIMONIO-HANDOFF](PATRIMONIO-HANDOFF.md), [DAMASK-HANDOFF](DAMASK-HANDOFF.md), [DAMASK-C8](DAMASK-C8.md).
- [ ] Publicidad: [CAMPAÑA-PUBLICIDAD-GROK](CAMPAÑA-PUBLICIDAD-GROK.md).
- [ ] Piezas hechas que nadie usa: [PIEZAS-SUELTAS](PIEZAS-SUELTAS.md), [MAPA-CAPACIDADES](MAPA-CAPACIDADES.md), [GUARDADO](GUARDADO.md), [RAMAS](RAMAS.md).
- [ ] Plataforma e ideas, registradas y sin encargar: [PLATAFORMA](PLATAFORMA.md), [IDEAS](IDEAS.md).
- [ ] PR 292 (dos modelos 3D grandes): su sitio es el repositorio del juego.

### 7. Limpieza visual que se ha visto y no se ha tocado

- [ ] Tareas, Equipo y Cartera **de la demostración** siguen con el estilo antiguo. Las de verdad están al día.
- [ ] En Inicio, si el servidor contesta sin empresa, sale «Empresa de respuesta no verificada»: es correcto, pero no se entiende.
- [ ] Documentos y PDF vacíos no enseñan nada que invite a empezar.

## Mapa rápido del código

| Para… | Mira |
|---|---|
| Pantallas y navegación | `apps/web/src/App.tsx`, `config/visual-composition.tsx`, `lib/connected-spaces.ts` |
| Piezas de diseño comunes | `apps/web/src/workspaces/piel-v1/`, `design-system/claro-v3.css` |
| Rutas del servidor | `apps/server/src/app.ts` |
| Chat de cada agente | `apps/server/src/agent-chats.ts`, `engine/conversation.ts`, `apps/web/src/hooks/useAgentChats.ts` |
| Archivos, Drive y permisos de los agentes | `apps/server/src/files.ts`, `media-routes.ts`, `espacio/` |
| Memoria | `apps/server/src/engine/rag.ts`, `engine/cognition/v2/` |
| Apps de empresa | `packages/domain/src/fichas.ts`, `apps/web/src/workspaces/fichas-v1/` |
| Agntia Code, terminales y modelos | `apps/server/src/code/`, `apps/computer/`, `apps/web/src/workspaces/code-v1/` |
| Qué hace cada archivo | [CODIGO](../mapa/CODIGO.md) |

## Comprobar un cambio

En paralelo y con `nice`, porque la app de verdad corre en la misma máquina:

- `pnpm exec tsc --noEmit` **y** `cd apps/web && pnpm exec tsc --noEmit`. La de la web es más estricta y es la que falla en GitHub.
- `pnpm exec tsx --test "apps/web/tests/*.test.ts"` y `pnpm run test:arquitectura`.
- Las auditorías: `pnpm audit:layers`, `audit:contracts`, `audit:tenant-default`, `audit:console`, `audit:anchors`, `audit:bridges`, `audit:idempotency`.
- Pantallas: 390 × 780 y 844 × 390, claro y oscuro. Toda ventana con salida a la vista.
- En GitHub, la comprobación de Vercel no cuenta.

## Trampas conocidas

- La demostración enseña pantallas `Demo*`; las personas de verdad ven las `Live*`. Probar las dos.
- En las hojas (`Hoja` de `piel-v1/Piel.tsx`), lo que se cierra deja una copia quieta un momento (`design-system/motion-light.ts`).
- Un botón que abre una ventana actúa en el `click`, no al levantar el dedo: si no, el toque cae dentro de la ventana.
- Las respuestas de una empresa llevan la cabecera `X-Tenant-Id`; sin ella la web las rechaza.
- «Solo desde antesala» falla con la antesala apagada si `main` ha avanzado: une `origin/main` en la rama y vuelve a subirla.
- Las pruebas de `apps/server/src/code/` fallan si se lanzan como administrador: hay que correrlas con un usuario normal.
- Los commits hechos en el servidor deben llevar el autor `uniscrolliabrain-cloud` con su dirección noreply.
