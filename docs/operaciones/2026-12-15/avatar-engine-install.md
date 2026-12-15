# Avatar Engine — integración inicial
Origen: uniscrolliabrain-cloud/agntiapro-avatar-engine commit 2fce15e92479ba396c2173e1c3a7b2673f5840b6. Copia vendorizada del planificador puro, no dependencia SaaS. El adaptador nativo utiliza C8, manifiesto normalizado y pin. No se modifica la política del kernel ni se concede permiso/bundle a ningún tenant.

Para generar el pin de despliegue: pnpm exec tsx -e 'import { avatarPin } from "./apps/server/src/avatar-installation.ts"; console.log(JSON.stringify([avatarPin]))'. Incorporar el pin a la configuración confiable CHILD_CAPABILITY_PACKAGE_PINS o al nombre real que consuma el bootstrap (ver index.ts/config.ts); preservar otros pins. No activar sin revisar configuración y grants. El workspace aparece en navegación; fixtures solo en sesión demo, sesión real permanece desconectada. Plan local sin upload ni render.

Pruebas propuestas: pnpm exec tsx --test tests/avatar-engine-install.test.ts; pnpm typecheck; build web. No ejecutadas desde el conector. No hay reconstrucción, GPU, assets, voz ni integración Unreal todavía. No desplegado.
