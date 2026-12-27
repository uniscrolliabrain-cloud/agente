# Voz y dictado propios

Las llamadas hablan y escuchan con dos servicios de este servidor, sin tarjeta gráfica. Todas las voces son propias; ElevenLabs solo queda de repuesto del dictado. La instalación, los servicios y las [licencias](../../infra/servidor/voz/LICENCIAS.md) están en [infra/servidor/voz](../../infra/servidor/voz/instalar.sh).

| Servicio | Qué hace | Puerto, solo en `127.0.0.1` |
|---|---|---|
| `agntia-voz` | Pocket TTS en español, con el modelo en memoria. Dos frases a la vez | 8821 |
| `agntia-oido` | Parakeet TDT 0.6B v3: audio entero y en directo. Lee la frase entera muy deprisa, así que en directo la vuelve a leer cada poco | 8822 |

Cada uno tiene su usuario sin permisos, sin salida a internet, con límite de procesador y memoria y menos prioridad que la aplicación. Piden una llave guardada en `/etc/agntia`.

## Variables de la aplicación

`AGNTIA_VOZ_URL` y `AGNTIA_VOZ_KEY` encienden las voces; `AGNTIA_OIDO_URL` y `AGNTIA_OIDO_KEY`, el dictado. `AGNTIA_VOZ=0` y `AGNTIA_OIDO=0` los apagan sin borrar nada. Solo se admite una dirección de la propia máquina. Sin las de la voz no hay llamadas habladas.

## Cómo se comporta

- En Ajustes > Voces y caras solo salen voces propias, guardadas con `provider: "own"`. Una elección antigua sin él era de ElevenLabs: no se borra, pero esa persona habla con su voz de partida ([call-voices.ts](../../apps/server/src/call-voices.ts)).
- Si la voz no empieza en 3 segundos, falla o está ocupada, se repite una vez y, si tampoco, se dice que no responde. Si se corta a medias, la frase acaba ahí y la llamada sigue.
- [decir.py](../../infra/servidor/voz/decir.py) pasa a palabras cifras, euros, horas, fechas y teléfonos, que el modelo no sabe leer.
- `POST /hear` prueba primero el dictado propio. Si falla o sale vacío, va a Scribe: suelto, un «sí» muy corto se le escapa a menudo.
- El directo habla el protocolo de Scribe. `POST /ear` da un pase de un solo uso que caduca en 30 segundos y el navegador entra por `wss` en `/api/calls/ear/live`; el [servidor](../../apps/server/src/own-speech.ts) lo comprueba y une las dos puntas. Los pases viven en la memoria del proceso: con varias copias de la API harían falta en un sitio común. Tras un fallo, el navegador pide el de Scribe.
- El audio no se guarda ni se escribe en los registros.
