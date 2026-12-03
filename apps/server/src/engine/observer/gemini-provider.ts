import { languageModelForProfile } from "../language-model.ts";
import type { DiagnosticPorts } from "./diagnostic-session.ts";

type Input = Parameters<DiagnosticPorts["inferAuthorized"]>[0];

/** Transport only. Caller must enforce consent, admission and durable accounting. */
export function createObserverGeminiTransport(env: NodeJS.ProcessEnv = process.env, transport?: typeof fetch) {
  if (env.OBSERVER_LLM_ENABLED !== "true") throw Error("OBSERVER_DISABLED");
  const apiKey = env.OBSERVER_LLM_API_KEY?.trim();
  const model = env.OBSERVER_LLM_MODEL?.trim();
  if (!apiKey || !model || !/^gemini-[a-zA-Z0-9.-]{1,100}$/.test(model)) throw Error("OBSERVER_PROFILE_INVALID");
  const send=transport??fetch;
  return async (input: Input, signal: AbortSignal, beforeDispatch?:()=>Promise<void>): Promise<string> => {
    let dispatched=false;
    const guardedTransport:typeof fetch=async(resource,init)=>{
      const endpoint=new URL(resource instanceof Request?resource.url:String(resource));
      if(endpoint.origin!=="https://generativelanguage.googleapis.com"||endpoint.username||endpoint.password||
        !endpoint.pathname.endsWith("/models/"+model+":streamGenerateContent"))throw Error("OBSERVER_DESTINATION_DENIED");
      if(dispatched)throw Error("OBSERVER_ADMISSION_ALREADY_USED");
      await beforeDispatch?.();
      signal.throwIfAborted();init?.signal?.throwIfAborted();
      if(dispatched)throw Error("OBSERVER_ADMISSION_ALREADY_USED");
      dispatched=true;
      return send(resource,{...init,redirect:"error"});
    };
    const client=languageModelForProfile({provider:"google",model,apiKey},guardedTransport);
    signal.throwIfAborted();
    const data = JSON.stringify({ question: input.question, evidence: input.evidence, history: input.history ?? [] });
    if (Buffer.byteLength(data, "utf8")+Buffer.byteLength(input.instructions,"utf8") > 64000) throw Error("OBSERVER_INPUT_BUDGET");
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(30000)]);
    try {
      const result = await client.doStream({ prompt: [
        { role: "system", content: input.instructions },
        { role: "user", content: [{ type: "text", text: data }] },
      ], maxOutputTokens: 4096, abortSignal: deadline });
      const reader = result.stream.getReader();
      let answer = "";
      const cancel = () => { void reader.cancel().catch(() => {}); };
      deadline.addEventListener("abort", cancel, { once: true });
      try {
        deadline.throwIfAborted();
        while (true) {
          const next = await reader.read();
          deadline.throwIfAborted();
          if (next.done) break;
          const part = next.value;
          if (part.type === "error" || part.type.startsWith("tool-")) throw Error("OBSERVER_TEXT_ONLY");
          if (part.type === "text-delta") answer += part.delta;
          if (answer.length > 24000) throw Error("OBSERVER_OUTPUT_BUDGET");
        }
      } finally {
        deadline.removeEventListener("abort", cancel);
        void reader.cancel().catch(() => {});
        reader.releaseLock();
      }
      if (!answer.trim()) throw Error("OBSERVER_EMPTY_RESPONSE");
      return answer;
    } catch {
      throw Error(deadline.aborted ? "OBSERVER_CANCELLED" : "OBSERVER_PROVIDER_FAILED");
    }
  };
}
