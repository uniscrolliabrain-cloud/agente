# Voz y dictado propios

Las llamadas pueden hablar y escuchar con dos servicios de este servidor, sin tarjeta gráfica. ElevenLabs queda de repuesto. La instalación, los servicios y las [licencias](../../infra/servidor/voz/LICENCIAS.md) están en [infra/servidor/voz](../../infra/servidor/voz/instalar.sh).

| Servicio | Qué hace | Puerto, solo en `127.0.0.1` |
|---|---|---|
| `agntia-voz` | Pocket TTS en español, con el modelo en memoria. Dos frases a la vez | 8821 |
| `agntia-oido` | Nemotron 3.5 ASR a trozos de 320 ms: audio entero y en directo | 8822 |

Cada uno tiene su usuario sin permisos, sin salida a internet, con límite de procesador y memoria y menos prioridad que la aplicación. Piden una llave guardada en `/etc/agntia`.

## Variables de la aplicación

`AGNTIA_VOZ_URL` y `AGNTIA_VOZ_KEY` encienden las voces; `AGNTIA_OIDO_URL` y `AGNTIA_OIDO_KEY`, el dictado. `AGNTIA_VOZ=0` y `AGNTIA_OIDO=0` los apagan sin borrar nada. Solo se admite una dirección de la propia máquina. Sin estas variables todo funciona como antes.

## Cómo se comporta

- Las voces propias salen en Ajustes > Voces y caras junto a las de ElevenLabs. Se guardan con `provider: "own"`; sin él, la voz es de ElevenLabs. Al elegir una propia se recuerda la anterior en `spare`.
- Si la voz propia no empieza en 1,5 segundos, falla o está ocupada, esa frase sale con la voz de ElevenLabs de la misma persona. Si se corta a medias, la frase acaba ahí y la llamada sigue.
- Sin llave de ElevenLabs, quien tenía una voz suya habla con una propia.
- [decir.py](../../infra/servidor/voz/decir.py) pasa a palabras cifras, euros, horas, fechas y teléfonos, que el modelo no sabe leer.
- `POST /hear` prueba primero el dictado propio. Si falla o sale vacío, va a Scribe: suelto, un «sí» muy corto se le escapa a menudo.
- El directo habla el protocolo de Scribe. `POST /ear` da un pase de un solo uso que caduca en 30 segundos y el navegador entra por `wss` en `/api/calls/ear/live`; el [servidor](../../apps/server/src/own-speech.ts) lo comprueba y une las dos puntas. Los pases viven en la memoria del proceso: con varias copias de la API harían falta en un sitio común. Tras un fallo, el navegador pide el de Scribe.
- El audio no se guarda ni se escribe en los registros.
