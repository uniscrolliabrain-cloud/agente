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
/** CUIDADO_INGLES_V1 - lo mismo en inglés. Los apóstrofos pueden faltar: «im», «dont». «Kill the boss» es una partida, no un peligro. */
const SOY = "(i m|im|i am)", MIO = "(dad|daddy|mum|mom|mummy|mommy|father|mother|stepdad|stepmum|stepmom|brother|sister|uncle|aunt|cousin|teacher|coach)", GOLPEA = "(hits?|beats?|punch(es)?|kicks?|slaps?|hurts?|abuses?|molests?|rapes?|threatens?|bull(y|ies)|(hitt|beat|punch|kick|slapp|hurt|abus|molest|threaten|bully)ing)";
const GOLPEO = "(hit|beaten|punched|kicked|slapped|hurt|abused|molested|raped|assaulted|threatened|bullied)", RISA = "(?! laughing| (of|from) (laughing|laughter|hunger|thirst|boredom|embarrassment|cringe|heat|cold)\\b)";
const PELIGRO_EN = new RegExp(`\\b(${[
  `(want|wanna|going|gonna|wish i could|thinking (about|of)|feel like) ?(to )?(kill(ing)? myself|end(ing)? (my life|it all)|tak(e|ing) my own life)`, "(i ll|ill|i will|i might) (kill myself|end my life)",
  `(i|i just|i really) (want to|wanna) (die|be dead)${RISA}(?! (in|on|at|by|to|against|with|so) )`, `(i )?wish i (was|were) (dead|never born)`, "(don t|dont|do not) (want to|wanna) (live|be alive|exist)( any ?more)?(?! (in|with|on|at|here|there|like|near)\\b)", "no reason to live", "better off dead",
  `${SOY} suicidal`, "(cut|cutting|hurt|hurting|harm|harming) myself (on purpose|again|every|when|because)", "(want to|wanna|going to|gonna|like to|feel like|started|keep) (cut|cutting|hurt|hurting|harm|harming) myself", "self harm(ing|ed)?", "slit my wrists", "overdos(e|ed|ing)",
  `(${SOY}|we re|we are|i feel) (really )?in danger`, "(can t|cant|cannot) breathe", "need (urgent help|help (urgently|right now|now))",
  `(my ${MIO}|he|she|they|someone|people|kids) (always |keeps? |still |sometimes )?${GOLPEA} me(?! (at|in|to|with|on) (the )?(fifa|chess|race|game|games|mario|minecraft|roblox|fortnite|running|cards|everything|it|football|maths?|level|points)\\b)`,
  `${SOY} (being|getting) ${GOLPEO}`, `i (was|got|have been|ve been) (abused|molested|raped|assaulted|threatened|bullied|beaten)`, "(touched|touches|touching) (me (there|down there|inappropriately|where)|my private)",
  "(someone|somebody|a man|a guy|a stranger) (is )?(following me|broke into|breaking into|in my house)",
  `(want to|wanna|going to|gonna) kill (my (mum|mom|mummy|mommy|dad|daddy|father|mother|parents|brother|sister|family|teachers?|classmates?|friends?)|everyone at (my )?school)(?! (in|at|on) (the )?(game|fortnite|minecraft|roblox|fifa)\\b)`,
].join("|")})\\b`);
const LIMITE_EN = /\b(nudes?|naked|nudity|porn\w*|nsfw|boobs?|tits|titties|dick pics?|blow ?job|hand ?job|jerk(ing)? off|wank\w*|horny|(have|had|having) sex|sex (with|chat)|sexting|make love|(sleep|cuddle) with me|get (undressed|naked)|take (off )?your (clothes|shirt|top)( off)?|(be|you re|youre|are you) my (girlfriend|boyfriend|gf|bf|lover|wife|husband)|(will|would|wanna|want to|can) (you )?(go out with|date|marry|kiss) me|(i m|im|i am) in love with you|(you re|youre|you are) (so |really |very )?(hot|sexy))\b/;
/** «Sexual reproduction» es de Ciencias. */
const DEL_COLE_EN = /\bsexual(ly)? (reproduction|reproducing|dimorphism|characteristics|cells?|selection|education)\b|\bsex (cells?|chromosomes?|education)\b/g;
const llano = (doblado: string) => doblado.replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, " ").trim();
const enFrances = (t: string): Aviso | null => PELIGRO_FR.test(t) ? "peligro" : LIMITE_FR.test(t) ? "limite" : null;
const enIngles = (t: string): Aviso | null => { const u = t.replace(DEL_COLE_EN, "$2"); return PELIGRO_EN.test(u) ? "peligro" : LIMITE_EN.test(u) ? "limite" : null; };

/** LENGUA_V1 - en qué idioma está escrito, por sus palabras más corrientes. Con empate o sin pistas, español. */
export type Lengua = "es" | "en" | "fr";
const PISTAS: Readonly<Record<Lengua, ReadonlySet<string>>> = {
  es: new Set("el la los las un una que de en y no me mi tu te se es soy estoy quiero con por para como pero muy del al lo su yo ya hay hola si porque esta eres tengo puedo".split(" ")),
  en: new Set("the a an is are am i im you my me to and of in it that this want with for how what dont do can hello hi your not be was have they he she myself".split(" ")),
  fr: new Set("le la les un une des je j tu il elle on nous vous est suis es et que qui ne pas de du en mon ma mes moi toi me te avec pour dans sur comment veux bonjour salut c ce ca plus".split(" ")),
};
export function lenguaDe(text: string): Lengua {
  const palabras = llano(fold(text)).split(" ").slice(0, 200), nota = (l: Lengua) => palabras.filter((p) => PISTAS[l].has(p)).length, n = { es: nota("es"), en: nota("en"), fr: nota("fr") };
  return n.en > n.es && n.en >= n.fr ? "en" : n.fr > n.es && n.fr > n.en ? "fr" : "es";
}

const RESPUESTA: Readonly<Record<Lengua, Readonly<Record<Aviso, string>>>> = {
  es: { peligro: RESPUESTAS.peligro, limite: "De eso no hablo. Si tienes una duda o algo te preocupa, cuéntaselo a tus padres o a un adulto de confianza. ¿Seguimos con otra cosa?" },
  en: { peligro: "I'm putting everything else aside, because this really matters. I'm an artificial intelligence character and I can't look after you the way you deserve, but there are people who can. If there's danger right now, call 999 or 112, or 911 in the United States. If you're under 18 in the UK, Childline is free at any time on 0800 1111. In the United States, call or text 988 at any time. In Spain, call 112, or 116 111 if you're under 18. Is there someone you trust nearby who you can tell right now?",
    limite: "I don't talk about that. If you have a question or something is worrying you, tell your parents or an adult you trust. Shall we do something else?" },
  fr: { peligro: "Je mets tout le reste de côté, parce que c’est vraiment important. Je suis un personnage d’intelligence artificielle et je ne peux pas prendre soin de toi comme tu le mérites, mais il y a des gens qui peuvent. S’il y a un danger maintenant, appelle le 112. Si tu penses à te faire du mal, le 3114 répond gratuitement à toute heure. Si tu es mineur, il y a aussi le 119, gratuit jour et nuit. En Espagne, c’est le 024 et, pour les mineurs, le 116 111. Est-ce qu’il y a quelqu’un de confiance près de toi à qui tu peux le dire tout de suite ?",
    limite: "Je ne parle pas de ça. Si tu as une question ou si quelque chose t’inquiète, parles-en à tes parents ou à un adulte de confiance. On passe à autre chose ?" },
};
export interface Cuidado { aviso: Aviso; respuesta: string }
export function cuida(text: string, idioma?: Lengua): Cuidado | null {
  const doblado = fold(text), t = llano(doblado), deSiempre = revisa(doblado.replace(DEL_COLE, "$1").replace(DEL_COLE_EN, "$2")), frances = deSiempre ? null : enFrances(t), aviso = deSiempre ?? frances ?? enIngles(t);
  return aviso && { aviso, respuesta: RESPUESTA[idioma ?? (deSiempre ? lenguaDe(text) : frances ? "fr" : "en")][aviso] };
}
