# Fase 0. Que el servidor responda

**Qué consigues:** LAIA contesta en producción. Sin esto no se puede probar nada más.

**Puerta de salida:** Un mensaje real a LAIA recibe respuesta en Maitreya y en Founder.

## F0-01 · Reiniciar la API y guardar los registros

- **Quién:** founder o Claude con permiso
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - ninguno (acción manual)
- **Pasos:**
  1. Copiar los últimos registros de Fly de `agntiapro-api` antes de reiniciar: son la única prueba de por qué se colgó.
  2. Reiniciar con la misma versión desplegada.
  3. Abrir `/api/health`.
- **Prueba:** `/api/health` responde 200 durante 10 minutos.
- **Hecho cuando:** Registros guardados sin claves ni mensajes de usuarios.
- **Ojo:** Es producción: necesita tu sí explícito.

## F0-02 · Encontrar la causa del cuelgue

- **Quién:** agente
- **Turno:** 2
- **Depende de:** F0-01
- **Archivos:**
  - `docs/operaciones/2026-12-18/agntia-code-manager/F0-02-CAUSA.md` (nuevo)
- **Pasos:**
  1. Leer los registros de F0-01.
  2. Comprobar la hipótesis del chat anterior (atasco en la base de datos) sin darla por cierta.
  3. Escribir causa, prueba y arreglo mínimo.
- **Prueba:** La causa se reproduce o hay una línea de registro que la demuestra.
- **Hecho cuando:** El documento distingue lo probado de lo supuesto.

## F0-03 · Arreglar la causa

- **Quién:** agente
- **Turno:** 3
- **Depende de:** F0-02
- **Archivos:**
  - se decide al conocer la causa
- **Pasos:**
  1. Prueba que falla, arreglo mínimo, prueba que pasa.
- **Prueba:** Prueba nueva en verde y 24 h sin otro 503.
- **Hecho cuando:** Desplegado con `deploy-api-certified.yml`.

## F0-04 · Arreglar el workflow «Deploy»

- **Quién:** agente
- **Turno:** 1
- **Depende de:** nada
- **Archivos:**
  - se decide al conocer la causa
- **Pasos:**
  1. El último intento (17 dic, `441c7eeb`) falló en el paso `Run pnpm test`, antes de copiar claves.
  2. Identificar la prueba que falla allí y no en CI, y corregirla sin desactivarla.
- **Prueba:** El trabajo `gate` de `deploy.yml` termina en verde.
- **Hecho cuando:** «Deploy» vuelve a copiar las claves de Doppler a Fly.
- **Ojo:** Es el workflow que copia las claves; `deploy-api-certified.yml` no lo hace.

## F0-05 · Comprobar las claves de los modelos

- **Quién:** founder
- **Turno:** 2
- **Depende de:** F0-04
- **Archivos:**
  - ninguno (acción manual)
- **Pasos:**
  1. Revisar en Doppler `prd` solo los nombres: clave de OpenRouter y que no queden `FAST_LLM_PROVIDER` o `FAST_LLM_MODEL` antiguos.
  2. Lanzar «Deploy» en producción.
- **Prueba:** El arranque no registra claves ausentes.
- **Hecho cuando:** LAIA usa el modelo configurado en `fly.toml`.

## F0-06 · Probar LAIA de verdad

- **Quién:** founder
- **Turno:** 3
- **Depende de:** F0-01, F0-05
- **Archivos:**
  - ninguno (acción manual)
- **Pasos:**
  1. Enviar «hola» en Maitreya y en Founder.
  2. Si falla, tocar «Ver motivo» y buscar `cognition_turn_failed` en los registros.
- **Prueba:** Dos respuestas reales, una por empresa.
- **Hecho cuando:** Captura o identificador de turno de ambas.
