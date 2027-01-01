// Comprueba que Elia entiende lo que se le pide con el cuerpo, usa el NVIDIA gratis y se pasa a otro gratis si falla.
import assert from "node:assert/strict";
import test from "node:test";
import { DE_FUERA, createMotor } from "../apps/server/src/elia-motor.ts";
import { cleanRoomEnabled, cleanRoomMessages, eliaContextSwitchesFromEnv } from "../apps/server/src/elia.ts";
import { elige } from "../apps/server/src/elia-mente.ts";
import { ordenDe } from "../packages/domain/src/planes.ts";

test("sígueme, quédate y llévame; hablar de otra cosa no la mueve", () => {
  for (const t of ["Sígueme", "ven conmigo", "Elia, ven", "acompáñame"]) assert.equal(ordenDe(t), "sigue", t);
  for (const t of ["quédate aquí", "no me sigas", "Espérame aquí"]) assert.equal(ordenDe(t), "quieta", t);
  for (const t of ["llévame al faro", "vamos a los dragones", "quiero ir a la granja"]) assert.equal(ordenDe(t), "lleva", t);
  for (const t of ["¿qué color te gusta?", "mañana viene mi madre", "me siguen gustando las manzanas"]) assert.equal(ordenDe(t), undefined, t);
});
test("va adonde se le pide y no adonde se le dice que no", () => {
  assert.equal(elige("Llévame a ver los dragones", [])?.id, "dragones");
  assert.equal(elige("No, a los dragones no. Al faro.", [])?.id, "faro");
});
test("con la llave de NVIDIA piensa fuera, sin rodeos; si se cae, contesta otro gratis", async () => {
  const pedidos: { url: string; body: Record<string, unknown> }[] = [];
  const motor = createMotor({ url: "http://127.0.0.1:11434", model: "salamandra", waitMs: 1000, env: { ENVIDIA_API: "n", GEMINI_ELIA: "g" }, fetch: (async (url: string, init: RequestInit) => {
    pedidos.push({ url: String(url), body: JSON.parse(String(init.body)) });
    return String(url).includes("nvidia") ? new Response("", { status: 503 }) : Response.json({ choices: [{ message: { content: "Voy." } }] });
  }) as typeof fetch });
  assert.equal(motor.base, DE_FUERA);
  assert.equal((await motor.di(motor.base, [{ role: "user", content: "ven" }], 50)).texto, "Voy.");
  assert.deepEqual(pedidos[0]!.body.chat_template_kwargs, { enable_thinking: false }); assert.ok(pedidos[1]!.url.includes("google"));
  assert.equal(createMotor({ url: "http://127.0.0.1:11434", model: "salamandra", waitMs: 1000, env: {} }).base, "casa/salamandra");
});


test("clean room is the default and sends no Agntia context", () => {
  assert.equal(cleanRoomEnabled({}), true);
  assert.equal(cleanRoomEnabled({ ELIA_CLEAN_ROOM: "1" }), true);
  assert.equal(cleanRoomEnabled({ ELIA_CLEAN_ROOM: "0" }), false);
  const switches = eliaContextSwitchesFromEnv({});
  assert.deepEqual(Object.values(switches), Array(9).fill(false));
  assert.deepEqual(cleanRoomMessages("¿Quién eres?", { switches }), [{ role: "user", content: "¿Quién eres?" }]);
  assert.deepEqual(cleanRoomMessages("Hola", { switches: { identity: true } }).map((m) => m.role), ["system", "user"]);
});

test("clean room leaves local model inference defaults untouched", async () => {
  let body: Record<string, unknown> | undefined;
  const motor = createMotor({ url: "http://127.0.0.1:11434", model: "salamandra", waitMs: 1000, env: {}, fetch: (async (_url: string | URL | Request, init?: RequestInit) => {
    body = JSON.parse(String(init?.body));
    return Response.json({ message: { content: "Soy el modelo." } });
  }) as typeof fetch });
  const result = await motor.di("casa/salamandra", cleanRoomMessages("¿Quién eres?", { switches: eliaContextSwitchesFromEnv({}) }), 450);
  assert.equal(result.texto, "Soy el modelo.");
  assert.deepEqual(body?.messages, [{ role: "user", content: "¿Quién eres?" }]);
  assert.equal("options" in (body ?? {}), false);
});


test("cada fuente de contexto se activa de forma independiente", () => {
  const fixtures = {
    identity: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    userContext: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    rag: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    memory: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    lessons: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    history: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    cognition: { userContext: "USER_MARKER", rag: [{ texto: "RAG_MARKER" }], memories: [{ text: "MEMORY_MARKER" }], lesson: { id: "l", pregunta: "q", respuesta: "LESSON_MARKER", at: "now" }, cognition: "COGNITION_MARKER", history: [{ id: "h", de: "persona" as const, texto: "HISTORY_MARKER", at: "now" }] },
    examples: {},
  } as const;
  const markers: Record<string, string> = {
    identity: "IDENTIDAD_MARKER_NOT_EXPECTED",
    userContext: "USER_MARKER",
    rag: "RAG_MARKER",
    memory: "MEMORY_MARKER",
    lessons: "LESSON_MARKER",
    history: "HISTORY_MARKER",
    cognition: "COGNITION_MARKER",
  };
  for (const key of ["identity", "userContext", "rag", "memory", "lessons", "history", "cognition", "examples"] as const) {
    const switches = { identity: false, examples: false, rag: false, memory: false, lessons: false, history: false, cognition: false, userContext: false, autoLearn: false, [key]: true };
    const envKey = ({ identity: "ELIA_CONTEXT_IDENTITY", examples: "ELIA_CONTEXT_EXAMPLES", rag: "ELIA_CONTEXT_RAG", memory: "ELIA_CONTEXT_MEMORY", lessons: "ELIA_CONTEXT_LESSONS", history: "ELIA_CONTEXT_HISTORY", cognition: "ELIA_CONTEXT_COGNITION", userContext: "ELIA_CONTEXT_USER" } as const)[key];
    assert.equal(eliaContextSwitchesFromEnv({ [envKey]: "1" })[key], true, key);
    const messages = cleanRoomMessages("CURRENT_USER_MESSAGE", { switches, ...fixtures[key] });
    assert.equal(messages.at(-1)?.content, "CURRENT_USER_MESSAGE", key);
    if (key === "examples") {
      assert.ok(messages.some((m) => m.content.includes("Te he guardado la silla de la ventana")), "examples inject known sample turns only when enabled");
    } else if (key === "identity") {
      assert.equal(messages.filter((m) => m.role === "system").length, 1);
      assert.match(messages[0]!.content, /Eres Elia, un personaje de Agntia World/);
    } else {
      assert.ok(messages.some((m) => m.content.includes(markers[key]!)), key);
    }
    for (const other of ["USER_MARKER", "RAG_MARKER", "MEMORY_MARKER", "LESSON_MARKER", "HISTORY_MARKER", "COGNITION_MARKER"]) {
      if (key !== "userContext" || other !== "USER_MARKER") assert.equal(messages.some((m) => m.content.includes(other)), false, `${key} must not inject ${other}`);
    }
  }
  assert.equal(eliaContextSwitchesFromEnv({ ELIA_CONTEXT_AUTO_LEARN: "1" }).autoLearn, true);
});
