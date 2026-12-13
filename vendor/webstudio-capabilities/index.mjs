import { createHash } from 'node:crypto';
const declaration = {
  "packageName": "@agntia/webstudio-capabilities",
  "version": "0.1.0",
  "contractVersion": 1,
  "origin": "agntia-webstudio",
  "capabilities": [
    {
      "id": "webstudio.artifact.inspect",
      "version": "1.0.0",
      "name": "Inspect authorized HTML artifact",
      "description": "Compute byte length and SHA-256 of supplied HTML; no fetch, publication or persistence.",
      "kind": "tool",
      "inputs": {
        "html": {
          "type": "string",
          "maxLength": 32768
        }
      },
      "outputs": {
        "sha256": {
          "type": "string"
        },
        "bytes": {
          "type": "integer"
        }
      },
      "preconditions": [
        "Host has authorized the supplied artifact"
      ],
      "sideEffects": [],
      "permissions": [
        "webstudio:read"
      ],
      "risk": "low",
      "cost": {},
      "idempotency": "idempotent",
      "retryable": false,
      "compensatable": false,
      "requiresApproval": false,
      "tags": [
        "webstudio",
        "read"
      ]
    }
  ]
};
export const manifest = Object.freeze(declaration);
export const executors = Object.freeze({
  'webstudio.artifact.inspect': async (input, ctx) => {
    if (!ctx?.tenantId || !ctx?.actorId || !ctx?.idempotencyKey || !ctx?.signal) throw new TypeError('HOST_CONTEXT_REQUIRED');
    ctx.signal.throwIfAborted();
    if (!input || Object.getPrototypeOf(input) !== Object.prototype || Reflect.ownKeys(input).length !== 1 || typeof Object.getOwnPropertyDescriptor(input,'html')?.value !== 'string') throw new TypeError('INVALID_HTML_INPUT');
    const html = input.html;
    if (html.length > 32768 || !html.isWellFormed()) throw new TypeError('INVALID_HTML_INPUT');
    const bytes = Buffer.from(html,'utf8');
    return {outcome:'confirmed',output:{sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length}};
  }
});
export const capabilityPackage = Object.freeze({manifest,executors});
