# AG01 · Traspaso de instalación

> Rama: `campaign/install-ag1-ciberseguridad` · Repo hijo: `agntia-ciberseguridad` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

Eres el **pionero**: tu paquete es la plantilla y tu montaje lo usarán los otros nueve. Vas primero.

1. Cambia la base de tu PR #73 a `main` (rebase sobre `main` `253b17a7`; tu rama va +4/−4).
2. Generaliza `cyberInstallation` en `createApp` como `capabilityInstallations` (lista de
   `{ packageName, install(target) }`), en el mismo punto donde hoy instalas. Ciberseguridad
   pasa a ser la primera entrada.
3. Crea `apps/server/src/capability-installations.ts`: construye esa lista en el arranque real
   desde `CAPABILITY_PACKAGE_PINS` (JSON de pins con `artifactDigest`) y las dependencias de
   confianza (bridge, `resolveIdentity`, verificador del tarball). `index.ts` la pasa a
   `createApp`. Sin pin, nada se instala.
4. Crea `scripts/capability-pins.ts` y el script `pnpm capability:pins`, que imprime los pins
   (`manifestDigest` + `artifactDigest` del tarball de `vendor/`) de todos los paquetes registrados.
5. Mantén alpha.2. No subas a alpha.3 en esta pasada.
6. Avisa en tu informe cuando esté en `main`: desbloquea a los demás.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
