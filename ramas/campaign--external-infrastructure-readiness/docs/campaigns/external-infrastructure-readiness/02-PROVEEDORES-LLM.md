# MT02 · Proveedores de IA

## Evidencia por proveedor

| Proveedor | Lectura e inferencia | Uso y trabajo restante |
| --- | --- | --- |
| Gemini | Dos claves distintas leen catálogo. Embedding sintético 200, 16 dimensiones. Streaming estructurado 404 en el modelo elegido. | AG2/B02 valida Fast, consulta, extracción y el índice real. |
| OpenAI | Catálogo 200, 100 entradas observadas. Una generación estructurada y un embedding devolvieron 429. | Confirmar presupuesto y tipo de límite; Fast/embeddings son destinos posibles. |
| Anthropic | Catálogo 200, 14 entradas. Dos muestras acotadas de streaming con propuesta de herramienta devolvieron 400. | Confirmar esquema y perfil de Slow o Code. Tool calling pendiente. |
| Groq | Catálogo 200. Un ID antiguo devolvió 404. El modelo elegido del catálogo produjo 19 eventos SSE 200, sin texto final observado. | Validar perfil de Fast con una salida mínima y medir TTFT. Sin routing nuevo. |
| OpenRouter | Catálogo público 200, 474 entradas. `GET /api/v1/key` autenticado devolvió 401. | Separar cuenta de Slow, cuenta JEV y proveedor de Code. |
| Meta Muse | `GET /v1/models` 200, 11 entradas. | El perfil de Fast y Code ya existe. Validar inferencia, términos y región. |

Las muestras sintéticas enviaron texto constante, sin documentos ni datos de cliente. La propuesta de herramienta
era declarativa y no hubo ejecución. El presupuesto se acotó por salida, sin bucles de reintento tras cuota.
El catálogo de Groq declaró hasta 131.072 tokens en su propia metadata. La disponibilidad por cuenta,
límite de plan y región necesita verificación por modelo y proveedor.

En Groq se midieron 338 ms al primer evento SSE y 381 ms hasta fin de la muestra. El embedding Gemini duró
772 ms. Son mediciones puntuales desde Cloud, incluyendo proxy y red. La latencia de Fast y el primer token
del producto se miden con el perfil desplegado y `cognition_turn_timing`, bajo C11.

## Routing y destinos

- Fast usa `readLaneProfile` y `FAST_LLM_*`. Acreditar stream de texto, región y latencia sin herramientas.
- Slow usa `SLOW_LLM_*`. `OPEN_ROUTER_API_KEY` es un nombre distinto de `OPENROUTER_API_KEY`.
  La credencial de Slow no estaba visible. Preservar el presupuesto y autoridad de propuesta.
- Code usa [providers.ts](../../../apps/server/src/code/providers.ts), con su bridge y modelos habilitados.
  La clave de catálogo no autoriza ejecutar código. B09 certifica recibos, aislamiento y proveedor seleccionado.
- Embeddings se conectan por [embeddings.ts](../../../apps/server/src/engine/embeddings.ts) y `EMBEDDINGS_LLM_*`.
  El vector de prueba no acredita dimensión, índice, ACL ni recall de producción.
- Clasificación y extracción consumen inferencia solo en un paso declarado. La validación estructurada fallida
  queda pendiente. Visión, RAG con fuentes y multimedia requieren fixtures y perfiles separados.

## Costes de referencia

Catálogo público de OpenRouter al momento de la captura. USD por millón de tokens de entrada/salida.
La región efectiva, recargos, cache pricing, cuota y nivel de plan no se deducen del catálogo.

| Modelo del catálogo | Contexto declarado | Entrada / salida |
| --- | ---: | --- |
| `google/gemini-2.5-flash-lite` | 1.048.576 | 0,10 / 0,40 |
| `openai/gpt-4.1-mini` | 1.047.576 | 0,40 / 1,60 |
| `deepseek/deepseek-chat` | 163.840 | 0,32 / 0,89 |
| `qwen/qwen3-32b` | 131.072 | 0,08 / 0,28 |

DeepSeek, Qwen, NVIDIA/Nemotron, Bedrock y Vertex quedan candidatos directos. DeepSeek y Qwen aparecieron
en el catálogo público de la pasarela. Vertex requiere ADC de GCP, proyecto y región. Bedrock requiere IAM,
modelo habilitado y región. NVIDIA exige acceso NIM o un proveedor compatible autorizado.

[Modelos OpenRouter](https://openrouter.ai/docs/api-reference/list-available-models) ·
[Vertex AI](https://cloud.google.com/vertex-ai/generative-ai/docs) ·
[Datos de las sondas](inventario.json)
