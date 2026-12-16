import type { IntentClassifier } from '../ports.ts';

/** MT1: frozen port skeleton; deliberately fails rather than inventing intent. */
export const intentClassifier: IntentClassifier = {
  async classify(_identity, input) {
    input.signal?.throwIfAborted();
    throw new Error('NOT_IMPLEMENTED');
  },
};
