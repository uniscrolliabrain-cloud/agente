import { createHash } from 'node:crypto';
import type { IntentClassifier } from '../ports.ts';
import { conversationalIntentSchema, TRANSVERSAL_LATENCY_BUDGET_MS, type ConversationalIntent, type ConversationalIntentKind } from '../../../../../../packages/domain/src/transversal.ts';

type Mention = ConversationalIntent['mentions'][number];
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/** Texto plegado (sin tildes ni mayusculas) que conserva la posicion original. */
interface Folded { text: string; norm: string; starts: number[]; ends: number[] }
function foldText(text: string): Folded {
  let norm = ''; const starts: number[] = [], ends: number[] = [];
  let offset = 0;
  for (const ch of text) {
    const part = fold(ch);
    if (!part && ends.length) ends[ends.length-1] = offset + ch.length;
    for(let j=0;j<part.length;j++){starts.push(offset);ends.push(offset+ch.length);}
    norm += part; offset += ch.length;
  }
  return {text,norm,starts,ends};
}
const slice = (f: Folded, from: number, to: number): Mention | null => {
  while(from<to && /\s/u.test(f.norm[from]!)) from++;
  while(to>from && /[\s.,;:!?¡¿]/u.test(f.norm[to-1]!)) to--;
  if(from>=to) return null;
  const start=f.starts[from]!, end=f.ends[to-1]!;
  return end-start>120 ? null : {text:f.text.slice(start,end),start,end};
};

const DETERMINER = '(?:(?:el|la|los|las|mi|nuestro|nuestra|alguien|don|dona|la persona|el equipo|el departamento)\\s+(?:de\\s+(?:la\\s+)?)?)?';
// Arranques habituales antes de una peticion: no cambian lo que se pide.
const FILLER = /^(?:(?:hola|buenas|buenos dias|buenas tardes|vale|ok|okey|perfecto|genial|estupendo|gracias|muchas gracias|oye|bueno|venga|muy bien|bien|por favor|y|ahora|entonces|pues|si(?=,))(?:[\s,]+|$))/u;
const RETRACTED = /(?:\b(?:mejor no|todavia no|aun no|ahora no|hoy no|manana no|dejalo|olvidalo|es broma)\b)[\s.!]*$/u;
// Peticion inequivoca de cambiar de interlocutor: admite un destino desconocido,
// que el directorio rechazara con un motivo claro en vez de ignorarlo.
const TRANSFER_STRONG = /^(?:(?:me\s+)?(?:puedes|podrias|quieres|puede|podria)\s+)?(?:pasame|pasarme|me pasas|ponme|ponerme|me pones|conectame|conectarme|me conectas|comunicame|comunicarme|transfiereme)\s+(?:a hablar\s+)?con\s+/u;
// Formas que tambien se usan para otras cosas: exigen un interlocutor conocido.
const TRANSFER_WEAK = /^(?:(?:pasa|pasame a|ponme a|cambiame a|cambia a|conectame a)|(?:quiero|quisiera|necesito|me gustaria|prefiero|dejame|puedo|podria)\s+hablar|hablar|que se ponga|pasame al|ponme al)(?:\s+con)?\s+/u;
const RETURN = /^(?:vuelve|devuelveme|regresa|volvamos|quiero volver|volver|vuelveme)\b(?:\s+a\s+(?:ponerme|pasarme|conectarme))?/u;
const ERRAND_TO = /^(?:(?:puedes|podrias)\s+)?(?:dile|decirle|pidele|pedirle|encargale|encargarle|preguntale|preguntarle)\s+a(?:l)?\s+/u;
const CONTACT = /^(?:avisa|escribe|escribele|mandale un mensaje|manda un mensaje|deja un mensaje|dejale un mensaje)\s+a(?:l)?\s+/u;
const STATUS = /^(?:como va|como van|que tal va|en que estado esta|en que estado estan|hay novedades (?:sobre|de)|que sabemos de|hay algo de)\b/u;
const STATUS_SUBJECT = /\b(?:encargos?|tareas?|recados?|entregas?|le pedi|le encargue|les pedi)\b/u;

const lexicalClassifier: IntentClassifier = {
  async classify(_identity, input) {
    input.signal?.throwIfAborted();
    const f = foldText(input.text), norm = f.norm;
    const names = [...new Set(input.names.filter(n => fold(n).trim() && n.length <= 120).map(n => fold(n).trim().replace(/\s+/g,' ')))]
      .sort((a,b)=>b.length-a.length);
    const alternatives = names.map(n=>escape(n).replace(/ /g,'\\s+')).join('|');
    /** Interlocutor conocido exactamente en esa posicion; nunca en otra parte de la frase. */
    const nameAt = (at: number): {mention:Mention;end:number} | null => {
      if(!alternatives) return null;
      const pattern = new RegExp('(?:(?<exact>'+alternatives+')|'+DETERMINER+'(?<name>'+alternatives+'))(?![\\p{L}\\p{N}])','uy');
      pattern.lastIndex = at;
      const m = pattern.exec(norm);
      if(!m) return null;
      const end = at+m[0].length, found = m.groups?.exact ?? m.groups?.name ?? '';
      const mention = slice(f,end-found.length,end);
      return mention ? {mention,end} : null;
    };
    /** «con Marcos o Ana»: ambos destinos viajan para poder preguntar. */
    const targetsAt = (at: number): {mentions:Mention[];end:number} | null => {
      const first = nameAt(at);
      if(!first) return null;
      const mentions=[first.mention]; let end=first.end;
      while(mentions.length<5) {
        const link = /^\s*(?:,|o|u|y|e)\s+(?:con\s+|a\s+)?/u.exec(norm.slice(end));
        const next = link ? nameAt(end+link[0].length) : null;
        if(!next) break;
        mentions.push(next.mention); end=next.end;
      }
      return {mentions,end};
    };
    let kind: ConversationalIntentKind='none', mentions: Mention[]=[], errandText: string | undefined, confidence=0.9;
    const bounds: [number,number][]=[]; let from=0;
    for(const m of norm.matchAll(/[.!?;\n]+/gu)){bounds.push([from,m.index!]);from=m.index!+m[0].length;}
    bounds.push([from,norm.length]);
    for(const [begin,stop] of bounds) {
      let at=begin;
      for(let guard=0;guard<8;guard++){
        const rest=norm.slice(at,stop), lead=/^[\s¿¡,]+/u.exec(rest);
        if(lead){at+=lead[0].length;continue;}
        // Vocativo conocido seguido de coma («LAIA, pásame…»).
        const vocative=nameAt(at);
        if(vocative && vocative.end<stop && /^\s*,/u.test(norm.slice(vocative.end,stop))){at=vocative.end;continue;}
        const filler=FILLER.exec(rest);
        if(filler && filler[0].length){at+=filler[0].length;continue;}
        break;
      }
      const sentence=norm.slice(at,stop);
      if(!sentence.trim() || RETRACTED.test(sentence)) continue;
      let m: RegExpExecArray | null;
      if(STATUS.test(sentence)) {
        const pattern = alternatives ? new RegExp('(?<![\\p{L}\\p{N}])(?:'+alternatives+')(?![\\p{L}\\p{N}])','gu') : null;
        const found = pattern ? [...sentence.matchAll(pattern)] : [];
        if(!found.length && !STATUS_SUBJECT.test(sentence)) continue;
        kind='status';
        mentions=found.slice(0,5).flatMap(x=>slice(f,at+x.index!,at+x.index!+x[0].length) ?? []);
      } else if((m=RETURN.exec(sentence))) {
        const tail=sentence.slice(m[0].length);
        const link=/^\s+(?:a\s+hablar\s+con|con|a)\s+/u.exec(tail);
        const target=link ? targetsAt(at+m[0].length+link[0].length) : null;
        if(target && /^[\s,]*(?:por favor)?\s*$/u.test(norm.slice(target.end,stop))) {kind='return';mentions=target.mentions;}
        else if(/^\s*(?:(?:atras|(?:a |con )?(?:el|la)? ?(?:de antes|anterior)|al (?:de antes|anterior)))?[\s,]*(?:por favor)?\s*$/u.test(tail)) kind='return';
        else continue;
      } else if((m=ERRAND_TO.exec(sentence))) {
        const start=at+m[0].length, target=nameAt(start);
        if(!target) {confidence=0.2;continue;}
        const body=/^\s*(?:,|:)?\s*(?:que\s+|de que\s+)?/u.exec(norm.slice(target.end))!;
        const bodyAt=target.end+body[0].length;
        kind='errand';mentions=[target.mention];
        // El encargo llega hasta el final del mensaje, no solo hasta el primer punto.
        errandText=bodyAt<norm.length ? f.text.slice(f.starts[bodyAt]!).trim() : undefined;
      } else if((m=CONTACT.exec(sentence))) {
        const target=nameAt(at+m[0].length);
        if(!target) {confidence=0.2;continue;}
        kind='human_contact';mentions=[target.mention];
      } else if((m=TRANSFER_STRONG.exec(sentence) ?? TRANSFER_WEAK.exec(sentence))) {
        const start=at+m[0].length, strong=TRANSFER_STRONG.test(sentence), target=targetsAt(start);
        if(target) {kind='transfer';mentions=target.mentions;}
        else if(strong) {
          const raw=/^[^,:]*?(?=,|:|\s+(?:para|porque|que|por favor|y)\b|$)/u.exec(norm.slice(start,stop));
          const unknown=raw?.[0].trim() ? slice(f,start,start+raw[0].length) : null;
          if(!unknown) {confidence=0.2;continue;}
          kind='transfer';mentions=[unknown];
        } else {confidence=0.2;continue;}
      } else if((m=/^que\s+/u.exec(sentence))) {
        // «Que Ana revise esto»: solo con nombre propio, para no confundirlo con una frase.
        const start=at+m[0].length, target=nameAt(start);
        const original=target ? f.text.slice(target.mention.start,target.mention.end) : '';
        if(!target || target.mention.start!==f.starts[start] || !/^\p{Lu}/u.test(original) || f.text.slice(0,f.starts[at]!).trimEnd().endsWith('¿')) continue;
        const body=f.text.slice(target.mention.end).trim();
        if(!body) continue;
        kind='errand';mentions=[target.mention];errandText=body;
      }
      if(kind!=='none') break;
    }
    // Un encargo demasiado largo no se recorta en silencio: se devuelve sin texto y se explica.
    if(errandText && errandText.length>2000) errandText=undefined;
    input.signal?.throwIfAborted();
    return conversationalIntentSchema.parse({
      schemaVersion:1,kind,mentions,
      ...(kind==='errand' && errandText ? {errandText}:{}),
      classifier:kind==='none'?'none':'lexicon',
      confidence:kind==='none'?confidence:0.95,
      inputDigest:createHash('sha256').update(input.text).digest('hex'),
      authority:'none',
    });
  },
};

/** Implementations must authorize and account for egress before sending any text.
 * No default network transport: the current JEV gate is ontology-specific.
 */
export interface GovernedIntentChoice {
  choose(identity: Parameters<IntentClassifier['classify']>[0], text: string, signal: AbortSignal): Promise<unknown>;
}

export function createIntentClassifier(jev?: GovernedIntentChoice): IntentClassifier {
  return {
    async classify(identity,input) {
      const lexical = await lexicalClassifier.classify(identity,input);
      const normalized = fold(input.text.trim()).replace(/^[¿¡]+/u,'').trim();
      const bareName = input.names.some(n=>fold(n)===normalized.replace(/[?!.,]+$/u,''));
      const incomplete = /^(?:pasame|pasa|ponme|conectame|quiero hablar|dile|pidele|encargale|avisa|escribe)(?:\s+(?:a|con))?\s*[?!.,]*$/u.test(normalized);
      if(lexical.kind!=='none' || (!bareName && !incomplete)) return lexical;
      const fallback = {...lexical,confidence:0.2};
      if(!jev) return fallback;
      const controller = new AbortController();
      const abort = ()=>controller.abort(input.signal?.reason);
      input.signal?.addEventListener('abort',abort,{once:true});
      if(input.signal?.aborted) abort();
      let timer: ReturnType<typeof setTimeout> | undefined;
      let onAbort: (()=>void) | undefined;
      try {
        const deadline = new Promise<never>((_,reject)=>{
          onAbort=()=>reject(controller.signal.reason ?? new Error('JEV_CANCELLED'));
          controller.signal.addEventListener('abort',onAbort,{once:true});
          timer=setTimeout(()=>controller.abort(new Error('JEV_TIMEOUT')),TRANSVERSAL_LATENCY_BUDGET_MS.jev);
          if(controller.signal.aborted) onAbort();
        });
        controller.signal.throwIfAborted();
        const raw = await Promise.race([deadline,Promise.resolve().then(()=>{controller.signal.throwIfAborted();return jev.choose(identity,input.text,controller.signal);})]);
        controller.signal.throwIfAborted();
        if(!raw || typeof raw!=='object') return fallback;
        const answer=raw as Record<string,unknown>;
        const allowed=['none','transfer','return','errand','human_contact','status'];
        if(typeof answer.kind!=='string' || !allowed.includes(answer.kind) || typeof answer.confidence!=='number' || !Number.isFinite(answer.confidence) || answer.confidence<0.85 || answer.confidence>1) return fallback;
        // A model cannot manufacture an actionable target or errand from an incomplete command.
        if(answer.kind!=='none') return fallback;
        return conversationalIntentSchema.parse({...fallback,classifier:'jev',confidence:answer.confidence});
      } catch {
        input.signal?.throwIfAborted();
        return fallback;
      } finally {
        if(timer!==undefined) clearTimeout(timer);
        if(onAbort) controller.signal.removeEventListener('abort',onAbort);
        input.signal?.removeEventListener('abort',abort);
      }
    },
  };
}
export const intentClassifier = createIntentClassifier();
