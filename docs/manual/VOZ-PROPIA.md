# Voz y dictado propios

Las llamadas hablan y escuchan con dos servicios de este servidor, sin tarjeta gráfica. Las voces de partida son propias; quien quiera elige una de pago. ElevenLabs solo queda de repuesto del dictado. La instalación, los servicios y las [licencias](../../infra/servidor/voz/LICENCIAS.md) están en [infra/servidor/voz](../../infra/servidor/voz/instalar.sh).

| Servicio | Qué hace | Puerto, solo en `127.0.0.1` |
|---|---|---|
| `agntia-voz` | Pocket TTS en español, con el modelo en memoria. Dos frases a la vez | 8821 |
| `agntia-oido` | Parakeet TDT 0.6B v3: audio entero y en directo. Lee la frase entera muy deprisa, así que en directo la vuelve a leer cada poco | 8822 |

Cada uno tiene su usuario sin permisos, sin salida a internet, con límite de procesador y memoria y menos prioridad que la aplicación. Piden una llave guardada en `/etc/agntia`.

## Variables de la aplicación

`AGNTIA_VOZ_URL` y `AGNTIA_VOZ_KEY` encienden las voces; `AGNTIA_OIDO_URL` y `AGNTIA_OIDO_KEY`, el dictado. `AGNTIA_VOZ=0` y `AGNTIA_OIDO=0` los apagan sin borrar nada. Solo se admite una dirección de la propia máquina. Sin las de la voz no hay llamadas habladas. `AGNTIA_VOZ_A_LA_VEZ` (2) dice cuántas frases a la vez reparte la aplicación: tiene que ser el mismo número que en el servicio.

## Cómo se comporta

- En Ajustes > Voces y caras salen las propias, guardadas con `provider: "own"`, y las de pago, con `provider: "model"`. Una elección antigua sin ninguno de los dos era de ElevenLabs: no se borra, pero esa persona habla con su voz de partida ([call-voices.ts](../../apps/server/src/call-voices.ts)).
- Las llamadas pasan [delante](../../apps/server/src/voz-turnos.ts) del juego, las muestras y el Estudio, y esperan un motor hasta 2,5 segundos. Si la voz falla en menos de un segundo, el servidor la pide otra vez; si no empieza en 3, se dice que no responde. El navegador solo repite si se cae la red. Si se corta a medias, la frase acaba ahí y la llamada sigue.
- Cada voz empieza con un silencio de 0,2 a 1,1 segundos. En las llamadas, [el navegador lo quita](../../apps/web/src/lib/call-voice.ts) (`trimStart`) y deja 80 ms para no comerse la primera sílaba.
- [decir.py](../../infra/servidor/voz/decir.py) pasa a palabras cifras, euros, horas, fechas y teléfonos, que el modelo no sabe leer.
- `POST /hear` prueba primero el dictado propio. Si falla o sale vacío, va a Scribe: suelto, un «sí» muy corto se le escapa a menudo.
- El directo habla el protocolo de Scribe. `POST /ear` da un pase de un solo uso que caduca en 30 segundos y el navegador entra por `wss` en `/api/calls/ear/live`; el [servidor](../../apps/server/src/own-speech.ts) lo comprueba y une las dos puntas. Los pases viven en la memoria del proceso: con varias copias de la API harían falta en un sitio común. Tras un fallo, el navegador pide el de Scribe.
- El audio no se guarda ni se escribe en los registros.

## Voces de pago

`VOZ_MODELOS_V1`. [voz-modelos.ts](../../apps/server/src/voz-modelos.ts) tiene la lista (Microsoft, Gemini, Deepgram y ElevenLabs), por OpenRouter y con la llave de los modelos del chat. Reciben la frase que se va a oír y nada más: no escuchan, no piensan ni tienen permisos.

- `VOCES_MODELO=0` las apaga. `VOCES_MODELO_TOPE` es lo que puede gastar cada persona al día, en dólares: 1 si no se dice otra cosa.
- Si una falla o se llega al tope, esa persona sigue con la voz gratuita que le toca de partida. La que falla descansa un minuto.
- El gasto se calcula por letras con la lista pública de precios; no es la factura. Los nombres y precios de las voces no se han probado con llave.
