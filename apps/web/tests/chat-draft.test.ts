import assert from "node:assert/strict";
import test from "node:test";
import { addSuggestion, adoptDraft, attachFile, type ChatDraft, setDraftText } from "../src/shared/drafts/chat-draft.ts";
import { DraftShelf } from "../src/shared/drafts/draft-shelf.ts";

const file = { name: "a.txt" } as File;

test("lo escrito en una conversación no aparece en otra y sigue al volver", () => {
  const shelf = new DraftShelf<ChatDraft>(() => 1);
  setDraftText(shelf, "A", "privado");
  assert.equal(shelf.get("B"), undefined);
  setDraftText(shelf, "B", "otro");
  assert.equal(shelf.get("A")?.text, "privado");
});

test("un archivo que termina de subir tras cambiar de conversación se queda en la suya", async () => {
  const shelf = new DraftShelf<ChatDraft>(() => 1);
  let done!: (v: { id: string; name: string }) => void;
  const upload = attachFile(shelf, "A", file, () => new Promise((resolve) => { done = resolve; }));
  setDraftText(shelf, "B", "mirando otra");
  done({ id: "f", name: "a.txt" });
  await upload;
  assert.equal(shelf.get("A")?.attach?.kind, "ready");
  assert.equal(shelf.get("B")?.attach, null);
});

test("al cambiar de sesión no queda nada, ni lo que aún estaba subiendo", async () => {
  let session = 1;
  const shelf = new DraftShelf<ChatDraft>(() => session);
  setDraftText(shelf, "A", "de otra empresa");
  let done!: (v: { id: string; name: string }) => void;
  const upload = attachFile(shelf, "A", file, () => new Promise((resolve) => { done = resolve; }));
  session = 2;
  assert.equal(shelf.get("A"), undefined);
  done({ id: "f", name: "a.txt" });
  await upload;
  assert.equal(shelf.get("A"), undefined);
});

test("lo escrito antes de tener conversación pasa a la primera, sin pisar su borrador", () => {
  const shelf = new DraftShelf<ChatDraft>(() => 1);
  setDraftText(shelf, "", "hola");
  adoptDraft(shelf, "A");
  assert.equal(shelf.get("A")?.text, "hola");
  assert.equal(shelf.get(""), undefined);
  setDraftText(shelf, "", "suelto");
  adoptDraft(shelf, "A");
  assert.equal(shelf.get("A")?.text, "hola");
});

test("una sugerencia se añade a lo escrito y no lo borra", () => {
  assert.equal(addSuggestion("", "Idea"), "Idea");
  assert.equal(addSuggestion("Hola ", "Idea"), "Hola\nIdea");
  assert.equal(addSuggestion("Hola\nIdea", "Idea"), "Hola\nIdea");
});
