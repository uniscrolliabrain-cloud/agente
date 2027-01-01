# Relevo de la traducción

Para quien traduzca Agntia (FreeBuff u otro agente). Escrito el 30 de diciembre de 2026 sobre `main` (`795aa358`). Sustituye a los [planes de Muse y Grok](../legacy/traduccion/README.md): no hace falta leerlos.

**Objetivo:** que la app se pueda usar entera en inglés, sin que cambie nada para quien la usa en español. Después, otros idiomas con las mismas piezas.

## Cómo empezar

```bash
git clone https://github.com/uniscrolliabrain-cloud/agente && cd agente
git switch -c traduccion/tarea-1
pnpm install
```

Mensaje para pegar al agente:

> Lee `AGENTS.md` y `docs/pendientes/TRADUCCION-RELEVO.md`. Trabaja en una rama nueva que salga de `main` actualizada. Haz la tarea 1 y nada más. Cuando pase la puerta, haz commit, sube la rama y para. No toques `main`, no publiques, no cambies el diseño y no uses modelos de pago. Dime en español sencillo qué has hecho, qué pruebas has pasado y qué no has probado.

Para seguir, el mismo mensaje con el número siguiente. **Una tarea, una rama, una conversación.** La siguiente empieza cuando la anterior está en `main`.

## Reglas que no se saltan

1. **Unir a `main` publica en producción.** Solo si el fundador lo pide. Nunca `push` directo a `main`, `antesala`, `produccion` ni `antesala-lista`, ni `push --force`.
2. **En español no cambia ni una letra.** Tampoco el sitio, la forma, el color, el icono ni la función de nada. Si un texto en inglés no cabe, busca una palabra más corta; no toques el estilo.
3. **No instales librerías de traducción.** La base ya está hecha y probada: `apps/web/src/i18n/`.
4. No tocar secretos, cuentas ni bases de datos. No llamar a modelos de pago: el inglés lo escribes tú.
5. **No se traducen:** AgntiaPro, Agntia, LAIA, Sol World, los nombres de los agentes y personas, lo que escribe la gente, los documentos, la memoria, las instrucciones de los agentes (*prompts*), los registros técnicos ni `apps/web/src/demo/`.
6. Los textos legales (`components/legal/`, `apps/site/`) no se tocan: los traduce y revisa una persona.
7. Decir la verdad de las pruebas: qué pasa, qué falla y qué no se ha probado.

## Cómo se traduce un texto

La frase en español **es la clave**. No se inventan nombres como `agenda.titulo`. Si falta una traducción se ve el español, nunca un hueco.

| Antes | Después |
|---|---|
| `<h2>Hoy</h2>` | `<h2>{txt("Hoy")}</h2>` |
| `aria-label="Cerrar"` | `aria-label={txt("Cerrar")}` |
| `` `Hola, ${nombre}` `` | `txt("Hola, {nombre}", { nombre })` |
| `` `${n} ${n === 1 ? "tarea" : "tareas"}` `` | `txtN(n, "{n} tarea", "{n} tareas")` |
| `toLocaleDateString("es-ES", …)` | `toLocaleDateString(local(), …)` |
| `{f.estado}` (dato guardado) | `{txtDato(f.estado)}` |

Se importa de `i18n`: `import { local, txt, txtDato, txtN } from "../../i18n";`

El inglés va en `apps/web/src/i18n/catalogos/en.json`:

```json
{
  "Hoy": "Today",
  "Hola, {nombre}": "Hello, {nombre}",
  "{n} tareas": { "one": "{n} task", "other": "{n} tasks" },
  "tienda|Abierto": "Open",
  "dato|Por aprobar": "To approve"
}
```

- **La misma palabra con dos sentidos** lleva una nota: `txt("Abierto", undefined, "tienda")`.
- **Una frase partida** por una negrita o un enlace se escribe entera en cada idioma, no a trozos sueltos. Si no se puede sin cambiar la pantalla, déjala y apúntala.
- **`txt` solo acepta la frase escrita ahí mismo.** `txt(variable)` no vale; la puerta lo rechaza.
- Inglés británico, claro y corto, de tú a tú. El mismo término siempre igual: mira antes si ya está en `en.json`.

## La trampa: textos que también son datos

Hay palabras en español que se guardan o se comparan: `f.estado === "Por aprobar"`, `section === "Cuerpo"`. **Si las traduces ahí, se rompe la app.** Se traducen solo al pintarlas, con `txtDato(…)`. Nunca en un `===`, un `case`, una clave, lo que se envía al servidor ni lo que se guarda.

Donde más hay: `fichas-v1` y `world-studio-v1`. Antes de tocar una palabra, búscala entera en el repositorio.

`toLocaleLowerCase("es")` y `localeCompare(…, "es")` sirven para buscar y ordenar: se quedan.

## La puerta de cada tarea

Todo esto tiene que pasar antes de darla por hecha:

```bash
pnpm exec tsx scripts/traduccion/comprueba.ts        # nada falta, nada sobra, variables y plurales bien
(cd apps/web && npx tsc --noEmit)
pnpm test:web
pnpm test:arquitectura
```

Ayudas:

```bash
pnpm exec tsx scripts/traduccion/comprueba.ts en --faltan              # lo que falta, listo para rellenar
pnpm exec tsx scripts/traduccion/inventario.ts web workspaces/agenda-v1  # qué textos quedan en una carpeta
```

El inventario orienta, no es una nota: cuenta también datos y nombres que no se traducen. Las frases ya pasadas a `txt` siguen contando como cadenas; lo que debe bajar es «pinta», «atributos» y «con variables».

Si una prueba busca una frase en español dentro del código y falla porque ahora va en `txt(…)`, cambia cómo la busca, no lo que comprueba. No quites pruebas.

Al acabar: una línea en `CHANGELOG.md`, marca la tarea en la tabla de abajo, `commit` y `push` en la rama.

Para verlo: abre la app con `?idioma=en` al final de la dirección, y con `?idioma=es` para volver.

## Tareas, en este orden

Rutas dentro de `apps/web/src`. El tamaño son los textos que contó el inventario el 30 de diciembre.

| Nº | Qué | Dónde | Tamaño | Estado |
|---|---|---|---|---|
| 1 | **Encender la base.** Que `main.tsx` cargue el idioma antes que la app | `main.tsx` | — | Hecha |
| 2 | **Piloto: el menú y la Agenda** enteros en inglés | `components/SidebarV2.tsx`, `MobileNav.tsx`, `TopBarV2.tsx`, `AppShell.tsx`, `CommandPalette.tsx` y `workspaces/agenda-v1` | 177 la Agenda | Hecha |
| 3 | Ajustes, avisos, aprobaciones y lo demás de uso común | Archivos sueltos de `components/`, menos los del chat; `components/command-center`, `components/team`, `lib` | Unos 500 | Hecha |
| 4 | Chat, llamadas y asistente (solo los textos) | `components/Chat*`, `MobileChat*`, `Message*`, `LiveCall.tsx`, `components/chat`, `components/chat-ux-v2`, `asistente` | Unos 350 | Hecha |
| 5 | Correo y WhatsApp | `workspaces/correo-v1`, `comunicacion-v1`, `comunicaciones` | 428 | Hecha |
| 6 | Archivos y hojas | `workspaces/drive-v1`, `hojas-v1`, `documents-explorer` | 346 | Hecha |
| 7 | **Fichas** y cartera. Aquí está la trampa de los datos | `workspaces/fichas-v1`, `cartera-v1` | 442 | Hecha |
| 8 | Patrimonio, perfil, permisos, libro (los botones, no el texto del libro), Elia, modelos y escritorio | `workspaces/patrimonio-v1`, `perfil-v1`, `permisos-v1`, `libro-v1`, `elia-v1`, `modelos-v1`, `escritorio-v1` | 597 | Hecha |
| 9 | Conocimiento, tareas, equipo, analítica y Centro de mando | `workspaces/knowledge-v1`, `tasks-automations-v1`, `team-v1`, `analytics-v1`, `command-center-*`, `product` | Unos 740 | Hecha |
| 10 | Entrada, regalo y **errores que manda el servidor** | `components/login-v3`, `gift`, `api` | 244, más 694 errores | Hecha |
| 11 | **El botón de idioma** en Ajustes | `components/SettingsMenu.tsx` | — | Hecha |

Si una tarea se hace larga, pártela por carpetas y entrega cada una con su puerta.

### Tarea 1, al detalle

En `main.tsx`:

1. `App` y `LegalV1` pasan de `import` normal a `lazy(() => import(…))`, como ya están `Portal` y `ObserverApp`.
2. Se importa `cargaIdioma` de `./i18n` y se pinta después: `void cargaIdioma().then(() => ReactDOM.createRoot(…).render(…));`

Tiene que ser en ese orden porque hay listas con textos que se crean al importar un archivo, como el menú de `SidebarV2.tsx`. Ya se probó así, compilado y en un navegador, con tres palabras del menú: en inglés cambiaban y en español no.

**Hecha cuando:** pasa la puerta, `pnpm --filter @agente/web build` termina, y la portada, `/legal`, `/portal` y la app con la empresa de ejemplo abren igual que antes en español.

### Tarea 2, al detalle

Es la que decide si el método vale. Traduce el menú y la Agenda sin dejar nada: botones, vacíos, errores, avisos, plurales, fechas y textos para lectores de pantalla.

**Hecha cuando:** pasa la puerta y hay capturas en español y en inglés, en móvil (390 × 844) y en ordenador, sin textos cortados. El fundador las mira antes de seguir con la 3.

### Tarea 10, al detalle

El servidor contesta los errores en español y no se cambia. Se traducen al llegar, en `api/client.ts`, donde se crea el `ApiError` con la respuesta: `txtDato(detail)`. Las frases van al catálogo como `dato|…`. Las 76 que llevan variables se quedan en español de momento.

Cuidado: `gift/GiftEntry.tsx` y `workspaces/world-studio-v1/live/coop.ts` miran si el error dice «contraseña incorrecta» o «sesión». Busca todos los que miran `.message` y arréglalos antes para que miren el código del error (`status`) u otra cosa que no cambie con el idioma.

### Tarea 11, al detalle

Una fila «Idioma» en Ajustes, hecha con las piezas que ya hay allí, que llame a `cambiaIdioma(…)`. Se guarda en ese navegador. Va la última para que nadie elija inglés con media app en español. Antes de hacerla, capturas de cómo quedaría y el «sí» del fundador.

## Repaso del 31 de diciembre

Ramas `traduccion/arreglos` y `traduccion/frances`, unidas con `main` en `traduccion/final`.

- El español vuelve a ser el de antes: se habían perdido espacios en unas diez pantallas.
- Lo que lee un cliente (recordatorio de pago, posventa, candidatura, reenvío de correo) y lo que dice la voz salen siempre en español. No dependen del idioma de quien usa la app.
- Unas 250 frases que se habían quedado sin traducir, casi todas de una sola palabra, y las fechas y cifras.
- Los errores del servidor también se traducen al entrar, en las llamadas, el correo, los archivos y los modelos.
- La bandera de Ajustes (`components/BotonIdioma.tsx`) pasa por todos los que haya en `IDIOMAS`, tocando o deslizando. Otro idioma necesita allí su bandera.
- La primera vez manda el idioma del aparato; si no lo tenemos, el país por su zona horaria (`idiomaDeLlegada`). Las páginas legales y el portal del cliente se quedan en español.
- Maya, Gonzo y los personajes de El Mundo contestan en el idioma de quien escribe (`juego-gonzo.ts`, `worlds.ts`). El cuidado de menores (`juego-cuidado.ts`) entiende español, inglés y francés: otro idioma no se abre sin eso.
- El Mundo está en los tres idiomas. Lo que llega montado en español (mensajes de `vida.ts`) pasa por `txtForma`; un objeto de textos entero, por `datosDe`; los nombres de piezas, por `nombrePieza`; y para buscar un botón por su nombre, `original`. Quedan en español los prompts y las biografías de `mentes.ts`.
- La voz del servidor solo habla español. En inglés y francés, el diario y los personajes de El Mundo usan la voz del aparato; las llamadas siguen con la del servidor.
- La comprobación avisa si a un idioma le falta un `dato|…` que otro tiene.
- **La app del hijo** (`juego/`) ya se puede traducir. Sus frases llevan la nota `juego`, así que tienen su propia traducción y su propia voz: `txt("Jugar", undefined, "juego")`.
- **Francés** entero, con su [léxico](TRADUCCION-FRANCES.md): voz de empresa en la app y voz de niños en la del hijo.
- Lo nuevo de `main` (menú de abajo, Pulgar, Proyectos, Academia, consejos, Render 3D y Formación) está en inglés y en francés.
- Lo que se guarda vuelve a guardarse en español aunque la app esté en otro idioma: el parentesco de una persona nueva y el «sí» a un trabajo de código.
- La comprobación avisa si a una frase no se le da su variable: en pantalla salía «{tiempo}» tal cual.

Los textos largos de la app del hijo también están en inglés y en francés: los 27 cursos, Luau Academy, el muro con el Modo Emperador, «Conócete» y el taller de manga. No van en los catálogos: están en `apps/web/src/juego/textos/` (`cursos-*.json` y `casa-*.json`), con la frase española como clave, y se cargan al abrir cada parte (`textos.ts`). El servidor sigue en español: las respuestas de la Academia vuelven a su frase española antes de mandarlas. Si se cambia o se añade un texto en el contenido español, `apps/web/tests/textos-juego.test.ts` avisa de la traducción que falta.

La escuela de francés va en `cursos-*.json`. En francés no es una traducción literal: los ejercicios piden escribir bien a quien ya lo habla. El ajedrez monta sus frases en `packages/domain/src/ajedrez` con `di()` y la web se las da en otro idioma desde `juego/ajedrez-textos.ts`; `ajedrez-habla.ts` entiende las jugadas en inglés y francés. El curso de DJ está en los catálogos como `dato|` (`dj/curso-textos.ts`).

Agntia Code está en los tres idiomas. Los modelos y herramientas del Estudio pasan por `estudio/nombres.ts`. Quedan en español los avisos del servidor de código y lo leído de agntia-gaming.

Mi Empresa, voces, cultura, centro de mando editorial y Observabilidad están en los tres idiomas; sus listas pasan por `datosDe`. Lo que se manda al modelo en `voces/charla.ts` se queda en español.

Quedan en español los datos de ejemplo de la demostración (lanzador antiguo, analítica y estudio de mando de ejemplo) y los mensajes de error que escribe el servidor.

## Lo que no entra ahora

Cada cosa necesita que el fundador la decida aparte:

- En qué idioma contestan los agentes. Algunos ya usan el de quien escribe; otros llevan «en español» en sus instrucciones. Cambiarlo obliga a probar con modelos de pago.
- Voz y teléfono.
- Correos automáticos y páginas que ve un cliente: hay que saber en qué idioma lee cada uno.
- Textos legales.
- Guardar el idioma en la cuenta, para que valga en todos los aparatos.

## Añadir otro idioma

Una línea en `IDIOMAS` (`i18n/index.ts`), un archivo nuevo en `catalogos/` y la puerta. Inglés y francés ya están. Orden previsto: italiano, griego, alemán y portugués. Árabe y hebreo se leen de derecha a izquierda y piden una campaña propia.

