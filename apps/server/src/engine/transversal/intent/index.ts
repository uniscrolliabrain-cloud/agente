import { createHash } from 'node:crypto';
import type { IntentClassifier } from '../ports.ts';
import { conversationalIntentSchema, TRANSVERSAL_LATENCY_BUDGET_MS, type ConversationalIntent, type ConversationalIntentKind } from '../../../../../../packages/domain/src/transversal.ts';

type Mention = ConversationalIntent['mentions'][number];
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

function mentionsOf(text: string, names: readonly string[]): Mention[] {
  const found: Mention[] = [];
    // Match original slices; folding per code point preserves offsets even with combining marks.
    let normalized = ''; const starts: number[] = [], ends: number[] = [];
    let offset = 0;
    for (const ch of text) {
      const part = fold(ch);
      if (!part && ends.length) ends[ends.length-1] = offset + ch.length;
      for(let j=0;j<part.length;j++){starts.push(offset);ends.push(offset+ch.length);}
      normalized += part; offset += ch.length;
    }
  for (const name of new Set(names.filter(n => fold(n).trim() && n.length <= 120))) {
    const pattern = new RegExp('(?<![\\p{L}\\p{N}])'+escape(fold(name))+'(?![\\p{L}\\p{N}])','gu');
    for (const match of normalized.matchAll(pattern)) {
      const start = starts[match.index!], end = ends[match.index!+match[0].length-1];
      if(end-start<=120) found.push({text:text.slice(start,end),start,end});
    }
  }
  const selected: Mention[] = [];
  for(const m of found.sort((a,b)=>a.start-b.start || b.end-a.end)) {
    if(!selected.some(n=>m.start<n.end && n.start<m.end)) selected.push(m);
  }
  return selected.slice(0,5);
}

const lexicalClassifier: IntentClassifier = {
  async classify(_identity, input) {
    input.signal?.throwIfAborted();
    const text = input.text;
    let mentions = mentionsOf(text,input.names);
    let command = text.trim().replace(/^[¿¡\s]+/u,'');
    // Drop a known vocative only, not a quoted or reported command.
    const comma = command.indexOf(',');
    if(comma>=0 && input.names.some(n=>fold(n)===fold(command.slice(0,comma).trim()))) {
      const vocativeEnd = text.indexOf(',');
      mentions = mentions.filter(m=>m.start>vocativeEnd);
      command=command.slice(comma+1).trim().replace(/^[¿¡\s]+/u,'');
    }
    command=command.replace(/^por favor[,\s]+/iu,'');
    const normalized=fold(command);
    let kind: ConversationalIntentKind='none';
    let errandText: string | undefined;
    if (/^(?:como va|que tal va|en que estado esta|hay novedades sobre)\b/u.test(normalized)) kind='status';
    else if (/^(?:vuelve|devuelveme|regresa|volvamos|quiero volver)\b/u.test(normalized)) kind='return';
    else if (/^(?:pasame|pasa|ponme|conectame|quiero hablar)\s+con\s+\S/u.test(normalized)) kind='transfer';
    else if (/^(?:avisa|escribe|escribele)\s+a\s+\S/u.test(normalized)) kind='human_contact';
    else {
      const direct=command.match(/^(?:dile|p[ií]dele|enc[aá]rgale)\s+a\s+.+?\s+que\s+(.+)/iu);
      const indirect=command.match(/^que\s+(.+)/iu);
      if(direct){kind='errand';errandText=direct[1].trim().slice(0,2000);}
      else if(indirect){
        const name=[...input.names].sort((a,b)=>b.length-a.length).find(n=>fold(indirect[1]).startsWith(fold(n)+' '));
        if(name){kind='errand';errandText=indirect[1].slice(name.length).trim().slice(0,2000);}
      }
    }
    // Never use a name from the instruction body as the recipient.
    if(kind==='errand' && errandText){
      const boundary=text.lastIndexOf(errandText);
      if(boundary>=0) mentions=mentions.filter(m=>m.end<=boundary);
    }
    // Multiple possible recipients cannot be resolved by selecting the first.
    const ambiguousTarget=kind!=='none' && mentions.length>1;
    const missingTarget=(kind==='transfer'||kind==='human_contact'||kind==='errand') && mentions.length===0;
    if(ambiguousTarget||missingTarget){kind='none';errandText=undefined;}
    input.signal?.throwIfAborted();
    return conversationalIntentSchema.parse({
      schemaVersion:1,kind,mentions,
      ...(kind==='errand' && errandText ? {errandText}:{}),
      classifier:kind==='none'?'none':'lexicon',
      confidence:ambiguousTarget||missingTarget?0.2:kind==='none'?0.9:0.95,
      inputDigest:createHash('sha256').update(text).digest('hex'),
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
