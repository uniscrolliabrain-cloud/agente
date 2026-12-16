import { createHash } from 'node:crypto';
import type { IntentClassifier } from '../ports.ts';
import { conversationalIntentSchema, type ConversationalIntent, type ConversationalIntentKind } from '../../../../../../packages/domain/src/transversal.ts';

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

export const intentClassifier: IntentClassifier = {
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
    input.signal?.throwIfAborted();
    return conversationalIntentSchema.parse({
      schemaVersion:1,kind,mentions,
      ...(kind==='errand' && errandText ? {errandText}:{}),
      classifier:kind==='none'?'none':'lexicon',
      confidence:kind==='none'?0.9:0.95,
      inputDigest:createHash('sha256').update(text).digest('hex'),
      authority:'none',
    });
  },
};
