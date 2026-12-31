# Podcast

Una cara te entrevista, se os graba a los dos por separado y el resultado va al editor de vídeo. También sirve para grabar solo la voz, hablando o cantando.

## Dónde está

- **Pantalla:** `apps/web/src/workspaces/podcast-v1/`
- **Servidor:** `apps/server/src/podcast.ts`, en `/api/podcast`
- **Efectos de voz:** `apps/web/src/voz-fx/`, los mismos del juego
- **Editor:** el de Vídeo de Agntia Code (`agntia-video`), por sus rutas de siempre

## Cómo funciona

1. **Se abre.** El servidor pide a Nuance un pase de un uso con el briefing, el texto y lo que Fast sabe. La llave no sale del servidor.
2. **Se conversa.** Mientras la persona habla, Fast busca lo que viene a cuento y se lo pasa a la cara como apunte. La cara no tiene herramientas ni permisos.
3. **Se graba.** Las dos voces, sin comprimir y con el mismo reloj; cada cámara, en su vídeo. Se guarda a trozos cada dos segundos en el aparato: si se cierra la app, lo grabado sigue.
4. **Se arregla.** Volumen, sonido de estudio, efectos y autotune por voz. Se calculan en el aparato y nunca cambian el original.
5. **Se lleva al editor.** Sube los vídeos y las voces mezcladas, y monta la imagen de quien habla en cada momento. No publica.

La cara es una pieza suelta: `cara.ts` devuelve su imagen, su voz y cómo colgar. Para usar otra, otra función con lo mismo.

## Palabras

| Aquí | Capacidad | Verbo |
|---|---|---|
| Empezar la entrevista | `podcast.interview.start` | Execute |
| Llevar al editor | `podcast.recording.save` | Write |

Son nombres propuestos. Todavía no están en el registro de capacidades: hoy solo lo usa una persona con los botones.

## Encenderlo

| Variable | Para qué |
|---|---|
| `NUANCE_API_KEY` | La cara. Sin ella se puede grabar la voz, pero no hay entrevista. En Doppler está como `MUANCELABS_API_KEY`; también vale `NUANCELABS_API_KEY` |
| `PODCAST_MINUTOS_DIA` | Minutos de entrevista al día, 60 de serie. Se cuentan en memoria: al publicar una versión empiezan de cero |

## Lo que hay que saber

- La entrevista solo la abre quien dirige. La cara habla y entiende inglés.
- Con «Que sepa lo que sabe Agntia» se envían a Nuance datos de la empresa. Se le pide que no los diga, pero es un modelo: hay que escuchar el episodio antes de publicarlo.
- Un minuto con los dos vídeos ocupa unos 60 MB en el aparato. Es el material para montar; lo que se descarga sale comprimido: MP3, o un vídeo ligero. También se puede bajar el original.
- Lo grabado vive solo en ese navegador. Borrar los datos del navegador lo borra.
- Los subtítulos se piden solos si el motor de vídeo tiene su modelo de transcripción.

## Lo que falta

LUT de cine y pantalla partida (en `agntia-video`), limpieza de voz con IA, base musical para cantar, mandos para el chat y publicación en redes.
