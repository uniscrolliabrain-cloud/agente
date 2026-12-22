// Regresiones de la auditoría del chat del 22 de diciembre de 2026.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { requestOf } from "../src/lib/asked-turn.ts";
import { sentText } from "../src/components/chat/sent-text.ts";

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

test("DEEP-002: el archivo enviado se ve en el mensaje, sin repetir su nombre", () => {
  const attachment = { id: "f", name: "informe.pdf" };
  assert.equal(sentText({ content: "Adjunto: informe.pdf", attachment }), "");
  assert.equal(sentText({ content: "Mira esto", attachment }), "Mira esto");
  assert.equal(sentText({ content: "Adjunto: informe.pdf" }), "Adjunto: informe.pdf");
  for (const file of ["components/MessageBubble.tsx", "components/chat-ux-v2/MessageBubbleUX.tsx"])
    assert.match(read(file), /<SentMessage message=\{message\} \/>/);
});

test("DEEP-010: soltar una conversación con el chat abierto no lo duplica", () => {
  assert.match(read("App.tsx"), /threads\.select\(target\.id\);[^}]*if \(view !== "chat"\) setSplit\("chat"\);/);
});

test("DEEP-007: encargar al agente de código corta el dictado antes de enviar", () => {
  assert.match(read(COMPOSERS[0]), /!canDelegate\) return;\s*hush\(\);\s*setDelegating\(true\)/);
  assert.match(read(COMPOSERS[1]), /!value\.trim\(\)\) return;\s*endVoice\(\);\s*setDelegating\(true\)/);
});

test("DEEP-008: con el historial bloqueado se dice qué hacer, sin simular una espera", () => {
  for (const file of COMPOSERS)
    assert.match(read(file), /if \(historyBlocked\) \{ setReopen\(true\); return; \}\s*if \(sendDisabled\) waiting\.queue\(\)/);
  for (const file of ["components/SidebarChat.tsx", "components/chat-ux-v2/ChatPanelUX.tsx"])
    assert.match(read(file), /historyBlocked=\{chat\.historyBlocked\}/);
  assert.match(read("hooks/useChat.ts"), /historyBlocked && !streaming \? \{ reopen \}/);
});

test("DEEP-009: la pantalla deja de rodar cuando la respuesta ya está escrita y quieta", () => {
  const list = read("components/chat-ux-v2/MessageListUX.tsx");
  assert.match(list, /following = streaming \|\| \(closing !== null && resting !== closing\)/);
  assert.equal(list.match(/setResting\(closing\); return;/g)?.length, 2);
  assert.match(read("components/chat-ux-v2/MessageBubbleUX.tsx"), /settled && live === "closing"\) onSettled\?\.\(message\.id\)/);
});

test("DEEP-004: aclarar a quién va dirigida una petición conserva su texto y su archivo", () => {
  const attachment = { id: "f", name: "informe.pdf" };
  const shown = { id: "2", role: "user" as const, content: "Marcos", timestamp: "" };
  const asked = { id: "2", text: "Escríbele esto", attachment, chosen: { kind: "persona" as const, personaId: "marcos" }, shownAs: "Marcos" };
  assert.deepEqual(requestOf(shown, asked), asked);
  // Tras recargar no hay memoria del envío: se usa lo guardado en el mensaje.
  assert.deepEqual(requestOf({ ...shown, content: "Adjunto: informe.pdf", attachment }, null), { text: "", attachment });
  assert.deepEqual(requestOf(shown, { ...asked, id: "otro" }), { text: "Marcos" });
  assert.match(read("hooks/useChat.ts"), /send\(request\.text, request\.attachment, candidate\.ref, undefined, candidate\.display\.displayName\)/);
});
