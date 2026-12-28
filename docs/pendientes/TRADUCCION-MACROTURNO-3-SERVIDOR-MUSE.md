# Traducción — Macroturno 3: servidor y errores (simulación Muse)

2026-12-28. Solo lectura, contrato simulado, nada construido.

## Audit

`apps/server/src`: 2.359 líneas con español fuera de tests, pero solo 6 `throw new Error` con texto español y 21 campos `error/message` con español. Frente a eso, 2.123 códigos en mayúsculas tipo `TENANT_STORAGE_SCOPE_MISMATCH`: el servidor ya habla en códigos, no en frases. El grueso del español servidor es prompts, instrucciones de SOP, comentarios y textos de plantillas, no errores de API.

## Diagnóstico

Esta zona es la más barata de todas: el contrato correcto ya existe de hecho. Falta formalizarlo: cada código que llega al usuario necesita clave de catálogo; los códigos internos de log no se traducen nunca. Los 27 textos sueltos pasan a código+clave. Prompts internos quedan en español (el modelo entiende) con instrucción de responder en la lengua del usuario, ya presente.

## Contrato simulado

- Servidor emite `{code, key, vars}`; nunca frase final para usuario. Cliente traduce con el mismo catálogo ICU del Macroturno 2, namespace `error.*` y `aviso.*`.
- Registro de códigos visibles: lista cerrada código → clave; código visible sin clave = puerta que falla en tests.
- Logs, métricas y receipts quedan en código/inglés técnico, sin traducir: son evidencia, no interfaz.
- Plantillas que el servidor envía fuera (correo, WhatsApp, portal) salen por locale del destinatario, no del emisor: eso es Macroturno 4.
- Validaciones de formularios: código por campo, el cliente pinta.

## Puertas que deben fallar

Error nuevo con frase española para usuario; código visible sin clave en alguna lengua publicada; variable del servidor no declarada en la clave ICU.

**Gate 3:** informe en chat. Sin "sigue" no hay Macroturno 4.
