import assert from "node:assert/strict";
import test from "node:test";
import { siteLinks } from "../src/landing/sitio-enlaces.ts";

test("en www el acceso va a la app; en la prueba, a la pantalla de entrada de al lado", () => {
  assert.deepEqual(siteLinks({ pathname: "/" }), { base: "/", login: "https://app.agntiapro.com/?acceso=1", legal: false });
  assert.equal(siteLinks({ pathname: "/legal/" }).legal, true);
  assert.deepEqual(siteLinks({ pathname: "/sitio/" }), { base: "/sitio/", login: "/?acceso=1", legal: false });
  assert.equal(siteLinks({ pathname: "/sitio/legal/" }).legal, true);
});
