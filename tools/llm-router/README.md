# Router de modelos para desarrollo

Una sola dirección para todos los agentes de desarrollo. Si un proveedor falla o llega a su límite, salta al siguiente. Usa [LiteLLM](https://docs.litellm.ai/). El runtime de AgntiaPro no lo usa: tiene su propia cadena en `apps/server/src/engine/model-chain.ts`.

| Nombre que pide el agente | Orden | ¿Gasta saldo? |
|---|---|---|
| `gratis` | Nvidia Nemotron 3 Ultra → OpenRouter GLM 5.3 `:free` | No |
| `economico` | Lo mismo → GLM 5.3 Flash | Sí, si fallan los dos primeros |

## Claves

Guárdalas en Doppler, nunca en el repo. Los nombres son propios para no mezclarlas con `OPENROUTER_API_KEY` (JEV) ni `OPEN_ROUTER_API_KEY` (Slow).

- `ROUTER_NVIDIA_KEY`: clave de build.nvidia.com.
- `ROUTER_OPENROUTER_KEY`: clave nueva de OpenRouter, **con límite de gasto**.
- `ROUTER_MASTER_KEY`: contraseña inventada que empiece por `sk-`. La usan los agentes para entrar al router.

## Arrancar

```sh
cd tools/llm-router
python3 -m venv ~/.venvs/llm-router
source ~/.venvs/llm-router/bin/activate
pip install -r requirements.txt
doppler run -- ./start.sh
```

Sin Doppler, exporta las tres variables y ejecuta `./start.sh`. Escucha solo en `127.0.0.1:4000`.

## Probar

```sh
curl http://127.0.0.1:4000/v1/chat/completions \
  -H "Authorization: Bearer $ROUTER_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"gratis","messages":[{"role":"user","content":"Di hola"}]}'
```

## Conectar OpenHands

En la misma máquina:

```sh
export LLM_MODEL=openai/gratis
export LLM_BASE_URL=http://127.0.0.1:4000/v1
export LLM_API_KEY="$ROUTER_MASTER_KEY"
openhands --override-with-envs
```

Agntia Code no lo usa todavía: `apps/server/src/code/openhands-adapter.ts` fija los proveedores permitidos.

## Límites

- El acceso gratuito de Nvidia es para prototipos, no para clientes.
- No envíes claves ni datos de clientes a los modelos gratuitos.
- Los límites por minuto se cuentan por proceso: arranca un solo router.

## Prueba automática

`python test_router.py` arranca el router con proveedores simulados. No demuestra que los proveedores reales respondan.
