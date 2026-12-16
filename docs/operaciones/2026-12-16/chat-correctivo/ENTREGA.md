# Entrega — reparación del chat AgntiaPro

**Rama:** fix/chat-transversal-ux-runtime
**Base común:** 607328cdbf4d94df15cd2ce6014f9c05e18f54b8
**Último commit de código/pruebas:** 12d20a1e9c4583188c8d50644250582cb760c373
**Estado:** candidato a revisión, NO certificado, NO desplegado, NO autorizado para merge por este agente.

## Mandato del founder
Dos chats de producto: AgntiaPro y Agntia Code. El panel deslizante es otra presentación del primero, no otro hilo. Estética sencilla como Agntia Code/GPT/Gemini. No selector permanente de profesionales, ni paneles técnicos, ni chip SOP, ni resplandor azul. Botón flotante fuera de las superficies de chat. Mi Empresa es un cuaderno interactivo: no rediseñarla. El agente integrador decide el cableado final tras revisión; preservar el trabajo concurrente.

## Inventario de cambios
- App.tsx: ocultar botón y panel en chat completo/dividido; cerrar estado latente; reiniciar guardia de creación inicial al cambiar cuenta/empresa.
- useThreads.ts: reconciliar ID cacheado con listado autenticado; ocultar lista y selección hasta verificar revisión de sesión; descartar resultados de sesión anterior en listado y creación.
- useChat.ts: vincular callbacks tardíos al hilo activo.
- ChatPanelUX.tsx: quitar selectores, chips, timeline, inbox permanente; preservar envío, cancelación, transferencia y trabajos de código; errores simplificados.
- ChatComposerUX.tsx: quitar chip SOP; texto breve y una fila inicial.
- chat-ux-v2.css: estilos neutros y compactos en ambas superficies, sin halo cromático.
- SidebarChat.tsx: eliminar portada ornamental y sugerencias; preservar multimodal, ampliar al enviar y respetar desplazamiento de lectura.
- ChatInput.tsx: placeholder breve y una fila.
- tests/transversal/chat-surface-regression.test.ts: cinco comprobaciones estáticas del código, NO pruebas de ejecución del navegador.

## Evidencia
Antes de este informe, comparación GitHub con main: 13 commits propios, 9 archivos, 9 commits detrás de main. Main observado: 2a8feb920ecb1358cc28881b927afe2b9bddae53. No asumir que esta cifra permanece estable. No se modificaron backend, kernel, runtime, Mi Empresa ni Agntia Code. No se modificaron flags, secretos o permisos.

## Bloqueos y riesgos abiertos
- CI: NOT_RUN; el workflow push no incluye esta rama y no se dispone de runner local conectado al checkout. Consultar CI del SHA exacto tras preparar un PR borrador o dispatch autorizado. No declarar PASS.
- Typecheck, suite estática, pruebas funcionales y visuales: NOT_RUN.
- El ID cacheado inválido explica un camino posible a Thread not found, no se ha reproducido ni demostrado que sea la única causa de producción.
- Revisar carreras entre refresh y createNew, operaciones rename/patch/remove y cambio de sesión. El guardado del ID es global; el listado verifica pertenencia, no sustituye controles del servidor. Comprobar carga inicial y fallo de listado, creación concurrente, cambio de tenant y recuperación tras 404.
- El borrador y los adjuntos aún son locales a cada compositor: al desmontar una superficie pueden perderse. Se comparte hook de conversación, NO un compositor único. No venderlo como continuidad completa de borrador.
- Se retiró TransversalInbox de ambas superficies principales; verificar que avisos y mensajes entrantes siguen accesibles mediante una superficie autorizada antes de integrar. Conservar aclaraciones de transferencia.
- El fallback VITE_CHAT_UX_V2=false conserva la interfaz anterior. Revisar si sigue siendo necesario; no activar en producción sin validar.
- Voz y vídeo mantienen sus controles previos en panel lateral, sin certificar proveedores. Comprobar que no aparentan capacidades no disponibles.
- Revisar tokens CSS reales, modo oscuro, foco accesible y tamaño táctil. Comparación visual con Agntia Code no ejecutada.
- Errores simplificados pueden ocultar un fallo de persistencia; preservar el aviso específico que pide conservar el texto antes de recargar. No reintentar efectos inciertos.
- Mi Empresa y otras metaapps tienen integración propia; verificar visibilidad de botón en ellas sin rediseñar su contenido.

## Protocolo del integrador
1. Inspeccionar git diff de base común a HEAD y main actual. Integrar sin perder cambios concurrentes (especialmente App, hooks y CSS); no force push.
2. Resolver riesgos anteriores y revisar invariantes de tenant, versiones, CAS, no duplicación y envío únicamente con hilo válido.
3. Node 22, corepack enable, pnpm install --frozen-lockfile.
4. pnpm typecheck; pnpm --filter @agente/web typecheck; pnpm --filter @agente/web build.
5. pnpm exec tsx --test tests/transversal/chat-surface-regression.test.ts; pnpm test; gates de CI pertinentes. Añadir regresiones de comportamiento, no solo regex.
6. Pruebas navegador: móvil 360 px, escritorio, claro/oscuro, teclado abierto, navegación, hilo borrado, sesión nueva, cambio de tenant, nuevo chat, envío/stream/cancelación, adjunto, dictado, respuesta y recarga, dos turnos consecutivos, traspaso natural de interlocutor, fallo de persistencia, panel plegado/ampliado y retorno. No perder borrador ni historial; verificar proveedor real solo con autorización.
7. Documentar SHA, resultados y capturas. Solicitar al founder autorización explícita para merge/despliegue. Esta entrega no constituye esa autorización.
