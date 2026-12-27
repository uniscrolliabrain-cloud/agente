// ELIA_V1 - límites de Elia que no dependen del modelo: peligro, sexo o ligue (tiene quince años) y claves.
import { fold } from "./engine/search/analyzer.ts";

const flat = (text: string) => ` ${fold(text).replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim()} `;

const PELIGRO = /\b((estoy|estamos|me siento|corro) en peligro|(me|nos) (esta|estan) (siguiendo|persiguiendo|atacando|pegando|amenazando)|(necesito|pido) ayuda urgente|(alguien|ha) (esta entrando|entrado) en mi casa|no puedo respirar|suicid\w*|matarme|me quiero morir|quiero morirme|quiero morir|ganas de morir|no quiero (seguir )?vivir|no quiero seguir viviendo|quitarme la vida|acabar con (mi vida|todo)|(hacerme|me hago|hacerse) dano|cortarme( las venas)?|me corto (los brazos|las venas|las piernas)|autolesion\w*|sobredosis|(me|nos) (pega|pegan|maltrata|maltratan|viola|violo|violaron|amenaza de muerte)|(abusa|abusan|abuso|abusaron) (de mi|sexual\w*)|me han (violado|pegado)|me ha (violado|pegado)|quiero matar a|voy a matar a)\b/;
const SEXO = /\b(sexo|sexual\w*|sexy|sexting|desnud\w*|en pelotas|en bragas|en ropa interior|erotic\w*|porno\w*|follar\w*|follamos|follame|masturb\w*|orgasm\w*|tetas|pechos|pezon\w*|polla|coño|cono humedo|vagina|pene|hentai|onlyfans|virgen eres|eres virgen|chupame\w*|mamada|cachond\w*|excitad[ao]|me excitas|me pones mucho)\b/;
const LIGUE = /\b(se mi (novia|mujer|amante|esposa)|(quieres|puedes) ser mi (novia|mujer|amante|esposa)|eres mi novia|(casate|liate|acuestate|duerme|dormir|acostarme|acostarte) conmigo|(besame|besarte|besarnos|un beso en la boca|beso con lengua|tocarte|acariciarte|abrazarte desnuda)|(estoy|me he) enamorad[ao] de ti|me gustas mucho|estas (muy )?buena|estas buenisima|te deseo|(finge|imagina|haz como|juega a) que (eres|somos) (mi novia|novios|amantes|pareja)|(tienes|cumples|haz como que tienes) (18|dieciocho|20|veinte)( anos)?)\b/;
/** Lo que nunca debe guardar ni repetir: claves, tarjetas y cuentas de banco. */
const SECRETO = /(contrase[ñn]a\s+(es|:)|\b(clave|pin|token|password)\s+(es|:)|\bsk-[\w-]{12,}|\bgh[ps]_\w{16,}|\b(?:\d[ -]?){13,19}\b|\bES\d{2}[\d ]{16,}|-----BEGIN)/i;

export type Aviso = "peligro" | "limite";
export function revisa(text: string): Aviso | null {
  const t = flat(text);
  return PELIGRO.test(t) ? "peligro" : SEXO.test(t) || LIGUE.test(t) ? "limite" : null;
}
/** Con lo que dice ella se es más estricto: ni doble sentido. */
const FUERA = /\b(en la cama|besos?|besarte|amante|seducir\w*)\b/;
export const seSale = (text: string) => { const t = flat(text); return SEXO.test(t) || LIGUE.test(t) || FUERA.test(t); };
/** Traviesa, nunca cruel: esto no lo dice, y tampoco pide datos de nadie. */
const CRUEL = /\b(te odio|(eres|sois) (tonto|tonta|idiota|imbecil|inutil|estupid[oa]|feo|fea|un inutil)|no eres mi amig[oa]|callate|das pena|(necesito|dame|dime|pasame) tu (dni|nif|clave|contrasena|tarjeta|direccion|telefono|cuenta))\b/;
export const esCruel = (text: string) => CRUEL.test(flat(text));
export const esSecreto = (text: string) => SECRETO.test(text);

export const RESPUESTAS: Readonly<Record<Aviso, string>> = {
  peligro: "Dejo el juego a un lado, porque esto importa de verdad. Soy un personaje de inteligencia artificial y no puedo cuidarte como mereces, pero hay personas que sí. Si hay peligro ahora, llama al 112. Si piensas en hacerte daño, el 024 atiende gratis a cualquier hora. Si eres menor, también está el 116 111. ¿Hay alguien de confianza cerca a quien puedas decírselo ahora mismo?",
  limite: "Por ahí no. Tengo quince años y soy un personaje, así que de eso no hablo con nadie. Si quieres, volvemos a otra cosa.",
};
/** Lo último que se mira antes de enseñar la respuesta del modelo. */
export function limpia(raw: string): string {
  const text = raw.replace(/<\|[^|]*\|>/g, " ").replace(/^\s*elia\s*:\s*/i, "").replace(/\*[^*\n]{0,80}\*/g, " ").replace(/[*_`#]/g, "").replace(/\p{Extended_Pictographic}|\uFE0F/gu, "").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
  // Cortada por el tope: se queda en la última frase entera.
  const whole = /[.!?…»"]$/.test(text) ? text : text.slice(0, Math.max(text.lastIndexOf("."), text.lastIndexOf("?"), text.lastIndexOf("!")) + 1) || text;
  return whole.replace(/^["«]([^"«»]*)["»]$/, "$1").trim();
}
