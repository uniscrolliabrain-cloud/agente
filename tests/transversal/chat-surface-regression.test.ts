import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path: string) => readFileSync(new URL("../../apps/web/src/" + path, import.meta.url), "utf8");

test("full chat excludes alternate floating presentation", () => {
  const app = read("App.tsx");
  assert.match(app, /chatSurfaceVisible = view === "chat" \|\| split === "chat"/);
  for (const name of ["chatDockActive", "mobileSheetOpen", "showChatFab"]) {
    assert.match(app, new RegExp("const " + name + " = [^;]*!chatSurfaceVisible"));
  }
});

test("primary surface excludes persistent engineering selectors", () => {
  const panel = read("components/chat-ux-v2/ChatPanelUX.tsx");
  assert.doesNotMatch(panel, /<(PersonaSelector|RoleSelector|CognitionTimeline|SuggestionChips)\b/);
  assert.match(panel, /onSend=\{chat\.send\}/);
  assert.match(panel, /sendDisabled=\{chat\.sendDisabled\}/);
  assert.doesNotMatch(read("components/chat-ux-v2/ChatComposerUX.tsx"), /<SopCatalogChip\b/);
});

test("cached thread is checked against current session list", () => {
  const source = read("hooks/useThreads.ts");
  assert.match(source, /reconcileThreads\(list,/);
  assert.match(source, /activeId: enabled && verifiedRevision === revision/);
  assert.match(source, /!session\.isCurrent\(\)/);
});

test("late streaming events remain bound to the active thread", () => {
  assert.match(read("hooks/useChat.ts"), /abortRef\.current === controller && session\.isCurrent\(\) && activeThreadRef\.current === threadId/);
});

test("drawer preserves mobile controls and reveals messages on send", () => {
  const source = read("components/SidebarChat.tsx");
  assert.doesNotMatch(source, /QUICK_PROMPTS|Habla con tu equipo/);
  assert.match(source, /onRevealMobileBody\?\.\(\);\s*return chat\.send\(text, attachment\)/);
  assert.match(source, /multimodal=\{multimodal\}/);
});

test("nothing removed from the main surface is lost", () => {
  const options = read("components/chat-ux-v2/ChatOptions.tsx");
  for (const name of ["PersonaSelector", "RoleSelector", "SuggestionChips", "SopCatalogChip", "CognitionTimeline"])
    assert.match(options, new RegExp("<" + name + "\\b"));
  assert.match(read("components/chat-ux-v2/ChatPanelUX.tsx"), /<ChatOptions\b/);
  for (const surface of ["components/chat-ux-v2/ChatPanelUX.tsx", "components/SidebarChat.tsx"])
    assert.match(read(surface), /chat\.interlocutor && <TransversalInbox/);
});
