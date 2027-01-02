// El aviso de descargar al abrir El Mundo: reutiliza InstallAppNotice, va a /descargar, no tapa y no sale instalado.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), "utf8");

test("El Mundo muestra el aviso de descarga con InstallAppNotice y una X", () => {
  const casa = leer("../src/juego/Casa.tsx"), aviso = leer("../src/components/InstallAppNotice.tsx");
  assert.match(casa, /<InstallAppNotice descargar \/>/);
  assert.match(aviso, /descargar \? canDownloadApp : canOfferInstall/);
  assert.match(aviso, /txt\("Descargar la app"\)/);
  assert.match(aviso, /\/descargar\?l=fr" : "\/descargar"/);
  assert.match(aviso, /aria-label=\{txt\("Cerrar aviso de descarga"\)\}/);
  assert.match(aviso, /postponeInstall\(\); close\(true\)/);
});

test("el aviso no sale dentro de la app instalada ni tapa el contenido", () => {
  const lib = leer("../src/lib/install-app.ts"), css = leer("../src/juego/juego.css");
  assert.match(lib, /canDownloadApp = \(\): boolean => !isInstalled\(\) && !installPostponed\(\)/);
  assert.match(css, /\.jg \.app-install-notice--bar \{[^}]*position: static/);
});

test("el aviso se lee en español, inglés y francés", () => {
  const fr = JSON.parse(leer("../src/i18n/catalogos/fr.json")) as Record<string, string>;
  const en = JSON.parse(leer("../src/i18n/catalogos/en.json")) as Record<string, string>;
  assert.equal(fr["Descargar la app"], "Télécharger l'application");
  assert.equal(en["Descargar la app"], "Download the app");
  assert.ok(fr["Cerrar aviso de descarga"]);
  assert.ok(en["Cerrar aviso de descarga"]);
});
