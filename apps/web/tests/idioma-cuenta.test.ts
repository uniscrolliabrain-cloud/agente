// El idioma de la cuenta se aplica al entrar y sustituye al del aparato.
import assert from "node:assert/strict";
import { test } from "node:test";
import { aplicaIdiomaDeCuenta, cargaIdioma } from "../src/i18n/index.ts";

test("aplica el idioma de la cuenta y pide recargar solo si cambia", async () => {
  await cargaIdioma("es");
  assert.equal(aplicaIdiomaDeCuenta("fr"), true);
  assert.equal(aplicaIdiomaDeCuenta("nada"), false);
  await cargaIdioma("fr");
  assert.equal(aplicaIdiomaDeCuenta("fr"), false);
  await cargaIdioma("es");
});
