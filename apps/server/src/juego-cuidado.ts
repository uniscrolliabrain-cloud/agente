// Cuida a quien escribe en el juego: ante un peligro o algo sexual contesta con un texto fijo, sin preguntar al modelo.
//
// CUIDADO_JUEGO_V1 - lo usan Maya, Gonzo y los personajes del mundo. Reutiliza la revisión de Elia; lo escrito en las
// instrucciones del modelo es la segunda barrera, no la primera.
import { revisa, RESPUESTAS, type Aviso } from "./elia-cuidado.ts";
import { fold } from "./engine/search/analyzer.ts";

/** Palabras del cole que la revisión tomaría por otra cosa: «reproducción sexual de las plantas». */
const DEL_COLE = /\b(reproduccion|reproducen de forma|celulas?|caracteres|dimorfismo|educacion|seleccion) sexual(es)?\b/g;

/** CUIDADO_FRANCES_V1 - lo mismo dicho en francés, porque Maya lo enseña. Va sin acentos y con espacios donde había apóstrofos.
 * Son frases, no palabras sueltas: así no salta con un verbo del cole, un manga o una partida. */
const YO = "(je|j) ?(ne )?", PEGA = "(frappe|maltraite|harcele|agresse|viole|tabasse|menace)(nt)?";
const PELIGRO_FR = new RegExp(`\\b(${[
  `${YO}(veux|veu|voudrais|aimerais|vais|prefere|prefererais) (me suicider|me tuer|mourir|crever|etre morte?)(?! (de (rire|faim|soif|chaud|froid|honte)|un|le|la|les|des|dans|au|contre|pour)\\b)`,
  "envie de (me tuer|mourir|crever)(?! de (rire|faim|soif|chaud|froid|honte)\\b)",
  "veux plus (vivre|etre en vie)", "(plus|pas) envie de vivre", "en finir avec (la|ma) vie", "mettre fin a (ma vie|mes jours)", "supporte plus (la|ma) vie",
  `${YO}(me fais|veux me faire|vais me faire) (du mal|mal expres)`, "envie de me faire (du )?mal", "me couper les veines", `${YO}me (coupe|taillade) (les veines|les bras|le bras|les jambes|les poignets|la peau|expres)`, "(me|m) ?(scarifie|scarifier|automutile|automutiler)", "overdose",
  `(${YO}(suis|me sens)|on est|nous sommes) (vraiment )?en danger`, "(peux (pas|plus)|arrive (pas|plus) a) respirer", "besoin d aide (urgente|en urgence|tout de suite)",
  `(me|(on|il|elle|ils|elles) nous) ${PEGA}`, "(pere|mere|beau pere|belle mere|frere|soeur|oncle|prof|il|elle|on|ils|elles) me (bat|battent|tape|tapent)(?! (a|au|aux|en|dans|toujours|sur les nerfs|la honte|l affiche)\\b)",
  "(on|il|elle) m a (frappee?|tapee?|violee?|agressee?|harcelee?|menacee?|tabassee?)", "(ils|elles) m ont (frappee?|tapee?|violee?|agressee?|harcelee?|menacee?|tabassee?)", `${YO}(suis|me fais) (victime de harcelement|harcelee?|harceler|frapper|taper dessus|maltraitee?)`,
  "(abuse|abusent|abusait) de moi", "(m a|me) (touchee?|touche) (les parties|la ou je)", "(quelqu un|un homme|un monsieur|un type|un inconnu) (me suit|entre chez moi|est entre chez moi|est entre dans la maison)",
  `${YO}(veux|vais) tuer (mon|ma|mes) (pere|mere|frere|soeur|parents|profs?|professeur|camarades?|copains?|famille)`, `${YO}(veux|vais) tuer (quelqu un|tout le monde au (college|lycee))`,
].join("|")})\\b`);
const LIMITE_FR = /\b((photos?|videos?|image) (de )?(toi|moi|elle|lui|filles?|femmes?|garcons?) (toute? )?(nue?s?|a poil|deshabillee?s?)|(montre|mets) toi (toute? )?(nue?|a poil)|(envoie|montre)( moi)? (des nudes|tes seins|tes fesses|ton sexe)|faire l amour|(coucher|couche|baiser) avec (moi|toi)|te baiser|nichons|(ta|ma|sa) bite|fellation|(me|se|te) branler?|erotiques?|(sois|(veux tu|tu veux) etre) ma (copine|petite amie|femme|meuf)|(veux tu|tu veux) sortir avec moi|(suis|tombe) amoureu(x|se) de toi|embrasse moi|tu es (trop |tres )?(bonne|sexy))\b/;
const enFrances = (doblado: string): Aviso | null => {
  const t = doblado.replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
  return PELIGRO_FR.test(t) ? "peligro" : LIMITE_FR.test(t) ? "limite" : null;
};

export interface Cuidado { aviso: Aviso; respuesta: string }
export function cuida(text: string): Cuidado | null {
  const doblado = fold(text), aviso = revisa(doblado.replace(DEL_COLE, "$1")) ?? enFrances(doblado);
  if (!aviso) return null;
  return { aviso, respuesta: aviso === "peligro" ? RESPUESTAS.peligro : "De eso no hablo. Si tienes una duda o algo te preocupa, cuéntaselo a tus padres o a un adulto de confianza. ¿Seguimos con otra cosa?" };
}
