import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { META_BASE_URL, OPENROUTER_BASE_URL, type LaneProfile } from "../llm-config.ts";
import type { ProviderSpec } from "../kernel/config/provider-spec.ts";
import { normalizeModelSpec } from "./model-chain.ts";
/** LLAMADA_RAPIDA_V1 - sin decirlo, el modelo razona varios segundos antes de la primera palabra. */
function briefly(profile: LaneProfile, transport: typeof fetch = fetch): typeof fetch {
  const effort = profile.provider === "openrouter" ? { reasoning: { effort: "low" } } : profile.provider === "meta" ? { reasoning_effort: "low" } : null;
  return (url, init) => transport(url, effort && typeof init?.body === "string" ? { ...init, body: JSON.stringify({ ...JSON.parse(init.body), ...effort }) } : init);
}
/** Per-instance clients; no mutation of provider globals across concurrent lanes. */
export function languageModelForProfile(profile: LaneProfile, transport?: typeof fetch) {
  if (profile.quick) {
    const { quick: _, ...usual } = profile;
    return languageModelForProfile(usual, briefly(profile, transport));
  }
  const options = { apiKey: profile.apiKey, ...(transport ? { fetch: transport } : {}) };
  if (profile.provider === "meta") {
    if ((profile.baseUrl ?? META_BASE_URL).replace(/\/+$/, "") !== META_BASE_URL) throw Error("META_ENDPOINT_INVALID");
    return createOpenAI({ ...options, baseURL: META_BASE_URL }).chat(profile.model);
  }
  if (profile.provider === "openrouter" || profile.provider === "openai")
    return createOpenAI({
      ...options,
      ...(profile.baseUrl || profile.provider === "openrouter"
        ? { baseURL: profile.baseUrl ?? OPENROUTER_BASE_URL }
        : {}),
    }).chat(profile.model);
  if (profile.provider === "anthropic")
    return createAnthropic({ ...options, ...(profile.baseUrl ? { baseURL: profile.baseUrl } : {}) })(profile.model);
  if (profile.provider === "google")
    return createGoogleGenerativeAI({ ...options, ...(profile.baseUrl ? { baseURL: profile.baseUrl } : {}) })(
      profile.model,
    );
  throw Error("LLM_PROVIDER_UNSUPPORTED");
}
/** Legacy model chains keep their ordering, with each matched profile's endpoint. */
export function configuredModelForSpec(spec: string, profiles: (ProviderSpec | undefined)[], quick = false) {
  const profile = profiles.find(
    (candidate) =>
      candidate?.apiKey && normalizeModelSpec(`${candidate.provider}/${candidate.model}`) === normalizeModelSpec(spec),
  );
  return profile ? languageModelForProfile(quick ? { ...profile, quick: true } : profile) : undefined;
}
