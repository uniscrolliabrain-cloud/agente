# Dependencias y vulnerabilidades
Generado 2027-01-02T10:56:22.684Z · main `4e40c8ebc`

- Vulnerabilidades: critical 1 · high 13 · moderate 36 · low 9 · info 0
- Paquetes desactualizados: 43 (+5) (saltos de versión mayor: 22)

## Vulnerabilidades nuevas desde ayer · 0
- ninguna detectada respecto a la base disponible

## Vulnerabilidades
| Gravedad | Paquete | Aviso | Ruta |
| --- | --- | --- | --- |
| critical | `vite` | Vite: Network-exposed development server permits remote code execution | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| high | `undici` | Undici has Unbounded Memory Consumption in WebSocket permessage-deflate Decompression | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `undici` | Undici has Unhandled Exception in WebSocket Client Due to Invalid server_max_window_bits Validation | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `@fastify/busboy` | @fastify/busboy vulnerable to Denial of Service via prototype-named multipart part header | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici>@fastify/busboy` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici>@fastify/busboy` |
| high | `@graphql-tools/utils` | GraphQL Tools has prototype pollution in well-established utility function `mergeDeep` | `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>@graphql-tools/utils` `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>graphql-yoga>@graphql-tools/utils` |
| high | `vite` | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| high | `@graphql-tools/utils` | GraphQL Tools: Prototype pollution in mergeIncrementalResult via non-primitive path segments | `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>@graphql-tools/utils` `.>@copilotkit/runtime>@graphql-yoga/plugin-defer-stream>graphql-yoga>@graphql-tools/utils` |
| high | `zod` | Zod can exhaust memory while validating oversized constrained collections | `.>@ag-ui/client>@ag-ui/core>zod` `.>@ag-ui/client>@ag-ui/encoder>@ag-ui/core>zod` |
| high | `@azure/msal-node` | MSAL Node authorization code flow may disclose parameters to an attacker-controlled endpoint | `.>@copilotkit/runtime>@copilotkit/channels-intelligence>@copilotkit/channels-teams>@microsoft/agents-hosting>@azure/msal-node` |
| high | `undici` | undici vulnerable to TLS certificate validation bypass via dropped tls options in Agent | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `undici` | undici vulnerable to Denial of Service via TLS 1.2 certificate-changing renegotiation | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `graphql-scalars` | graphql-scalars PhoneNumber scalar is vulnerable to regular expression denial of service | `.>@copilotkit/runtime>graphql-scalars` `.>@copilotkit/runtime>type-graphql>graphql-scalars` |
| high | `undici` | undici WebSocket client vulnerable to denial of service via fragment count bypass | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| high | `parse5` | parse5: denial of service through incorrect low-surrogate pairing | `.>@agntia/webstudio-capabilities>parse5` `.>parse5` |
| moderate | `esbuild` | esbuild enables any website to send any requests to the development server and read the response | `apps__web>@vitejs/plugin-react>vite>esbuild` `apps__web>vite>esbuild` |
| moderate | `undici` | Undici has an unbounded decompression chain in HTTP responses on Node.js Fetch API via Content-Encoding leads to resource exhaustion | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | Undici has an HTTP Request/Response Smuggling issue | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | Undici has CRLF Injection in undici via `upgrade` option | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `vite` | Vite Vulnerable to Path Traversal in Optimized Deps `.map` Handling | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `uuid` | uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided | `apps__web>vosk-browser>uuid` |
| moderate | `vite` | launch-editor: NTLMv2 hash disclosure via UNC path handling on Windows | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `undici` | undici vulnerable to HTTP header injection via Set-Cookie percent-decoding | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | undici vulnerable to downstream response desynchronization via retry interceptor | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | undici vulnerable to CRLF Injection via blob-like body 'type' property | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `undici` | undici vulnerable to cookie attribute injection via unsanitized domain and unparsed setCookie fields | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `@fastify/busboy` | @fastify/busboy vulnerable to CRLF injection via multipart Content-Disposition filename and name | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici>@fastify/busboy` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici>@fastify/busboy` |
| moderate | `hono` | Hono: `serveStatic` decodes the request path a second time, leading to bypass of middleware on static paths | `.>@copilotkit/runtime>@hono/node-server>hono` `.>@copilotkit/runtime>hono` |
| moderate | `vite` | launch-editor: escapeCmdArgs() omits % escaping on Windows | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `vite` | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execution for some editors | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `vite` | Vite: Files outside `server.fs.allow` could be served when project paths match system paths on non-Windows machine | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `ip-address` | ip-address: Address6 matches a zone identifier in quadratic time ahead of its length limit, allowing a single long string to stall the process | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>express-rate-limit>ip-address` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>express-rate-limit>ip-address` |
| moderate | `fast-uri` | fast-uri vulnerable to URI scheme spoofing via percent-encoded scheme decoding | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>ajv>fast-uri` `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>ajv-formats>ajv>fast-uri` |
| moderate | `fast-uri` | fast-uri vulnerable to host confusion via unchecked WHATWG host canonicalization | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>ajv>fast-uri` `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>ajv-formats>ajv>fast-uri` |
| moderate | `postcss-selector-parser` | PostCSS: Quadratic complexity in flat selector parsing allows CPU exhaustion | `apps__web>tailwindcss>postcss-nested>postcss-selector-parser` `apps__web>tailwindcss>postcss-selector-parser` |
| moderate | `vite` | vite: `server.fs.deny` bypass on Windows alternate paths | `apps__web>@vitejs/plugin-react>vite` `apps__web>vite` |
| moderate | `undici` | undici WebSocket client vulnerable to Denial of Service via unbounded automatic PONG buffering | `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/anthropic>@ai-sdk/provider-utils>undici` `.>@copilotkit/runtime>@ai-sdk/google-vertex>@ai-sdk/google>@ai-sdk/provider-utils>undici` |
| moderate | `@hono/node-server` | @hono/node-server: `serveStatic` decodes the request path a second time, leading to bypass of middleware on static paths | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>@hono/node-server` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>@hono/node-server` |
| moderate | `qs` | qs : qs.stringify with arrayFormat 'comma' throws an uncaught TypeError on array elements carrying a non-callable own toString (DoS) | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>express>qs` `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>express-rate-limit>express>qs` |
| moderate | `minimatch` | minimatch has potential denial of service via globparts amplification | `.>c8>test-exclude>glob>minimatch` `.>c8>test-exclude>minimatch` |
| moderate | `@hono/node-server` | @hono/node-server: Backslash in the request path is parsed as a path separator, bypassing path-based access control at a reverse proxy | `.>@copilotkit/runtime>@ag-ui/mcp-apps-middleware>@modelcontextprotocol/sdk>@hono/node-server` `.>@copilotkit/runtime>@ag-ui/mcp-middleware>@modelcontextprotocol/sdk>@hono/node-server` |

## Desactualizados (mayores primero)
| Paquete | Actual | Última | Usado en |
| --- | --- | --- | --- |
| `@ai-sdk/anthropic` | 3.0.121 | 4.0.129 ⚠️ | agente |
| `@ai-sdk/google` | 3.0.126 | 4.0.150 ⚠️ | agente |
| `@ai-sdk/openai` | 3.0.116 | 4.0.145 ⚠️ | agente |
| `@hono/node-server` | 1.19.17 | 2.2.0 ⚠️ | agente |
| `@types/node` | 24.13.6 | 26.6.12 ⚠️ | agente, @agente/browser-worker |
| `@types/react` | 18.3.31 | 19.3.4 ⚠️ | @agente/web |
| `@types/react-dom` | 18.3.7 | 19.3.0 ⚠️ | @agente/web |
| `@vitejs/plugin-react` | 4.7.0 | 6.4.0 ⚠️ | @agente/web |
| `concurrently` | 9.2.4 | 10.1.0 ⚠️ | agente |
| `graphql` | 16.14.2 | 17.2.0 ⚠️ | agente |
| `hono` | 4.13.8 | 5.0.7 ⚠️ | agente |
| `parse5` | 7.3.0 | 8.1.1 ⚠️ | agente |
| `react` | 18.3.1 | 19.3.1 ⚠️ | @agente/web |
| `react-dom` | 18.3.1 | 19.3.1 ⚠️ | @agente/web |
| `tailwindcss` | 3.4.19 | 4.3.5 ⚠️ | @agente/web |
| `typescript` | 5.9.3 | 7.1.2 ⚠️ | agente, @agente/web, @agente/browser-worker |
| `unpdf` | 1.9.1 | 3.1.1 ⚠️ | agente |
| `vite` | 5.4.21 | 8.4.6 ⚠️ | @agente/web |
| `web-push` | 3.6.7 | 4.0.0 ⚠️ | agente |
| `@ag-ui/client` | 0.0.59 | 1.0.9 ⚠️ | agente |
| `@ag-ui/core` | 0.0.59 | 1.0.9 ⚠️ | agente |
| `lucide-react` | 0.460.0 | 1.98.0 ⚠️ | @agente/web |
| `@anam-ai/js-sdk` | 4.31.0 | 4.31.2 | @agente/web |
| `@tiptap/extension-image` | 3.35.3 | 3.35.4 | @agente/web |
| `@tiptap/extension-table` | 3.35.3 | 3.35.4 | @agente/web |
| `@tiptap/pm` | 3.35.3 | 3.35.4 | @agente/web |
| `@tiptap/react` | 3.35.3 | 3.35.4 | @agente/web |
| `@tiptap/starter-kit` | 3.35.3 | 3.35.4 | @agente/web |
| `@types/ws` | 8.18.1 | 8.18.2 | agente |
| `pg` | 8.23.0 | 8.23.1 | agente |
| `postcss` | 8.5.28 | 8.5.35 | @agente/web |
| `rxjs` | 7.8.1 | 7.8.2 | agente |
| `simli-client` | 3.2.0 | 3.2.1 | @agente/web |
| `tsx` | 4.23.15 | 4.23.18 | agente |
| `@biomejs/biome` | 2.5.14 | 2.6.12 | agente |
| `@copilotkit/aimock` | 1.42.0 | 1.62.0 | agente |
| `@copilotkit/core` | 1.70.1 | 1.93.2 | agente |
| `@copilotkit/runtime` | 1.70.1 | 1.93.2 | agente |
| `autoprefixer` | 10.6.1 | 10.7.1 | @agente/web |
| `onnxruntime-web` | 1.22.0 | 1.31.1 | @agente/web |
| `playwright` | 1.62.1 | 1.66.1 | @agente/web |
| `postal-mime` | 4.2.1 | 4.3.1 | agente |
| `@electric-sql/pglite` | 0.3.16 | 0.6.4 | agente |
