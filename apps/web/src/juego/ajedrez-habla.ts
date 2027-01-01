// El ajedrez en el idioma de la persona: les da las frases a los tutores y entiende una jugada dicha en inglés o en francés.
import { idioma } from "../i18n";
import { ponHabla } from "../../../../packages/domain/src/ajedrez/habla";
import { FRASES } from "./ajedrez-textos";

const lengua = idioma();
ponHabla(lengua === "es" ? null : { lengua, frase: (es) => FRASES[lengua][es] ?? es });

const INGLES: [RegExp, string][] = [
  [/\bn?o-o-o\b|\b(?:castle|castling)s?\s+(?:long|queen ?side)\b|\b(?:long|queen ?side)\s+castl(?:e|es|ing)\b/g, "enroque largo"], [/\b(?:castle|castling)s?\s+(?:short|king ?side)\b|\b(?:short|king ?side)\s+castl(?:e|es|ing)\b/g, "enroque corto"], [/\bcastl(?:e|es|ing)\b/g, "enroque"],
  [/\b(?:what if|how about|what about)\b/g, "que tal si"], [/\b(?:can|could|may) i\b/g, "puedo"], [/\bshould i\b/g, "deberia"], [/\bis it (?:good|ok|okay|fine)\b/g, "esta bien"], [/\bdo ?n[o']?t\b/g, "no"],
  [/\b(?:what|which)\b/g, "que"], [/\bhow\b/g, "como"], [/\bwhy\b/g, "por que"], [/\bwhen\b/g, "cuando"], [/\bwhere\b/g, "donde"], [/\bwho\b/g, "quien"], [/\b(?:explain|tell me)\b/g, "explica"],
  [/\bpawns?\b/g, "peon"], [/\b(?:knights?|horses?)\b/g, "caballo"], [/\bbishops?\b/g, "alfil"], [/\b(?:rooks?|castles?|towers?)\b/g, "torre"], [/\bqueens?\b/g, "reina"], [/\bkings?\b/g, "rey"],
  [/\b(?:takes?|captures?|taking|eats?|x)\b/g, "come"], [/\b(?:promot\w*|becomes?)\b/g, "corona"], [/\b(?:moves?|plays?|put)\b/g, "mueve"], [/\b(?:to|on|onto)\b/g, "a"], [/\b(?:the|my|your|i|a(?= (?:peon|caballo|torre|reina)))\b/g, " "],
];
const FRANCES: [RegExp, string][] = [
  [/\bgrand roque\b|\broque\w* long\b/g, "enroque largo"], [/\bpetit roque\b|\broque\w* court\b/g, "enroque corto"], [/\broqu\w+\b/g, "enroque"],
  [/\b(?:et si|ca donne quoi si|que penses-tu de|tu penses quoi de)\b/g, "que tal si"], [/\b(?:est-ce que je peux|je peux|puis-je|on peut)\b/g, "puedo"], [/\b(?:je devrais|est-ce que je dois)\b/g, "deberia"], [/\bc'est bien\b/g, "esta bien"], [/\bnon\b/g, "no"],
  [/\b(?:pourquoi)\b/g, "por que"], [/\b(?:comment)\b/g, "como"], [/\b(?:quand)\b/g, "cuando"], [/\bou est\b/g, "donde"], [/\b(?:qu'est-ce que|quoi|quel|quelle|quels|quelles)\b/g, "que"], [/\bqui\b/g, "quien"], [/\b(?:explique|dis-moi)\b/g, "explica"],
  [/\bpions?\b/g, "peon"], [/\b(?:cavaliers?|chev(?:al|aux))\b/g, "caballo"], [/\bfous?\b/g, "alfil"], [/\btours?\b/g, "torre"], [/\b(?:dames?|reines?)\b/g, "reina"], [/\brois?\b/g, "rey"],
  [/\b(?:prend|prends|prendre|mange|manger|capture|x)\b/g, "come"], [/\b(?:promotion|promeut|se transforme en|devient)\b/g, "corona"], [/\b(?:bouge|bouger|joue|jouer|mets|deplace|va|vais|aller)\b/g, "mueve"], [/\b(?:en|a|vers|sur)\b/g, "a"], [/\b(?:le|la|les|mon|ma|je|un|une|ton|ta)\b|\bl'/g, " "],
];
/** Lo mismo, con las palabras de ajedrez en español, que es lo que sabe leer `lee`. En español no toca nada. */
export function alEspanol(texto: string, de = lengua as string): string {
  if (de !== "en" && de !== "fr") return texto;
  // En francés, la F de «Ff3» es el alfil («fou»).
  let t = de === "fr" ? texto.replace(/\bF(?=[a-h]?[1-8]?x?[a-h][1-8]\b)/g, "A").replace(/\bP(?=[a-h][1-8]\b)/g, "") : texto;
  t = t.toLowerCase().replace(/[’‘]/g, "'"); if (de === "fr") t = t.normalize("NFD").replace(/\p{M}/gu, "");
  for (const [que, por] of de === "en" ? INGLES : FRANCES) t = t.replace(que, por);
  return t.replace(/\s+/g, " ").trim();
}
const SI = { es: /^(s[ií]|vale|seguro|dale|venga|muevo igual|mu[eé]vela|hazla|s[ií],? seguro)$/, en: /^(yes|yeah|yep|ok|okay|sure|go|go on|do it|play it|move it|move anyway)$/, fr: /^(oui|ouais|ok|daccord|sur|sûr|vas ?y|allez|joue le|joue quand meme|fais le)$/ };
const NO = { es: /^(no|espera|lo pienso|mejor no|no espera)$/, en: /^(no|nope|wait|no wait|let me think|better not)$/, fr: /^(non|attends|non attends|je reflechis|je réfléchis|plutot pas|plutôt pas)$/ };
export const esSi = (t: string) => SI.es.test(t) || SI[lengua].test(t), esNo = (t: string) => NO.es.test(t) || NO[lengua].test(t);
/** «Cf3» con las letras de cada idioma: Nf3 en inglés, Cf3 en francés. Por dentro se apunta siempre en español. */
const LETRAS: Record<string, Record<string, string>> = { en: { C: "N", A: "B", T: "R", D: "Q", R: "K" }, fr: { A: "F" } };
export const apuntada = (nota: string, de = lengua as string): string => LETRAS[de] ? nota.replace(/[CATDR]/g, (c) => LETRAS[de]![c] ?? c) : nota;
