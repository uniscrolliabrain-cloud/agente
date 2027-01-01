<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Programas y servidor

Computer, navegador, órdenes de consola, publicación y recetas de la empresa. 213 archivos, 23.709 líneas. [Volver al mapa](../CODIGO.md).

## apps/computer

Computer: máquina aislada donde los agentes y Agntia Code ejecutan cosas.

- [blender-fotos.py](../../../apps/computer/blender-fotos.py) · 64 líneas — Fotos de un modelo 3D para revisarlo: frente, lado, tres cuartos y espalda. Uso: blender-fotos modelo.glb [carpeta] [fotograma].
- [blender-fotos.sh](../../../apps/computer/blender-fotos.sh) · 7 líneas — Lanza Blender para sacar fotos de un modelo.
- [code-image-smoke.sh](../../../apps/computer/code-image-smoke.sh) · 135 líneas — Prueba rápida de la imagen de Agntia Code.
- [code-juego-smoke.mjs](../../../apps/computer/code-juego-smoke.mjs) · 88 líneas — Prueba de verdad de la caja de juegos, con un modelo de mentira: construye un juego y luego intenta escaparse.
- [code-sandbox-juego.sh](../../../apps/computer/code-sandbox-juego.sh) · 46 líneas — La caja de una persona en El Mundo. Sin red, sin llaves y sin nada de nadie más. Si algo no cuadra, no arranca.
- [code-sandbox.sh](../../../apps/computer/code-sandbox.sh) · 88 líneas — Encierra el motor de código; si no puede, no lo ejecuta.
- [code-terminal-hook.sh](../../../apps/computer/code-terminal-hook.sh) · 9 líneas — Avisa cuando Claude empieza, acaba o pregunta en un terminal.
- [coder-entrypoint.sh](../../../apps/computer/coder-entrypoint.sh) · 45 líneas — Prepara carpetas y permisos al arrancar el Computer de código.
- [coder-juego.sh](../../../apps/computer/coder-juego.sh) · 15 líneas — Agntia Code de El Mundo: el proceso principal de su propio contenedor. Nunca comparte contenedor, disco ni llave con el del fundador.
- [coder-service.sh](../../../apps/computer/coder-service.sh) · 44 líneas — Proceso principal del Computer de código.
- [coder-servidor.sh](../../../apps/computer/coder-servidor.sh) · 7 líneas — El proceso del terminal «Servidor»: solo abre esa conexión y corre con su propio usuario.
- [coder-terminals.sh](../../../apps/computer/coder-terminals.sh) · 16 líneas — Terminales del fundador, que siguen abiertos aunque se cierre la app.
- [entrar.sh](../../../apps/computer/entrar.sh) · 8 líneas — Entrar en Claude o en Codex desde el movil: da un enlace y se confirma en el navegador.
- [files.py](../../../apps/computer/files.py) · 105 líneas — Lee y escribe archivos del Computer sin seguir enlaces.
- [juego-cable.mjs](../../../apps/computer/juego-cable.mjs) · 18 líneas — Dentro de la caja de un juego: une a Codex con el único enchufe que hay, el del modelo, y arranca Codex.

## apps/computer/workspace-template/skills/alta-cliente

Skill: alta de un cliente.

- [main.py](../../../apps/computer/workspace-template/skills/alta-cliente/main.py) · 22 líneas — Comprueba los datos de un cliente nuevo.

## apps/computer/workspace-template/skills/audit-web

Skill: revisión de una web.

- [main.py](../../../apps/computer/workspace-template/skills/audit-web/main.py) · 136 líneas — Revisa una página web ya descargada.

## apps/computer/workspace-template/skills/business-intel

Skill: cifras básicas del negocio.

- [kpis.py](../../../apps/computer/workspace-template/skills/business-intel/kpis.py) · 4 líneas — Calcula cifras básicas.

## apps/computer/workspace-template/skills/factura

Skill: factura.

- [main.py](../../../apps/computer/workspace-template/skills/factura/main.py) · 71 líneas — Genera una factura para imprimir.

## apps/computer/workspace-template/skills/facturacion

Skill: resumen de facturación.

- [pipeline.py](../../../apps/computer/workspace-template/skills/facturacion/pipeline.py) · 8 líneas — Suma facturas y separa las no cobradas.

## apps/computer/workspace-template/skills/gmb-post-prepare

Skill: preparar una publicación de Google Business.

- [main.py](../../../apps/computer/workspace-template/skills/gmb-post-prepare/main.py) · 29 líneas — Prepara una publicación de Google Business, sin publicarla.

## apps/computer/workspace-template/skills/propuesta

Skill: propuesta comercial.

- [main.py](../../../apps/computer/workspace-template/skills/propuesta/main.py) · 45 líneas — Genera una propuesta para imprimir.

## apps/computer/workspace-template/skills/social-post-prepare

Skill: preparar publicaciones de redes.

- [main.py](../../../apps/computer/workspace-template/skills/social-post-prepare/main.py) · 42 líneas — Prepara tres versiones de una publicación, sin publicarlas.

## apps/computer/workspace-template/skills/whatsapp-reply-prepare

Skill: preparar una respuesta de WhatsApp.

- [main.py](../../../apps/computer/workspace-template/skills/whatsapp-reply-prepare/main.py) · 48 líneas — Clasifica un mensaje y prepara la respuesta, sin enviarla.

## apps/site

Páginas estáticas y legales.

- [aviso-legal.html](../../../apps/site/aviso-legal.html) · 7 líneas — Aviso legal.
- [confianza.html](../../../apps/site/confianza.html) · 7 líneas — Página de confianza.
- [cookie-consent.css](../../../apps/site/cookie-consent.css) · 147 líneas — Misma pieza que en la app, adaptada al tema oscuro de la landing publicada. Fija, sin desplazar el contenido.
- [cookie-consent.js](../../../apps/site/cookie-consent.js) · 148 líneas — Consentimiento real en la landing estática. Cinco segundos de espera, sin cargar servicios opcionales.
- [cookies.html](../../../apps/site/cookies.html) · 6 líneas — Política de cookies.
- [index.html](../../../apps/site/index.html) · 184 líneas — Portada del sitio estático.
- [privacidad.html](../../../apps/site/privacidad.html) · 11 líneas — Política de privacidad.
- [terminos.html](../../../apps/site/terminos.html) · 9 líneas — Términos del servicio.
- [transparencia-ia.html](../../../apps/site/transparencia-ia.html) · 6 líneas — Transparencia sobre el uso de IA.

## apps/worker

Navegador aislado: arranque y pruebas.

- [code-browser-smoke.mjs](../../../apps/worker/code-browser-smoke.mjs) · 14 líneas — Prueba un navegador real con una página inventada.
- [om-chat-acceptance.mjs](../../../apps/worker/om-chat-acceptance.mjs) · 151 líneas — Aceptación del chat de Laia en un navegador real.

## apps/worker/src

Servicio de navegador.

- [browser.ts](../../../apps/worker/src/browser.ts) · 444 líneas · lo usa server.ts · 1 prueba — Sesiones de navegador: abrir, navegar, capturar y cerrar. Dentro: `validateSessionId`, `createBrowserManager`, `Session`.
- [demo-entry.ts](../../../apps/worker/src/demo-entry.ts) · 25 líneas · ningún archivo lo importa — Arranque del navegador para la demostración.
- [downloads.ts](../../../apps/worker/src/downloads.ts) · 161 líneas · lo usa browser.ts · 1 prueba — Descargas de PDF con límite de tamaño. Dentro: `MAX_DOWNLOAD_BYTES`, `readDownloadFailures`, `capturePdfDownload`, `PdfDownload`, `DownloadFailure`.
- [errors.ts](../../../apps/worker/src/errors.ts) · 11 líneas · lo usan 3 — Errores del navegador. Dentro: `WorkerError`.
- [index.ts](../../../apps/worker/src/index.ts) · 29 líneas · se arranca aparte — Arranque del servicio de navegador.
- [network.ts](../../../apps/worker/src/network.ts) · 98 líneas · lo usan 2 · 1 prueba — Impide visitar direcciones privadas o internas. Dentro: `isPublicIp`, `validatePublicUrl`, `Resolver`.
- [proxy.ts](../../../apps/worker/src/proxy.ts) · 92 líneas · lo usa browser.ts · 1 prueba — Salida a internet solo hacia direcciones comprobadas. Dentro: `startEgressProxy`.
- [server.ts](../../../apps/worker/src/server.ts) · 132 líneas · lo usan 2 · 1 prueba — Rutas del servicio de navegador. Dentro: `createWorkerServer`.

## clientes/_academia

Empresa de ejemplo tipo academia, solo para pruebas.

- [sops-academia.ts](../../../clientes/_academia/sops-academia.ts) · 510 líneas · 2 pruebas — SOPs comunes de las academias agenticas del fundador (agntia-sevende y agntia-iadev). Dentro: `academySops`, `academySchema`, `AcademyConfig`.

## clientes/agntia

Procedimientos de la empresa Agntia.

- [sops.ts](../../../clientes/agntia/sops.ts) · 38 líneas · lo usan 3 · 12 pruebas — Recetas de la empresa (tenant `agntia`). Dentro: `agencySops`, `sops`.

## clientes/agntia/sops

Recetas de la empresa por área.

- [base.ts](../../../clientes/agntia/sops/base.ts) · 108 líneas · lo usan 10 — Piezas comunes de las recetas de la empresa (tenant `agntia`). Dentro: `REGLAS`, `instruccion`, `revision`, `guardar`, `receta`.
- [captar.ts](../../../clientes/agntia/sops/captar.ts) · 866 líneas · lo usa sops.ts · 1 prueba — Recetas del área: captar. Se reexportan desde clientes/agntia/sops.ts. Dentro: `captarSops`.
- [dinero.ts](../../../clientes/agntia/sops/dinero.ts) · 598 líneas · lo usa sops.ts · 1 prueba — Recetas del área: dinero. Se reexportan desde clientes/agntia/sops.ts. Dentro: `dineroSops`.
- [dirigir.ts](../../../clientes/agntia/sops/dirigir.ts) · 498 líneas · lo usa sops.ts · 1 prueba — Recetas del área: dirigir. Se reexportan desde clientes/agntia/sops.ts. Dentro: `dirigirSops`.
- [entregar.ts](../../../clientes/agntia/sops/entregar.ts) · 573 líneas · lo usa sops.ts · 1 prueba — Recetas del área: entregar. Se reexportan desde clientes/agntia/sops.ts. Dentro: `entregarSops`.
- [formacion.ts](../../../clientes/agntia/sops/formacion.ts) · 158 líneas · lo usa sops.ts — Recetas deterministas para el curso de reels de Agntia Formacion (fichas, guion, aprendizaje, derechos y editor). Dentro: `formacionSops`.
- [gestoria.ts](../../../clientes/agntia/sops/gestoria.ts) · 255 líneas · lo usa sops.ts — Recetas deterministas de gestoria para autonomos y pymes. Dentro: `gestoriaSops`.
- [jugar.ts](../../../clientes/agntia/sops/jugar.ts) · 119 líneas · lo usa sops.ts — Recetas del área: jugar (Gonzo, creación de videojuegos). Se reexportan desde clientes/agntia/sops.ts. Dentro: `jugarSops`.
- [legal.ts](../../../clientes/agntia/sops/legal.ts) · 363 líneas · lo usa sops.ts · 1 prueba — Recetas del área: legal. Se reexportan desde clientes/agntia/sops.ts. Dentro: `legalSops`.
- [patrimonio.ts](../../../clientes/agntia/sops/patrimonio.ts) · 84 líneas · lo usa sops.ts — Recetas del patrimonio: leer carpetas, guardar lo hablado, repasar, juntar expedientes, guardar versiones y encargar trabajo al equipo. Dentro: `patrimonioSops`.
- [vender.ts](../../../clientes/agntia/sops/vender.ts) · 467 líneas · lo usa sops.ts · 1 prueba — Recetas del área: vender. Se reexportan desde clientes/agntia/sops.ts. Dentro: `venderSops`.

## infra/correo

Entrada del correo desde Cloudflare.

- [worker.js](../../../infra/correo/worker.js) · 19 líneas — Worker de Cloudflare: entrega cada correo a AgntiaPro. No lee ni guarda el contenido.

## infra/servidor

Publicación automática en el servidor.

- [publicar.sh](../../../infra/servidor/publicar.sh) · 49 líneas — Instala en este servidor lo último de la rama `produccion`. Prepara la versión nueva aparte, cambia de golpe y, si la app no responde, vuelve a la anterior.

## infra/servidor/antesala

- [interruptor.sh](../../../infra/servidor/antesala/interruptor.sh) · 14 líneas — Enciende o apaga SOLO la antesala según lo elegido en Ajustes. No toca la app real ni borra datos.

## infra/servidor/voz

Voz y dictado propios.

- [decir.py](../../../infra/servidor/voz/decir.py) · 82 líneas — Cifras, horas, fechas y euros en palabras: el modelo de voz solo lee bien texto corrido.
- [instalar.sh](../../../infra/servidor/voz/instalar.sh) · 42 líneas — Instala o actualiza la voz y el dictado propios. Como root, desde esta carpeta. No toca la aplicación.
- [oido.py](../../../infra/servidor/voz/oido.py) · 185 líneas — Dictado propio de Agntia (Parakeet TDT 0.6B v3, español). Solo escucha en 127.0.0.1 y pide llave.
- [voz.py](../../../infra/servidor/voz/voz.py) · 144 líneas — Voz propia de Agntia (Pocket TTS, español). Solo escucha en 127.0.0.1 y pide llave.

## scripts

Órdenes de consola: preparar empresas, copias, pruebas, migraciones y Termux.

- [admin-create.ts](../../../scripts/admin-create.ts) · 64 líneas — Crea (o repara) el primer admin sin pasar por la UI. Necesario porque los usuarios solo los crea un admin y el primer admin solo nace de ADMIN_EMAIL/ADMIN_PASSWORD.
- [backfill-task-tenant.ts](../../../scripts/backfill-task-tenant.ts) · 29 líneas — Pone empresa a las tareas antiguas que no la tienen.
- [backup-tenant.ts](../../../scripts/backup-tenant.ts) · 31 líneas — Copia de los archivos de una empresa.
- [backup.ts](../../../scripts/backup.ts) · 27 líneas — Hace una copia de seguridad.
- [beta-smoke.ts](../../../scripts/beta-smoke.ts) · 38 líneas — Prueba rápida contra un servidor arrancado.
- [beta-vertical.ts](../../../scripts/beta-vertical.ts) · 35 líneas — Recorrido de prueba contra un servidor arrancado.
- [bootstrap-agency.ts](../../../scripts/bootstrap-agency.ts) · 203 líneas · 1 prueba — Da de alta una empresa de `clientes/`. Dentro: `humansSchema`, `teamSchema`, `loadCompanyFolder`, `Human`, `Team`.
- [capability-pins.ts](../../../scripts/capability-pins.ts) · 37 líneas — Calcula las versiones fijadas de los paquetes.
- [cargar-historias.ts](../../../scripts/cargar-historias.ts) · 74 líneas · 1 prueba — Carga la historia por jornadas de los siete profesionales desde una copia local del repositorio privado de la empresa. Dentro: `FOLDERS`, `leerHistorias`, `cargarHistorias`.
- [cargar-recetas.ts](../../../scripts/cargar-recetas.ts) · 85 líneas · lo usa generar.ts · 1 prueba — Deja a cada profesional sus primeras recetas: las guarda y se las asigna por la activación con recibo de siempre. Dentro: `PRIMERAS`, `cargarRecetas`.
- [check-cognition-timeline.mjs](../../../scripts/check-cognition-timeline.mjs) · 61 líneas — Prueba en navegador la línea de análisis, con datos inventados.
- [check-legal-site.mjs](../../../scripts/check-legal-site.mjs) · 67 líneas — Comprueba las páginas legales.
- [classify-test-failures.mjs](../../../scripts/classify-test-failures.mjs) · 91 líneas — Separa los fallos de pruebas nuevos de los conocidos.
- [connections.ts](../../../scripts/connections.ts) · 236 líneas — Informe de conexiones: que falta, con que nombre, y si responde de verdad.
- [copy-child-releases.mjs](../../../scripts/copy-child-releases.mjs) · 21 líneas — Copia los paquetes hijos a la versión compilada.
- [diagnose-users.ts](../../../scripts/diagnose-users.ts) · 70 líneas — Diagnostico SOLO LECTURA de la tabla de usuarios. No escribe nada en la DB. Uso: tsx scripts/diagnose-users.ts.
- [drop-tenant-id-column.ts](../../../scripts/drop-tenant-id-column.ts) · 23 líneas — Migración: quita una columna antigua.
- [examen-real.ts](../../../scripts/examen-real.ts) · 58 líneas — Las cuarenta preguntas con los modelos de verdad. Se lanza a mano, nunca en CI: gasta.
- [fix-mojibake.mjs](../../../scripts/fix-mojibake.mjs) · 94 líneas — Arregla letras y tildes estropeadas.
- [gate-cognition-v2.ts](../../../scripts/gate-cognition-v2.ts) · 28 líneas — Informe de qué está probado de la mente V2.
- [gate-report.ts](../../../scripts/gate-report.ts) · 488 líneas · lo usa gate-cognition-v2.ts · 2 pruebas — Todas las comprobaciones con un solo veredicto (`pnpm gate`). Dentro: `checkSteps`, `auditSteps`, `allSteps`, `extractCounters`, `tailLines`.
- [logos-apps.py](../../../scripts/logos-apps.py) · 49 líneas — Prepara los logos de las aplicaciones: dibujo centrado sobre fondo transparente, 256 px, WebP.
- [mapa-capacidades.ts](../../../scripts/mapa-capacidades.ts) · 91 líneas — Cuenta qué está declarado y qué se usa de verdad: datos (kinds), eventos, piezas sin importar, variables de entorno.
- [mapa-codigo.ts](../../../scripts/mapa-codigo.ts) · 153 líneas — Escribe el mapa del código: cada carpeta y cada archivo con qué hace, su tamaño, quién lo usa y su enlace. Dentro: `headline`.
- [merge-runtime-secrets.py](../../../scripts/merge-runtime-secrets.py) · 31 líneas — Añade ajustes de GitHub a los que vienen de Doppler.
- [migrate-tenant-id.ts](../../../scripts/migrate-tenant-id.ts) · 32 líneas — Migración: rellena la empresa de cada registro.
- [migrate-tenant-membership.ts](../../../scripts/migrate-tenant-membership.ts) · 41 líneas — Migración: unifica la pertenencia de usuarios a empresas.
- [migrate-tenant-scope.ts](../../../scripts/migrate-tenant-scope.ts) · 28 líneas — Migración: añade la empresa al propietario de cada registro.
- [migrate-vertical-slice-records.ts](../../../scripts/migrate-vertical-slice-records.ts) · 100 líneas — Migración de registros antiguos a la forma actual.
- [pin-damask.ts](../../../scripts/pin-damask.ts) · 16 líneas — Imprime el pin C8 del paquete nativo de Agntia Damask. Uso: pnpm exec tsx scripts/pin-damask.ts.
- [pin-formacion.ts](../../../scripts/pin-formacion.ts) · 13 líneas — Imprime el pin C8 del paquete nativo de Agntia Formacion. Uso: pnpm exec tsx scripts/pin-formacion.ts.
- [pin-gestoria.ts](../../../scripts/pin-gestoria.ts) · 16 líneas — Imprime el pin C8 del paquete nativo de Agntia Gestoria. Uso: pnpm exec tsx scripts/pin-gestoria.ts.
- [pmv-agentes.ts](../../../scripts/pmv-agentes.ts) · 485 líneas · 17 pruebas — Prepara y prueba en local a los profesionales digitales. Dentro: `rosterFor`, `preparar`, `publicar`, `simulatedProvider`, `openSession`.
- [professional-corpus.ts](../../../scripts/professional-corpus.ts) · 107 líneas — Revisa, indexa y vincula un documento propio sin arrancar el chat ni los workers.
- [provision-acme-tenant.ts](../../../scripts/provision-acme-tenant.ts) · 197 líneas — Alta canónica del tenant `acme` (E06).
- [provision-agntia.ts](../../../scripts/provision-agntia.ts) · 159 líneas — Alta del tenant de la agencia y de su owner.
- [provision-client.ts](../../../scripts/provision-client.ts) · 208 líneas — Provisiona un cliente nuevo en un deployment ya arrancado. Uso: pnpm provision-client clientes/empresa-x.
- [provision-vertical-slice.ts](../../../scripts/provision-vertical-slice.ts) · 775 líneas · lo usa pmv-agentes.ts · 5 pruebas — Instalador reanudable del vertical slice. Dentro: `PROVISION_COLLECTION`, `PROVISION_STEPS`, `readInstallation`, `planProvision`, `applyProvision`.
- [provision-whatsapp.ts](../../../scripts/provision-whatsapp.ts) · 59 líneas — Prepara la conexión de WhatsApp de una empresa.
- [release-check.ts](../../../scripts/release-check.ts) · 35 líneas — Comprobaciones antes de publicar.
- [release-verify.ts](../../../scripts/release-verify.ts) · 35 líneas — Comprobaciones después de publicar.
- [repro-cognition-delivery-reuse.ts](../../../scripts/repro-cognition-delivery-reuse.ts) · 32 líneas — Reproduce un fallo de entrega de contexto con datos inventados.
- [restore.ts](../../../scripts/restore.ts) · 27 líneas — Devuelve una copia de archivos a su sitio, con el servidor parado.
- [rollback.ts](../../../scripts/rollback.ts) · 31 líneas — Lista versiones buenas y pide volver a una.
- [run-demo.ts](../../../scripts/run-demo.ts) · 80 líneas — Arranca la demostración completa (`pnpm demo:dev`).
- [secrets-check.ts](../../../scripts/secrets-check.ts) · 294 líneas — Comprueba qué llaves faltan, sin enseñarlas.
- [seed-acme.ts](../../../scripts/seed-acme.ts) · 999 líneas — E07: identidad, equipo, agentes y memorias del tenant `acme`.
- [seed-agency.ts](../../../scripts/seed-agency.ts) · 33 líneas — Carga datos de la agencia en desarrollo.
- [seed-business-schema.ts](../../../scripts/seed-business-schema.ts) · 44 líneas — Carga los tipos de datos de una empresa.
- [seed-demo.ts](../../../scripts/seed-demo.ts) · 339 líneas — Carga una empresa de ejemplo.
- [seed-sops-agency.ts](../../../scripts/seed-sops-agency.ts) · 87 líneas — Publica las SOPs de la agencia en un API ya arrancado.
- [smoke-deploy.ts](../../../scripts/smoke-deploy.ts) · 165 líneas — Prueba rápida de un despliegue real.
- [termux-control.sh](../../../scripts/termux-control.sh) · 73 líneas — Arranca y para la app en el móvil con Termux.
- [termux-db.mjs](../../../scripts/termux-db.mjs) · 26 líneas — Consulta la base local de Termux: estado, agentes, empresas e inventario.
- [termux-equipo.mjs](../../../scripts/termux-equipo.mjs) · 23 líneas — Publica a los profesionales en la base local de Termux.
- [termux-personal.mjs](../../../scripts/termux-personal.mjs) · 86 líneas — Abre la app personal en el móvil.
- [termux-sync.sh](../../../scripts/termux-sync.sh) · 43 líneas — Pone al día la copia del móvil.
- [trans-provider-readiness.mjs](../../../scripts/trans-provider-readiness.mjs) · 779 líneas · 1 prueba — Comprueba si los proveedores están listos, solo leyendo. Dentro: `REGISTRY_NAMES`, `CAMPAIGN_ONLY`, `unregisteredNames`, `SPECS`, `inspect`.
- [trans06-truth-diagnose.ts](../../../scripts/trans06-truth-diagnose.ts) · 163 líneas · 1 prueba — Diagnóstico de dónde sale cada dato. Dentro: `diagnose`, `render`, `DiagnosisConflict`, `Diagnosis`.
- [verify-server-dist.mjs](../../../scripts/verify-server-dist.mjs) · 55 líneas — Prueba que la versión compilada arranca.
- [verify-vertical-slice.ts](../../../scripts/verify-vertical-slice.ts) · 231 líneas — Comprueba el recorrido base de una empresa.
- [viva-reconcile-capabilities.ts](../../../scripts/viva-reconcile-capabilities.ts) · 17 líneas — Compara las capacidades diseñadas con las registradas.
- [viva-reconcile.ts](../../../scripts/viva-reconcile.ts) · 14 líneas — Lanza la comparación entre lo diseñado y lo que hay.
- [webstudio-pin.ts](../../../scripts/webstudio-pin.ts) · 8 líneas — Calcula la versión fijada de WebStudio.

## scripts/actors

Preparar fichas de profesionales.

- [compile.ts](../../../scripts/actors/compile.ts) · 75 líneas — Prepara la ficha publicable de un profesional desde git.

## scripts/antesala

Informe de la antesala.

- [informe.mjs](../../../scripts/antesala/informe.mjs) · 141 líneas — Control e informe del PR antesala - main. Determinista: solo lee Git. Sale con 1 si el PR no viene de antesala o si main quedaría distinto de lo auditado.
- [interruptor.mjs](../../../scripts/antesala/interruptor.mjs) · 5 líneas — Escribe «apagada» solo si la app lo dice sin dudas. Si no contesta, cuenta como encendida.

## scripts/audits

Auditorías automáticas del código.

- [anchors.ts](../../../scripts/audits/anchors.ts) · 205 líneas — Verifica los anclajes de bloques PowerShell contra el repo real, antes de aplicarlos.
- [bridge-wiring.ts](../../../scripts/audits/bridge-wiring.ts) · 86 líneas · lo usa bridges.ts · 1 prueba — Comprueba que un puente entre piezas se llama de verdad. Dentro: `hasExportedFunction`, `importsAndCalls`.
- [bridges.ts](../../../scripts/audits/bridges.ts) · 87 líneas — Auditoría de los puentes entre piezas.
- [coherence.ts](../../../scripts/audits/coherence.ts) · 37 líneas — Auditoría de coherencia general.
- [contracts-criterion.ts](../../../scripts/audits/contracts-criterion.ts) · 191 líneas · lo usa contracts.ts — Las funciones puras que deciden si un contrato se usa. Dentro: `escapeName`, `extractDeclarations`, `inferredAliases`, `isDeclarationLine`, `countUsage`.
- [contracts.ts](../../../scripts/audits/contracts.ts) · 292 líneas — Audita los contratos del dominio contra el USO real.
- [idempotency.ts](../../../scripts/audits/idempotency.ts) · 512 líneas · 1 prueba — Auditoría de marcas repetidas y defectos. Dentro: `isCommentLine`, `extractMarks`, `classify`, `ALLOWLIST_PATH`, `loadAllowlist`.
- [layers.ts](../../../scripts/audits/layers.ts) · 90 líneas — Auditoría de capas: quién puede importar a quién.
- [no-console.ts](../../../scripts/audits/no-console.ts) · 56 líneas — Auditoría de uso de `console`.
- [registry.ts](../../../scripts/audits/registry.ts) · 99 líneas · lo usan 3 · 1 prueba — La unica lista de auditorias del repo. Dentro: `AUDIT_CHECKS`, `AUDIT_REPORT_DIR_ENV`, `AuditCheck`.
- [report-dir.ts](../../../scripts/audits/report-dir.ts) · 25 líneas · lo usan 7 — Donde escribe su informe cada auditoria. Dentro: `auditReportPath`.
- [tenant-default.ts](../../../scripts/audits/tenant-default.ts) · 153 líneas — Busca usos fijos de la empresa por defecto.

## scripts/branding

Comprobación de paquetes de marca.

- [verify-artifacts.mjs](../../../scripts/branding/verify-artifacts.mjs) · 34 líneas — Comprueba los paquetes de marca antes de instalarlos. Dentro: `BRANDING_PACKAGES`, `verifyBrandingArtifacts`.

## scripts/ci

Comprobaciones de la CI.

- [check-dsn.cjs](../../../scripts/ci/check-dsn.cjs) · 57 líneas — Valida un DSN Postgres sin imprimir la contrasena. Lo usa .github/workflows/configure-prod-db.yml antes de tocar Fly.
- [sello.mjs](../../../scripts/ci/sello.mjs) · 40 líneas · 1 prueba — Decide si este código exacto ya pasó todas las pruebas, para no repetirlas. Ante la duda, dice que no. Dentro: `nombreDelSello`, `tieneSello`, `candidatos`.

## scripts/juego

Preparar los modelos 3D del juego y sacar capturas.

- [abre.mjs](../../../scripts/juego/abre.mjs) · 7 líneas — Saca un modelo guardado en un GLB normal que Blender abre, con texturas PNG. Uso: node abre.mjs robot-companero.glb /tmp/robot.glb.
- [aligera.mjs](../../../scripts/juego/aligera.mjs) · 20 líneas — Aligera un modelo sin tocar su forma.
- [banco.mjs](../../../scripts/juego/banco.mjs) · 22 líneas — Abre el juego de verdad en un navegador, sin servidor ni cuentas, y saca capturas.
- [figura.mjs](../../../scripts/juego/figura.mjs) · 33 líneas — Aligera un personaje con esqueleto y le pega la cara entera a la cabeza.
- [guarda.mjs](../../../scripts/juego/guarda.mjs) · 7 líneas — Guarda un modelo original entero en por-mejorar, comprimido sin perder forma ni movimientos.
- [moto.mjs](../../../scripts/juego/moto.mjs) · 18 líneas — Hace la moto grande o la pequeña turquesa: la pone mirando a +z, baja y acerca el manillar y la aligera.
- [muros.mjs](../../../scripts/juego/muros.mjs) · 27 líneas — Saca del modelo claro de un edificio sus paredes, suelos y techos para interiores.json.

## scripts/lib

Piezas comunes de las órdenes.

- [agency-bootstrap.ts](../../../scripts/lib/agency-bootstrap.ts) · 494 líneas · lo usan 3 · 4 pruebas — Alta idempotente del tenant de la agencia (fase 1). Dentro: `bootstrapAgency`, `seedProfileFacts`, `AgencyPricingTier`, `AgencyProfile`, `BootstrapAction`.
- [connections.ts](../../../scripts/lib/connections.ts) · 808 líneas · lo usan 2 · 2 pruebas — Una sola tabla dice que necesita el repo, con que nombre lo publica Doppler y como se comprueba en vivo. Dentro: `CONNECTIONS`, `CONNECTION_NAMES`, `resolveAll`, `resolveOne`, `envReader`.
- [pmv-enrollment-roster.ts](../../../scripts/lib/pmv-enrollment-roster.ts) · 15 líneas · lo usa pmv-agentes.ts · 1 prueba — Elige qué profesionales se dan de alta. Dentro: `selectEnrollmentRoster`.
- [professional-corpus.ts](../../../scripts/lib/professional-corpus.ts) · 100 líneas · lo usa professional-corpus.ts — Prepara y sube documentos revisados de un profesional. Dentro: `prepareProfessionalCorpus`, `ingestReviewedProfessionalDocument`.
- [provision-company.ts](../../../scripts/lib/provision-company.ts) · 46 líneas · lo usa provision-client.ts · 1 prueba — Registra una empresa y vincula su propietario existente en una sola transacción. Dentro: `provisionCompany`.
- [sops-seed-plan.ts](../../../scripts/lib/sops-seed-plan.ts) · 26 líneas · lo usa seed-sops-agency.ts · 1 prueba — Plan de carga de recetas en una empresa que ya existe. Dentro: `planificarCargaSops`, `PlanCargaSops`.
- [vertical-slice-bundle.ts](../../../scripts/lib/vertical-slice-bundle.ts) · 513 líneas · lo usan 4 · 6 pruebas — Contrato del bundle versionado de un cliente y su plan de instalación. Dentro: `BUNDLE_SCHEMA`, `bundleProfessionalProfileSchema`, `findSecretPaths`, `parseVerticalSliceBundle`, `normalizeCompanyName`.
- [viva-actor-activation.ts](../../../scripts/lib/viva-actor-activation.ts) · 3 líneas · 1 prueba — Reexporta la activación de profesionales del servidor.
- [viva-actor-publication.ts](../../../scripts/lib/viva-actor-publication.ts) · 97 líneas · lo usan 2 · 2 pruebas — Publica la identidad de un profesional. Dentro: `publishActorIdentity`.
- [viva-domain-plan.ts](../../../scripts/lib/viva-domain-plan.ts) · 99 líneas · lo usan 2 · 5 pruebas — Prepara el dominio de una empresa. Dentro: `compileTenantDomain`, `compileEnterpriseDomain`, `previewCompanyDefinition`.
- [viva-domain-publication.ts](../../../scripts/lib/viva-domain-publication.ts) · 47 líneas · lo usa provision-vertical-slice.ts · 1 prueba — Publica ese dominio. Dentro: `publishTenantDomain`.
- [viva-owner-preflight.ts](../../../scripts/lib/viva-owner-preflight.ts) · 33 líneas · lo usa provision-vertical-slice.ts · 1 prueba — Comprueba que el propietario existe y es único. Dentro: `preflightExistingOwner`.
- [viva-reconciliation.ts](../../../scripts/lib/viva-reconciliation.ts) · 108 líneas · lo usa viva-reconcile.ts · 1 prueba — Compara lo diseñado con lo que hay en git. Dentro: `readGitPin`, `buildReconciliation`, `readReconciliationInput`.
- [viva-representation-inventory.ts](../../../scripts/lib/viva-representation-inventory.ts) · 124 líneas · lo usa viva-reconciliation.ts · 1 prueba — Comprueba el inventario de pantallas. Dentro: `validateRepresentationInventory`, `RepresentationInventory`, `PinnedSourceReader`.

## scripts/libro

- [generar.ts](../../../scripts/libro/generar.ts) · 256 líneas · 1 prueba — Hace el libro leyendo el programa: una página por aplicación, agente, orden, receta, documento, ruta, aviso, interruptor, caja de datos, prueba y archivo. Dentro: `CODIGO`, `generar`.

## scripts/observe

Informes del observatorio.

- [api.ts](../../../scripts/observe/api.ts) · 28 líneas — Superficie HTTP: rutas montadas en app.ts y endpoints por fichero de rutas, con altas y bajas respecto al dia anterior.
- [arquitectura.ts](../../../scripts/observe/arquitectura.ts) · 49 líneas — Arquitectura: ciclos de imports, kernel sin dominio, fronteras entre capas, modulos con mas acoplamiento y dependencias externas.
- [auditorias.ts](../../../scripts/observe/auditorias.ts) · 16 líneas — Gates y auditorias del repo: el resultado de cada comando que ejecuta el workflow (typecheck, web, arquitectura, capacidades, auditorias, secretos, build) con su cola de salida, y que cambio respecto a ayer.
- [biopsia-diaria.ts](../../../scripts/observe/biopsia-diaria.ts) · 96 líneas — Biopsia diaria: los 30 dominios de la Biopsia-30 medidos cada dia con los criterios B01-B20 que se pueden calcular sin LLM.
- [campaign-report.ts](../../../scripts/observe/campaign-report.ts) · 142 líneas — Observatorio de campañas multiagente y de la documentación. Solo lee git (y, si se pasa, la lista de PR abiertos que el workflow saca de la API).
- [capacidades.ts](../../../scripts/observe/capacidades.ts) · 28 líneas — Capacidades y repos hijos: instaladores registrados, paquetes C8 del engine, artefactos vendorizados, workspaces de integracion y capacidades declaradas.
- [certificado.ts](../../../scripts/observe/certificado.ts) · 40 líneas — Certificado de una rama de entrega: junta gates, suite completa, conflictos con main y el mapa de convergencia en un veredicto con el SHA exacto.
- [chat-sonda.ts](../../../scripts/observe/chat-sonda.ts) · 78 líneas — Sonda de chat: envia UN mensaje a un agente del runtime desplegado y documenta que paso (eventos del stream, respuesta, error) y la traza del turno.
- [code-report.ts](../../../scripts/observe/code-report.ts) · 57 líneas — Informe de desarrollo del codigo para un periodo. Solo lee git y los resultados de gates que le pasa el workflow.
- [configuracion.ts](../../../scripts/observe/configuracion.ts) · 29 líneas — Configuracion: variables de entorno que lee el codigo frente a las documentadas (manual 06-CONFIGURACION, .env.example, README de infra).
- [convergencias.ts](../../../scripts/observe/convergencias.ts) · 74 líneas — Mapa de convergencia del codigo: para cada rama de entrega/cierre/convergencia (o las que se pasen con --ramas a,b,c): que trae frente a main, que ramas contiene ya, conflictos REALES con main y entre ellas (git merge-tree,…
- [dependencias.ts](../../../scripts/observe/dependencias.ts) · 31 líneas — Dependencias: paquetes desactualizados y vulnerabilidades conocidas, a partir de `pnpm outdated --format json -r` y `pnpm audit --json` que ejecuta el workflow.
- [direccion.ts](../../../scripts/observe/direccion.ts) · 85 líneas — Informe corto para dirección.
- [documentacion.ts](../../../scripts/observe/documentacion.ts) · 43 líneas — Deriva de la documentacion viva: rutas de codigo citadas que ya no existen, enlaces relativos rotos y frescura de cada documento frente al codigo que describe.
- [infra-observabilidad.ts](../../../scripts/observe/infra-observabilidad.ts) · 45 líneas — Lee el estado de las métricas, sin publicarlas.
- [ramas.ts](../../../scripts/observe/ramas.ts) · 28 líneas — Higiene de ramas: activas, paradas, ya integradas (borrables) y muy por detras de main.
- [recorrido-sonda.ts](../../../scripts/observe/recorrido-sonda.ts) · 81 líneas — Sonda del recorrido decisivo: varios turnos en el MISMO hilo, cada uno con su estado de pantalla (lo que la web manda en state), y comprobaciones sobre la traza de cada turno: respondio, paso por Cognition V2, conserva el…
- [repos-hijos.ts](../../../scripts/observe/repos-hijos.ts) · 54 líneas — Informe de los repositorios hijos. Solo lee.
- [resumen.ts](../../../scripts/observe/resumen.ts) · 104 líneas — Resumen del dia: indice de todos los informes y las señales de desvio que cada uno ha levantado.
- [rumbo.ts](../../../scripts/observe/rumbo.ts) · 66 líneas — Rumbo: hacia donde va el trabajo frente a la hoja de ruta (docs/manual/15-ROADMAP.md).
- [run-gates.ts](../../../scripts/observe/run-gates.ts) · 19 líneas — Ejecuta los gates del repo uno a uno y guarda {name, ok, seconds, tail} en JSON.
- [runtime-informes.ts](../../../scripts/observe/runtime-informes.ts) · 129 líneas — Informes del runtime desplegado: para cada empresa que administra el usuario de observacion trae el informe del Taller del director, el censo, los SOPs con su ensayo y las alertas.
- [superficies.ts](../../../scripts/observe/superficies.ts) · 34 líneas — Superficies (mega-apps y workspaces de la web): cuanto es real y cuanto demo. Cuenta llamadas a la API, texto de relleno, avisos "en construccion" y datos simulados.
- [tests-salud.ts](../../../scripts/observe/tests-salud.ts) · 73 líneas — Salud de las pruebas: resultado de la suite completa del dia (salida TAP de `pnpm test`), tests que cambian de estado respecto a ayer, los mas lentos y la cobertura de ficheros de test por zona.

## scripts/observe/lib

Piezas comunes de esos informes.

- [common.ts](../../../scripts/observe/lib/common.ts) · 47 líneas · lo usan 23 — Utilidades comunes de los informes diarios. Solo leen el repo. Dentro: `arg`, `git`, `lines`, `read`, `sourceFiles`.
- [domains.ts](../../../scripts/observe/lib/domains.ts) · 40 líneas · lo usan 2 — Los treinta dominios de la Biopsia-30 (docs/legacy/docs/biopsia-30/INDICE.md) mapeados a rutas de codigo. Dentro: `DOMAINS`, `domainsOf`, `Domain`.
- [graph.ts](../../../scripts/observe/lib/graph.ts) · 72 líneas · lo usan 2 — Grafo de imports del monorepo (estatico + import() dinamico con literal). Dentro: `buildGraph`, `cycles`, `ImportGraph`.
- [notebook-delta.ts](../../../scripts/observe/lib/notebook-delta.ts) · 12 líneas · lo usa runtime-informes.ts · 1 prueba — Compara versiones del cuaderno sin leer su texto. Dentro: `compareRevisions`, `Revision`.
- [runtime-client.ts](../../../scripts/observe/lib/runtime-client.ts) · 36 líneas · lo usan 3 — Cliente minimo del API desplegado para los informes del runtime. Credenciales solo por entorno (secretos de GitHub) Dentro: `RuntimeClient`, `Company`.

## scripts/search

Índice y prueba del buscador del patrimonio.

- [buscar.ts](../../../scripts/search/buscar.ts) · 29 líneas — Consulta del índice desde la terminal. pnpm buscar "misiones locales la laguna" pnpm buscar "peluqueria" --proyecto agntia-s-c-de-tenerife --limite 20 pnpm buscar "presupuesto" --chats dueño incluye los chats de ese dueño.
- [evaluar.ts](../../../scripts/search/evaluar.ts) · 62 líneas — Prueba de calidad con preguntas reales sobre el patrimonio. Cada pregunta tiene el documento que debe aparecer.
- [rastrear.ts](../../../scripts/search/rastrear.ts) · 253 líneas — Rastreador del patrimonio de información. Recorre los repositorios configurados (solo lectura) y los chats guardados en PostgreSQL, y escribe el índice del buscador.

## scripts/traduccion

- [comprueba.ts](../../../scripts/traduccion/comprueba.ts) · 86 líneas · 1 prueba — Comprueba las traducciones: que no falte ni sobre ninguna, que lleven las mismas variables y que tengan sus plurales. Dentro: `lee`, `compara`, `datosQueFaltan`, `pedidosDeLaWeb`, `catalogos`.
- [inventario.ts](../../../scripts/traduccion/inventario.ts) · 39 líneas — Cuenta los textos en español que ve la persona, archivo por archivo, leyendo el código de verdad y no líneas sueltas.

## scripts/transversal

Control de quién toca qué en trabajos en paralelo.

- [check-ownership.mjs](../../../scripts/transversal/check-ownership.mjs) · 72 líneas · 1 prueba — Impide que un carril toque archivos de otro o del código existente. Dentro: `globToRegExp`, `laneAllows`.

## scripts/transversal/ag12

Prueba del cambio de interlocutor.

- [sonda-transferencia.ts](../../../scripts/transversal/ag12/sonda-transferencia.ts) · 50 líneas — Prueba el cambio de interlocutor contra un servidor. Dentro: `probe`.

## scripts/voz-medir/pruebas

- [cadena.ts](../../../scripts/voz-medir/pruebas/cadena.ts) · 32 líneas — Micrófono simulado - SpeechGate + LiveEar + patience + CallAhead reales - oido.py real, a ritmo real.
- [cortas.py](../../../scripts/voz-medir/pruebas/cortas.py) · 7 líneas — Mide los silencios de cada voz en frases cortas.
- [oido_mide.py](../../../scripts/voz-medir/pruebas/oido_mide.py) · 19 líneas — Mide cuánto tarda el dictado propio en entender una frase.
- [repite.py](../../../scripts/voz-medir/pruebas/repite.py) · 17 líneas — Comprueba el dictado propio con el mismo audio repetido.
- [voces.py](../../../scripts/voz-medir/pruebas/voces.py) · 18 líneas — Graba la misma frase con cada voz y mide su volumen y sus silencios.
- [voces_oye.py](../../../scripts/voz-medir/pruebas/voces_oye.py) · 15 líneas — Pasa las voces grabadas por el dictado para ver si se entienden.
- [voz_mide.py](../../../scripts/voz-medir/pruebas/voz_mide.py) · 22 líneas — Mide lo que tarda la voz propia en empezar a hablar.
- [web.ts](../../../scripts/voz-medir/pruebas/web.ts) · 22 líneas — Prueba el dictado y el altavoz de la web con datos simulados.

## tools/image-pipeline

Generación de imágenes.

- [collect-company.py](../../../tools/image-pipeline/collect-company.py) · 29 líneas — Reúne imágenes comprobadas de la empresa en su carpeta.
- [generate.py](../../../tools/image-pipeline/generate.py) · 120 líneas — Genera imágenes si se pide a propósito.
