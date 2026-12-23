# Dependencias y vulnerabilidades
Generado 2026-12-23T10:34:37.778Z · main `144f4b658`

- Vulnerabilidades: critical 3 · high 28 · moderate 37 · low 8 · info 0
- Paquetes desactualizados: 33 (+1) (saltos de versión mayor: 21)

## Vulnerabilidades nuevas desde ayer · 3
- **high** `axios`: axios: Prototype-polluted unsubscribe causes an uncaught exception in fetch signal cleanup (https://github.com/advisories/GHSA-6746-99mh-37fc)
- **moderate** `postcss-selector-parser`: postcss-selector-parser: Quadratic complexity in selector parsing allows CPU exhaustion (https://github.com/advisories/GHSA-67xj-gfww-g738)
- **low** `hono`: Hono: AWS Lambda adapters put the `Host` header into the request URL without a check, leading to path confusion behind an Application Load Balancer (https://github.com/advisories/GHSA-fchq-xxfc-3c5m)

## Vulnerabilidades
| Gravedad | Paquete | Aviso | Ruta |
| --- | --- | --- | --- |
| critical | `shell-quote` | shell-quote: `quote()` command injection via a line terminator in a token after a `{ comment }` token | `.>concurrently>shell-quote` |
| critical | `cross-spawn` | cross-spawn: Command injection on Windows when spawning batch files | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>cross-spawn` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>cross-spawn` |
| critical | `vite` | Vite: Network-exposed development server permits remote code execution | `apps__ui-lab>@vitejs/plugin-react>vite` `apps__ui-lab>vite` |
| high | `undici` | Undici has Unbounded Memory Consumption in WebSocket permessage-deflate Decompression | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `undici` | Undici has Unhandled Exception in WebSocket Client Due to Invalid server_max_window_bits Validation | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `@fastify/busboy` | @fastify/busboy vulnerable to Denial of Service via prototype-named multipart part header | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici>@fastify/busboy` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici>@fastify/busboy` |
| high | `source-map-js` | source-map-js allows event-loop denial of service through indexed source-map section offsets | `apps__ui-lab>@vitejs/plugin-react>vite>postcss>source-map-js` `apps__ui-lab>vite>postcss>source-map-js` |
| high | `@graphql-tools/utils` | GraphQL Tools has prototype pollution in well-established utility function `mergeDeep` | `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>@graphql-tools/utils` `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>graphql-yoga>@graphql-tools/utils` |
| high | `follow-redirects` | follow-redirects array-form headers bypass cross-origin credential stripping | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/oauth>@slack/web-api>axios>follow-redirects` `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/socket-mode>@slack/web-api>axios>follow-redirects` |
| high | `follow-redirects` | follow-redirects sensitiveHeaders regex escaping can expose credential headers | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/oauth>@slack/web-api>axios>follow-redirects` `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/socket-mode>@slack/web-api>axios>follow-redirects` |
| high | `@modelcontextprotocol/sdk` | MCP TypeScript SDK: Experimental tasks were not tied to the session that created them | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk` |
| high | `@modelcontextprotocol/sdk` | MCP TypeScript SDK: One HTTP request within the default size limit could exhaust server memory during validation | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk` |
| high | `vite` | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows | `apps__ui-lab>@vitejs/plugin-react>vite` `apps__ui-lab>vite` |
| high | `@graphql-tools/utils` | GraphQL Tools: Prototype pollution in mergeIncrementalResult via non-primitive path segments | `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>@graphql-tools/utils` `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>graphql-yoga>@graphql-tools/utils` |
| high | `zod` | Zod can exhaust memory while validating oversized constrained collections | `.>@ag-ui/client>@ag-ui/core>zod` `.>@ag-ui/client>@ag-ui/encoder>@ag-ui/core>zod` |
| high | `body-parser` | body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-teams>express>body-parser` `.>@copilotkit/runtime>express>body-parser` |
| high | `body-parser` | body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>express>body-parser` `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>express-rate-limit>express>body-parser` |
| high | `@azure/msal-node` | MSAL Node authorization code flow may disclose parameters to an attacker-controlled endpoint | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-teams>@microsoft/agents-hosting>@azure/msal-node` |
| high | `undici` | undici vulnerable to Denial of Service via unhandled error on excessive content-encodings | `.>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `undici` | undici vulnerable to TLS certificate validation bypass via dropped tls options in Agent | `.>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `undici` | undici vulnerable to Denial of Service via TLS 1.2 certificate-changing renegotiation | `.>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `@modelcontextprotocol/sdk` | MCP TypeScript SDK: HTTP server transports and handlers did not limit request body size or JSON-RPC batch length | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk` |
| high | `graphql-scalars` | graphql-scalars PhoneNumber scalar is vulnerable to regular expression denial of service | `.>@copilotkit/runtime>graphql-scalars` `.>@copilotkit/runtime>type-graphql>graphql-scalars` |
| high | `follow-redirects` | follow-redirects: Cross-realm sensitiveHeaders arrays are discarded and custom credentials can follow redirects | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/oauth>@slack/web-api>axios>follow-redirects` `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/socket-mode>@slack/web-api>axios>follow-redirects` |
| high | `undici` | undici WebSocket client vulnerable to denial of service via fragment count bypass | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `@modelcontextprotocol/sdk` | MCP TypeScript SDK: OAuth client could send credentials to an authorization server chosen by the MCP server | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk` |
| high | `ws` | ws: Memory exhaustion DoS via unbounded automatic pong responses | `.>@copilotkit/runtime>@ag-ui/langgraph>@langchain/core>langsmith>ws` `.>@copilotkit/runtime>@ag-ui/langgraph>@langchain/langgraph-sdk>@langchain/core>langsmith>ws` |
| high | `cross-spawn` | cross-spawn: Argument injection on Windows via backslashes before a double quote | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>cross-spawn` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>cross-spawn` |
| high | `cross-spawn` | cross-spawn: Command injection on Windows when the command is not a plain program name or path | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>cross-spawn` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>cross-spawn` |
| high | `parse5` | parse5: denial of service through incorrect low-surrogate pairing | `.>@agntia/webstudio-capabilities>parse5` `.>parse5` |
| high | `axios` | axios: Prototype-polluted unsubscribe causes an uncaught exception in fetch signal cleanup | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/oauth>@slack/web-api>axios` `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-slack>@slack/bolt>@slack/socket-mode>@slack/web-api>axios` |
| moderate | `esbuild` | esbuild enables any website to send any requests to the development server and read the response | `apps__ui-lab>@vitejs/plugin-react>vite>esbuild` `apps__ui-lab>vite>esbuild` |
| moderate | `undici` | Undici has an unbounded decompression chain in HTTP responses on Node.js Fetch API via Content-Encoding leads to resource exhaustion | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | Undici has an HTTP Request/Response Smuggling issue | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | Undici has CRLF Injection in undici via `upgrade` option | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `vite` | Vite Vulnerable to Path Traversal in Optimized Deps `.map` Handling | `apps__ui-lab>@vitejs/plugin-react>vite` `apps__ui-lab>vite` |
| moderate | `vite` | launch-editor: NTLMv2 hash disclosure via UNC path handling on Windows | `apps__ui-lab>@vitejs/plugin-react>vite` `apps__ui-lab>vite` |
| moderate | `undici` | undici vulnerable to HTTP header injection via Set-Cookie percent-decoding | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | undici vulnerable to downstream response desynchronization via retry interceptor | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | undici vulnerable to CRLF Injection via blob-like body 'type' property | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |

## Desactualizados (mayores primero)
| Paquete | Actual | Última | Usado en |
| --- | --- | --- | --- |
| `@ai-sdk/anthropic` | 3.0.121 | 4.0.127 ⚠️ | agente |
| `@ai-sdk/google` | 3.0.126 | 4.0.148 ⚠️ | agente |
| `@ai-sdk/openai` | 3.0.116 | 4.0.143 ⚠️ | agente |
| `@hono/node-server` | 1.19.17 | 2.1.13 ⚠️ | agente |
| `@types/node` | 24.13.6 | 26.6.12 ⚠️ | agente, @agente/browser-worker |
| `@types/react` | 18.3.31 | 19.3.4 ⚠️ | @agente/ui-lab, @agente/web |
| `@types/react-dom` | 18.3.7 | 19.3.0 ⚠️ | @agente/ui-lab, @agente/web |
| `@vitejs/plugin-react` | 4.7.0 | 6.4.0 ⚠️ | @agente/web |
| `concurrently` | 9.2.4 | 10.1.0 ⚠️ | agente |
| `graphql` | 16.14.2 | 17.1.0 ⚠️ | agente |
| `hono` | 4.13.8 | 5.0.5 ⚠️ | agente |
| `parse5` | 7.3.0 | 8.1.1 ⚠️ | agente |
| `react` | 18.3.1 | 19.3.1 ⚠️ | @agente/ui-lab, @agente/web |
| `react-dom` | 18.3.1 | 19.3.1 ⚠️ | @agente/ui-lab, @agente/web |
| `tailwindcss` | 3.4.19 | 4.3.5 ⚠️ | @agente/web |
| `typescript` | 5.9.3 | 7.1.2 ⚠️ | agente, @agente/ui-lab, @agente/web, @agente/browser-worker |
| `unpdf` | 1.9.1 | 3.1.0 ⚠️ | agente |
| `vite` | 5.4.21 | 8.4.5 ⚠️ | @agente/web |
| `@ag-ui/client` | 0.0.59 | 1.0.6 ⚠️ | agente |
| `@ag-ui/core` | 0.0.59 | 1.0.6 ⚠️ | agente |
| `lucide-react` | 0.460.0 | 1.95.0 ⚠️ | @agente/ui-lab, @agente/web |
| `pg` | 8.23.0 | 8.23.1 | agente |
| `postcss` | 8.5.28 | 8.5.35 | @agente/web |
| `rxjs` | 7.8.1 | 7.8.2 | agente |
| `tsx` | 4.23.15 | 4.23.16 | agente |
| `zod` | 4.6.5 | 4.6.7 | agente |
| `@biomejs/biome` | 2.5.14 | 2.6.11 | agente |
| `@copilotkit/aimock` | 1.42.0 | 1.61.0 | agente |
| `@copilotkit/core` | 1.70.1 | 1.93.1 | agente |
| `@copilotkit/runtime` | 1.70.1 | 1.93.1 | agente |
| `autoprefixer` | 10.6.1 | 10.7.1 | @agente/web |
| `playwright` | 1.62.1 | 1.66.1 | @agente/ui-lab |
| `@electric-sql/pglite` | 0.3.16 | 0.6.4 | agente |
