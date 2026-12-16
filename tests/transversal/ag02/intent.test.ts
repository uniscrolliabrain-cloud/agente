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
    test(`lexicon: ${kind}: ${text}`, { todo: true }, async () => {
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
test('extracción de encargo', { todo: true }, async () => {
  const result = await intentClassifier.classify(identity, { text: 'Dile a Ana que prepare la campaña', current, names });
  assert.equal(result.errandText, 'prepare la campaña');
});
