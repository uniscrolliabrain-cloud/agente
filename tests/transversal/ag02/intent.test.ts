import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { intentClassifier } from '../../../apps/server/src/engine/transversal/intent/index.ts';
import { conversationalIntentSchema } from '../../../packages/domain/src/transversal.ts';
import type { CognitiveIdentity } from '../../../packages/domain/src/cognition-v2.ts';
import { corpus } from './corpus.ts';

// Fixture for lexical-only tests; not an authenticated runtime identity.
const identity = { tenantId: 'test-tenant', actorId: 'test-actor' } as CognitiveIdentity;
const names = ['LAIA','Marcos','Ana','Pedro','Juan','Antonio','Lorena','la publicista'];
const current = { kind: 'default' } as const;
for (const [kind, phrases] of Object.entries(corpus)) {
  for (const text of phrases) {
    test(`lexicon: ${kind}: ${text}`, async () => {
      const result = conversationalIntentSchema.parse(await intentClassifier.classify(identity, { text, current, names }));
      assert.equal(result.kind, kind);
      assert.equal(result.authority, 'none');
      assert.equal(result.inputDigest, createHash('sha256').update(text).digest('hex'));
      for (const mention of result.mentions) assert.equal(text.slice(mention.start, mention.end), mention.text);
    });
  }
}
test('cancelación previa', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(intentClassifier.classify(identity, { text: 'Pásame con Ana', current, names, signal: controller.signal }), { name: 'AbortError' });
});
test('extracción de encargo', async () => {
  const result = await intentClassifier.classify(identity, { text: 'Dile a Ana que prepare la campaña', current, names });
  assert.equal(result.errandText, 'prepare la campaña');
});

const classify = (text: string) => intentClassifier.classify(identity, { text, current, names });
for (const [text, kind, target] of [
  ['¿Me pasas con Marcos?','transfer','Marcos'], ['¿Puedes ponerme con Ana, por favor?','transfer','Ana'], ['Vale, perfecto. Pásame con Pedro.','transfer','Pedro'],
  ['Hola LAIA, pásame con Marcos','transfer','Marcos'], ['Pásame con Ana para hablar de la campaña de Marcos','transfer','Ana'], ['Quiero hablar con la publicista','transfer','la publicista'],
  ['Pásame con Gustavo','transfer','Gustavo'], ['Vuelve','return',undefined], ['Vuelve con el anterior','return',undefined], ['Devuélveme con Ana','return','Ana'],
  ['Dile a Ana que hable con Marcos','errand','Ana'], ['Avisa a Lorena de que llego tarde','human_contact','Lorena'],
  // Frases normales que antes se confundían con una orden.
  ['Vuelve a intentarlo','none',undefined], ['Vuelve a escribir el texto de Ana','none',undefined], ['¿Cómo va el tiempo?','none',undefined], ['Pásame con Marcos… mejor no','none',undefined],
  ['Quiero hablar con un proveedor nuevo','none',undefined], ['¿Qué pasa con Ana?','none',undefined], ['Necesito alguien que conozca a Marcos','none',undefined], ['Sí, quiero eso','none',undefined], ['Escribe a mano la carta','none',undefined],
] as const) test(`natural: ${text}`, async () => { const r = await classify(text); assert.equal(r.kind, kind); assert.equal(r.mentions[0]?.text, target); });
test('«con Marcos o Ana» lleva los dos para poder preguntar', async () => { assert.deepEqual((await classify('Pásame con Marcos o Ana')).mentions.map(m => m.text), ['Marcos','Ana']); });
test('el encargo llega hasta el final del mensaje', async () => { assert.equal((await classify('Dile a Ana que prepare la campaña. Que sea breve.')).errandText, 'prepare la campaña. Que sea breve.'); });
test('un encargo enorme no se recorta en silencio', async () => { const r = await classify('Dile a Ana que ' + 'x'.repeat(2500)); assert.equal(r.kind, 'errand'); assert.equal(r.errandText, undefined); });
