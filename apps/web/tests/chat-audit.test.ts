// Regresiones de la auditoría del chat del 22 de diciembre de 2026.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const COMPOSERS = ["components/ChatInput.tsx", "components/chat-ux-v2/ChatComposerUX.tsx"];

test("DEEP-003: el cajón solo se vacía si el mensaje se ha admitido, y una edición en curso hace esperar", () => {
  for (const file of COMPOSERS)
    assert.match(read(file), /if \(onSend\(value\.trim\(\), attachment\) === false\) return;\s*setValue\(""\)/);
  const hook = read("hooks/useChat.ts");
  assert.match(hook, /sendDisabled: [^\n]*\bediting\b/);
  assert.match(hook, /editFlight\.current \|\| !threadVersion\.current\) return false;/);
});

test("AUD-003: la edición a medias se guarda en memoria y se recupera al volver", () => {
  const editor = read("components/chat/InlineResponseEditor.tsx");
  assert.match(editor, /useState\(\(\) => responseDrafts\.get\(messageId\)\)/);
  assert.match(editor, /responseDrafts\.set\(messageId, base !== null && draft !== base/);
  for (const file of ["shared/drafts/draft-shelf.ts", "shared/drafts/response-drafts.ts", "shared/drafts/useChatDraft.ts"])
    assert.doesNotMatch(read(file), /localStorage\.|sessionStorage\.|indexedDB/);
});
