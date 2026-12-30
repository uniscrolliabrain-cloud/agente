# Diagnóstico

30 de diciembre de 2026, sobre `main` en `3385e6ab4`. El repositorio solo se ha leído. Las pruebas se han hecho en una copia de usar y tirar.

| Etiqueta | Qué quiere decir |
|---|---|
| **HECHO** | Lo he ejecutado y he visto el resultado |
| **OBSERVADO** | Lo he leído en el código |
| **DOCUMENTADO** | Lo dice el proveedor u otra fuente enlazada; no lo he probado |
| **PENDIENTE** | Sin comprobar |

## 1. Qué hay ya

| Pieza | Dónde | Sirve para la ventana |
|---|---|---|
| Chromium aislado, con Playwright | `apps/worker/src/` | Sí. Solo webs públicas; la red interna está cerrada |
| Mesa «Navegador» del Estudio, con turnos *Los dos / Yo / La IA* | `apps/server/src/code/estudio/comandos.ts`, `apps/web/src/workspaces/code-v1/estudio/mesas/Navegador.tsx` | **Es la base.** Solo entra el fundador, o Sol World por su propio puente |
| Navegador de los chats | `apps/server/src/browser.ts`, `/api/browsers/*` | No. Laia lo usa para leer webs (`browse_web`). Ninguna pantalla lo llama |
| Pantalla dividida | `App.tsx` (`openSplit`), `ux/SplitPane.tsx` | No. Parte la pantalla; no flota y encoge el juego |
| Charla del juego | `live/Cajon.tsx`, variable `--gm-charla` | Es el modelo: hoja clara que aparta los mandos |
| Entrada aparte sin menús | `apps/web/src/main.tsx` (`isObserver`) | Es el modelo para abrir Agntia dentro |
| Pasar de una pantalla a otra | `lib/app-bridge.ts` | Sí |

La aplicación de Android es una actividad web de confianza: Chrome enseñando la web. **No tiene un WebView propio que se pueda manejar.** Lo de «WebView visible más Playwright» no corresponde a esta app.

## 2. Fallos que ya están en `main`

### V01 · La IA mira aunque conduzcas tú — GRAVE — HECHO

Con el mando en «Yo», un clic de la IA se rechaza. Pero `leer` y `capturar` no miran quién manda:

```text
NIEGA  IA clic con mando persona    => Ahora conduce Alfonso.
PASA   IA leer con mando persona    => «SALDO SECRETO 1234 · código 998877»
PASA   IA capturar con mando persona => Captura guardada.
```

Causa: a esos dos mandos les falta `deja(d, x)` en `comandos.ts`. Arreglo: [parche 01](parches/01-mando-de-la-persona.patch).

### V02 · La IA recupera el mando con «deshacer» — GRAVE — HECHO

Quién manda se guarda con el proyecto. Deshacer vuelve a una versión anterior, y con ella al mando de antes. En la prueba, tres «deshacer» y la IA ya tocaba la página. También le pasa a la persona sin querer.

Causa: `Estudio.deshacer` no distingue el navegador. Arreglo: [parche 01](parches/01-mando-de-la-persona.patch). En una web no hay nada que deshacer: lo hecho, hecho está.

### V03 · Escribir mueve al muñeco — GRAVE para esta campaña — HECHO

Con teclado, `GranMundo.tsx` escucha las teclas de toda la página. En la charla:

| | Se escribe «ww dd ww» y una w larga | El muñeco |
|---|---|---|
| Hoy | `wwddwww` | Anda 14 m |
| Con el [parche 02](parches/02-teclas-del-juego.patch) | `ww dd www` | No se mueve |

### V04 · El muñeco sigue andando solo — MEDIO — HECHO

Si mantienes una tecla y tocas otra ventana, el juego no se entera de que la sueltas. Hoy sigue a 9 metros por segundo; con el parche 02 se para.

### V05 · Borrar no olvida — GRAVE — OBSERVADO

Borrar un proyecto de navegador borra su ficha (`almacen.ts`, `borra`), pero **el perfil con las cookies se queda** en el disco del navegador, sin cifrar. El servicio no tiene ninguna orden para borrarlo. Además, al llegar a 20 perfiles guardados da `PROFILE_LIMIT` y ya no abre ninguno nuevo.

### V06 · «No compres» es solo una frase — GRAVE — HECHO

Que la IA no compre ni envíe está escrito en sus instrucciones (`instrucciones.ts`). Nada lo impide: con el mando en «Los dos», `clic_en «Confirmar compra»` pasa.

## 3. Lo que choca al ponerlo en el juego

| | Hallazgo | Estado | Qué obliga a hacer |
|---|---|---|---|
| V07 | Los mandos están en el cuarto derecho. En 844×390, menú de 664 a 830 y mano de 612 a 824; un cuarto de pantalla empieza en 633 | HECHO | Apartarlos. Con 280 puntos no choca nada en móvil tumbado, de pie ni ordenador |
| V08 | Los globos de los personajes se meten debajo de la ventana | HECHO, se ve en la maqueta | Contar la ventana como borde |
| V09 | De pie, un cuarto son 97 puntos | HECHO | De pie, flota: 240×260 |
| V10 | El navegador siempre mide 1280×800. En 280 puntos las letras quedan a un 22 % | OBSERVADO | Tamaño de móvil |
| V11 | La pantalla se pide cada 1,8 s, en PNG. Sin sonido | OBSERVADO | No sirve para vídeo. Para webs, más ligera y más seguida |
| V12 | La app mira el ancho del aparato en 176 reglas de estilo y 41 archivos | HECHO, contado | Pintar Agntia en un hueco de 360 puntos de un ordenador saldría con diseño de ordenador. Tiene que ir en un marco |
| V13 | El mismo chat abierto en dos sitios da «Conversación modificada. Recarga» | OBSERVADO | Un chat, un solo dueño |
| V14 | Un segundo arranque de la app encendería otro asistente de voz, avisos e instalación | OBSERVADO | Entrada sin nada de eso |
| V15 | La orden «dame el mando» hace cola detrás de lo que esté haciendo la IA, hasta 45 s | OBSERVADO | Un corte que no espere |
| V16 | El navegador cierra las ventanas nuevas y los canales en directo | OBSERVADO | Enlaces que abren ventana: abrirlos en la misma. Entrar con ventana emergente y chats en directo seguirán sin ir |
| V17 | El servidor manda `referrer-policy: no-referrer` | HECHO, visto en producción | YouTube lo rechaza con el [error 153](https://til.simonwillison.net/youtube/fixing-153-embed). Se corrige solo en ese marco |
| V18 | La portada de la app no dice quién puede meterla en un marco | HECHO, visto en producción | Permitirlo solo a la propia app |
| V19 | El paso del Estudio en la app no reenvía lo que va detrás de `?` | OBSERVADO | El formato de la imagen se decide en el servidor |

Medida de V11, con una página de ejemplo y sin red:

| Pantalla | Formato | Peso | Tiempo |
|---|---|---|---|
| 1280×800 | PNG, como hoy | 1.010 KB | 51 ms |
| 412×780 | JPEG al 60 % | 33 KB | 17 ms |

Treinta veces menos. Pidiendo dos o tres por segundo se gasta menos que hoy.

## 4. Lo que no depende de nosotros

| Límite | Fuente | Qué se hace |
|---|---|---|
| Google puede bloquear la entrada en navegadores manejados por programa | [Ayuda de Google](https://support.google.com/accounts/answer/7675428?hl=en) | Drive, Gmail y Calendar, por las conexiones que ya hay. **No se disfraza el navegador** |
| YouTube exige al menos 200×200 y nada encima; recomienda 480×270 | [Requisitos](https://developers.google.com/youtube/terms/required-minimum-functionality), [reproductor](https://developers.google.com/youtube/iframe_api_reference) | Nada tapa el vídeo. Con 280 puntos cabe un vídeo de 280×200 |
| TikTok ofrece un reproductor de un vídeo, no su portada | [Documentación](https://developers.tiktok.com/doc/embed-player/) | Pegar el enlace de un vídeo |
| Muchas webs no se dejan meter en un marco | Conocido | Esas van por el navegador |
| Algunas webs desconfían de navegadores en un servidor | PENDIENTE | Lo resuelve la persona. No se esquivan los CAPTCHA |

## 5. Pruebas de partida

| Qué | Resultado |
|---|---|
| Estudio (`estudio.test.ts`) | 10 de 10 |
| Navegador, Sol World y mundos | 28 de 28 |
| Web entera (`apps/web/tests`) | 393 de 393 |
| Con el parche 01: prueba nueva sin el arreglo | Falla, como debe |
| Con el parche 01: Estudio | 11 de 11 |
| Con el parche 02: su prueba y los tipos de la web y del servidor | Pasan |
| Con el parche 02: el juego real en Chromium | Tabla de V03 y V04 |

**PENDIENTE:** la versión publicada dice ser `3efbe6ade`, que no aparece en la copia del repositorio que he usado. Los fallos están comprobados en `main`, no en lo publicado.

**NO EJECUTADO:** batería completa con los parches, móvil de verdad, navegador contra webs reales (la red de esta sesión no deja), producción por dentro y cuánto gasta tener dos aplicaciones abiertas a la vez. No consta si el Estudio tiene su navegador encendido en producción; el de los chats sí lo está.
