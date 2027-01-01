// El botón de cuatro, la ventana de enviar, el Atrás del móvil y el chat nuevo: lo que no puede volver a romperse.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { anda } from "../src/lib/atras";
import { escritoDe } from "../src/workspaces/drive-v1/enviar";
import { comoArchivo, dicho, enlaceRed, paraAgente, REDES, zonas } from "../src/workspaces/piel-v1/envio";

const lee = (ruta: string) => readFileSync(new URL(`../src/${ruta}`, import.meta.url), "utf8");
const envio = { titulo: "Panadería Alba", texto: "Clientes. En conversación.\nValor: 850 €" };

test("Atrás no da vueltas: volver a un sitio borra lo de después", () => {
  let c: string[] = ["today"];
  for (const v of ["apps", "clientes", "apps"]) c = anda(c, v);
  assert.deepEqual(c, ["today", "apps"]);
  assert.deepEqual(anda(c, "today"), ["today"]);
});

test("a las redes se va con el texto puesto y nunca a otra web", () => {
  const casas = { whatsapp: "wa.me", telegram: "t.me", x: "x.com", linkedin: "www.linkedin.com", facebook: "www.facebook.com" };
  for (const [red] of REDES) {
    const u = new URL(enlaceRed(red, { ...envio, texto: "ñ&?#\n".repeat(2000) }));
    assert.equal(u.protocol, "https:"); assert.equal(u.host, casas[red]);
    assert.ok([...u.searchParams.values()].some((v) => v.startsWith("Panadería Alba")));
  }
});

test("cada archivo va a una zona donde encaja, y el texto viaja como archivo de texto", async () => {
  assert.ok(zonas("image/png").every((z) => z.id !== "audio" && z.id !== "documentos"));
  assert.ok(zonas("video/mp4").some((z) => z.id === "videos"));
  assert.ok(zonas().some((z) => z.id === "documentos"));
  const f = await comoArchivo({ ...envio, titulo: "Factura 3/2026: Alba" });
  assert.equal(f.name, "Factura 3 2026 Alba.txt"); assert.match(await f.text(), /850 €/);
});

test("al agente le llega el nombre y el texto, sin repetir el título", () => {
  assert.match(paraAgente(envio), /«Panadería Alba»[\s\S]*850 €/);
  assert.equal(dicho({ titulo: "Hola", texto: "Hola" }), "Hola");
});

test("un documento se manda como texto, párrafo a párrafo", () => {
  assert.equal(escritoDe({ type: "doc", content: [{ type: "heading", content: [{ type: "text", text: "Hola" }] }, { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "uno" }] }] }] }] }), "Hola\nuno\n");
});

test("«Nuevo chat» se ve en el móvil y todos los botones abren uno limpio", () => {
  const app = lee("App.tsx");
  assert.doesNotMatch(app, /chats\.open\([^)]*, true\)/, "un chat nuevo solo se abre con abreChat, que lo limpia y avisa si falla");
  assert.match(app, /activeChat\.restart\(\)/);
  assert.doesNotMatch(lee("design-system/claro-v3.css"), /v2-search-pill, \.v2-btn-new\) \{ display: none/);
  assert.match(lee("components/chat/AgentTimeline.tsx"), /if \(!vista\) return/);
});

test("el buscador y las hojas tienen la salida siempre a la vista", () => {
  assert.match(lee("components/CommandPalette.tsx"), /aria-label=\{txt\("Cerrar"\)\}/);
  assert.match(lee("workspaces/piel-v1/piel.css"), /\.pz-sheet > header \{ position: sticky/);
});
