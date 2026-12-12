import { z } from "zod";
import { languageModelForProfile } from "../engine/language-model.ts";

// AG4_TEXT_PLAN_V1: no repository, command, credential or tool supplied by the caller.
export const planInput = z.strictObject({
  model: z.string().min(1).max(200),
  engine: z.enum(["pi", "opencode", "openhands"]),
  prompt: z.string().trim().min(1).max(32000),
});

export async function planText(input:z.infer<typeof planInput>, apiKey:string, signal:AbortSignal) {
  const model=languageModelForProfile({provider:"openrouter",model:input.model,apiKey});
  const result=await model.doGenerate({
    prompt:[
      {role:"system",content:"Planifica a partir del texto facilitado. Responde directamente. Solo si es necesario, indica supuestos, pasos y pruebas. No tienes acceso al repositorio, archivos ni herramientas. Nunca afirmes haber ejecutado cambios."},
      {role:"user",content:[{type:"text",text:input.prompt}]},
    ],
    maxOutputTokens:2048,
    abortSignal:AbortSignal.any([signal,AbortSignal.timeout(12000)]),
  });
  const text=result.content.flatMap(part=>part.type==="text"?[part.text]:[]).join("\n").trim();
  if(!text||text.length>32000||result.content.some(part=>part.type==="tool-call"))throw Error("INVALID_PLAN");
  return text;
}
