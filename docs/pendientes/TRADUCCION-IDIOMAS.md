# Campaña de idiomas

Para quien traduzca Agntia a un idioma nuevo (FreeBuff u otro agente). Escrito el 31 de diciembre de 2026 sobre `traduccion/arreglos` (`bd62b68a3`). Las reglas generales están en [TRADUCCION-RELEVO.md](TRADUCCION-RELEVO.md). Aquí está la **plantilla** para hacer un idioma entero y la **campaña**: qué idiomas hay, en qué orden y cómo se entregan.

**Base:** sal de `origin/traduccion/arreglos` mientras no esté en `main`. Cuando `arreglos` esté en `main`, sal de `main` actualizada. Esa base ya trae las dos voces (`juego|` para la app del hijo), el botón de idioma que pasa por todos los de `IDIOMAS` y la comprobación de `dato|…`.

**Una conversación, un idioma, una rama.** Rama `traduccion/<código>`. Se sube y se para. No se toca `main` ni `antesala`.

## La plantilla: un idioma por turno

### 0. Antes de empezar

- Lee `AGENTS.md`, `docs/pendientes/TRADUCCION-RELEVO.md` y este documento.
- Mira `docs/pendientes/TRADUCCION-FRANCES.md`: es el ejemplo de léxico (las decisiones de palabras y de tono de un idioma). Si el tuyo tiene trampas de trato (tú/usted, género, artículos, alfabeto), escribe su léxico `docs/pendientes/TRADUCCION-<IDIOMA>.md` con la misma estructura y súbelo en la rama.
- Rama:

```bash
git fetch origin && git switch -c traduccion/<código> origin/traduccion/arreglos
pnpm install
```

### 1. Encender el idioma

- En `apps/web/src/i18n/index.ts`, añade **una línea** a `IDIOMAS` con el código, el nombre en su idioma y su `local` (la tabla de abajo ya los trae). El orden de `IDIOMAS` es el orden del botón de idioma: va al final.
- Crea `apps/web/src/i18n/catalogos/<código>.json` con `{}`.
- Saca la plantilla del catálogo:

```bash
corepack pnpm exec tsx scripts/traduccion/comprueba.ts <código> --faltan > /tmp/<código>.json
```

Esa salida es la plantilla: **todas** las claves de `en.json`, en español, con las formas de plural ya puestas según `Intl.PluralRules(<código>)`. Hoy son **6.096 claves**: 4.586 frases normales (de ellas 218 `juego|`), 1.510 `dato|` y 30 con plural. Si `en.json` ha crecido, la plantilla crece con él.

El código tiene que ser una etiqueta que `Intl.PluralRules` reconozca: comprueba que `new Intl.PluralRules("<código>").resolvedOptions().locale` no cae en `en-US` (eso daría plurales equivocados). El `local` de `IDIOMAS` puede ser distinto del código (por ejemplo `pt` con `pt-PT`).

### 2. La voz: dos voces que no se mezclan

| Voz | Dónde | Cómo se reconoce | Trato |
|---|---|---|---|
| **Empresa** | Toda la app | Todas las claves menos las de abajo | El trato normal de una app de trabajo en ese idioma (usted, vous, Sie, Lei… el que use el idioma) |
| **Niños** | La app del hijo: `apps/web/src/juego/` y el «Espacio de juegos» por dentro | La clave empieza por `juego\|` | De tú, corto y claro, como a un niño |

Si la misma frase está con `juego|` y sin ella, son dos traducciones distintas. Está hecho así a propósito.

**Cómo suena la voz de empresa** (vale para cualquier idioma):

1. Verbo primero y frase corta.
2. Pregunta directa. Nada de «¿desea usted…?».
3. La app habla en primera persona del plural (nosotros/on/we), según el idioma.
4. Los agentes hablan en primera persona («Me encargo», «No he encontrado»).
5. Botones en infinitivo o en la forma de la acción; instrucciones en imperativo.
6. Los errores dicen qué pasa y qué hacer, sin disculpas largas.
7. Palabras extranjeras solo si ya son normales en ese idioma de oficina. Nada de siglas crípticas.
8. Sin exclamaciones ni emojis, salvo que los lleve el español.
9. Evita marcar género si se puede. Sin punto medio ni paréntesis.

Escribir el léxico del idioma antes de traducir ahorra cambios después: el mismo término siempre igual, y el mismo tuteo en todas partes.

### 3. Traducir por bloques

- En el orden de `en.json`.
- Bloques de unas **300 frases**, cada uno con su **commit** (`Idioma: bloque N (frases X-Y)`). Un idioma entero son unos 21 bloques.
- Antes de fijar un término, mira cómo lo dice `en.json`; la misma palabra se traduce siempre igual.
- Al archivar el catálogo, pon las claves en el mismo orden que `en.json`.

**Lo que no se toca:**

- Las claves (el español) no cambian ni una letra. Tampoco los nombres de las variables: `{nombre}`, `{n}`, `{fecha}`… quedan igual y en el mismo orden que haga falta al idioma.
- Los espacios de los extremos son parte de la frase. Si la clave empieza o acaba con espacio, o es un trozo que se pega a otra cosa (por ejemplo `Poner «` y `» a todos`), la traducción tiene que encajar donde se pega. Mira cómo se usa en el código y no quites ni añadas espacio a ciegas.
- `dato|…`: la clave lleva el prefijo `dato|`, pero el valor **no**: solo el texto traducido (`"dato|Por aprobar": "Zu genehmigen"`).
- `juego|…`: la clave lleva `juego|`; el valor es la frase en voz de niños, sin el prefijo.
- Plurales: las formas son las que trajo la plantilla (las que pide `Intl.PluralRules`). No sobran ni faltan; no se inventan formas nuevas.
- Nombres que no se traducen: AgntiaPro, Agntia, LAIA, Sol World, los nombres de agentes y personas, marcas y servicios (OpenRouter, GitHub, Gmail, Drive, Chrome, Safari…), y lo que dice el relevo que no se toca (datos de ejemplo, textos legales, instrucciones de agentes, memoria, registros).

**Tipografía:**

- El español `¿` y `¡` no se copian: casi ningún idioma los usa.
- Usa el apóstrofo tipográfico (`’`) y las comillas propias del idioma.
- Los espacios finos delante de `; ! ? :` y dentro de `« »` son cosa del francés. En los demás idiomas, la puntuación normal de ese idioma. (Sí, las comillas angulares `« »` van sin espacio dentro en italiano, griego o polaco.)
- Fechas y números los adapta `local()` en el código; no se escriben números a mano en el catálogo.

### 4. Pasar la puerta

```bash
corepack pnpm exec tsx scripts/traduccion/comprueba.ts <código>   # nada falta, nada sobra, variables y plurales bien
(cd apps/web && npx tsc --noEmit)
corepack pnpm test:web
corepack pnpm test:arquitectura
```

Si falla algo, se arregla; no se quitan pruebas ni se salta la comprobación.

`pnpm test:web` reconoce sola cualquier catálogo nuevo de `apps/web/src/i18n/catalogos/` y solo mira que lo que ya hay esté bien: un idioma a medias no hace fallar las pruebas. Que no falte nada lo dice `comprueba.ts <código>`.

Para ver con qué faltan o han cambiado frases nuevas:

```bash
corepack pnpm exec tsx scripts/traduccion/comprueba.ts <código> --faltan
```

### 5. Mirarlo

Abre la app con `?idioma=<código>` (la entrada con `/?acceso=1&idioma=<código>` y la empresa de ejemplo). Míralo en móvil (390 × 844) y en ordenador. Busca textos cortados o que se salgan. No cambies el diseño: si algo no cabe, acorta la palabra. Haz capturas de antes y después si tocas algo.

### 6. Cerrar

- Una línea en `CHANGELOG.md`, dentro de `### Traducción` bajo `## Unreleased`.
- Una línea al final de `## Añadir otro idioma` en `TRADUCCION-RELEVO.md`, con este formato: `- **<Idioma> (rama `traduccion/<código>`):** catálogo completo (N claves), voz de empresa y voz de niños.`
- Commit y push de la rama `traduccion/<código>`.
- Informe en español sencillo: qué has hecho, qué pruebas has pasado, qué no has probado, qué términos no estaban en el léxico y has decidido tú, y 10 frases de ejemplo de empresa y 10 de la app del hijo.

Si la web crece después y pide frases nuevas, se añaden a `<código>.json` con `comprueba.ts <código> --faltan` en otra rama; no hace falta rehacer el idioma.

### La tarea diaria de GitHub

La acción [Traducción al día](../../.github/workflows/traduccion-diaria.yml) corre cada día a las 05:17 UTC sobre `main` (y a mano desde Actions → «Traducción al día» → Run workflow). No usa modelos, no toca `main` ni `antesala` y no despliega.

- Lee el código de la web y compara con cada catálogo de `apps/web/src/i18n/catalogos/` con el mismo criterio que `comprueba.ts` (frases, plurales, variables, `dato|…` y frases que el código no puede leer).
- Crea o actualiza un issue abierto con el título «Traducción al día: frases sin traducir». El texto lo prepara `scripts/traduccion/tarea.ts` y lleva la lista por idioma y los pasos para hacerla.
- Cuando no falta nada, cierra el issue solo y lo vuelve a abrir si el código pide frases nuevas.
- Solo cuida los idiomas que ya tienen catálogo; empezar un idioma nuevo sigue siendo cosa de esta campaña.

GitHub solo ejecuta las acciones programadas desde la rama principal (`main`): la tarea empieza a correr cuando esta rama esté integrada en `main`. Se puede lanzar a mano en cuanto esté en `main` (o en la rama que la tenga) con el botón de Actions.

## Mensaje para pegar al agente

> Lee `AGENTS.md`, `docs/pendientes/TRADUCCION-RELEVO.md` y `docs/pendientes/TRADUCCION-IDIOMAS.md`. Trabaja en una rama nueva `traduccion/<código>` que salga de `origin/traduccion/arreglos` (o de `main` actualizada si ya está integrada). Haz el idioma <nombre> (`<código>`, `<local>`) y nada más. Sigue la plantilla: todas las claves de `en.json`, voz de empresa y voz de niños (`juego|`), bloques de unas 300 frases con un commit por bloque. Cuando pase la puerta, añade la línea en `CHANGELOG.md` y en el relevo, haz commit, sube la rama y para. No toques `main` ni `antesala`, no publiques, no cambies el diseño y no uses modelos de pago. Dime en español sencillo qué has hecho, qué pruebas has pasado, qué no has probado, los términos que no estaban en el léxico y 10 frases de ejemplo de empresa y 10 de la app del hijo.

## La campaña: qué idiomas y en qué orden

Orden: primero los de alrededor de España y Europa, después África, después el resto del mundo. Los de derecha a izquierda van al final, en una campaña aparte de diseño.

Las variantes regionales (`pt-BR`, `zh-TW`, `sr-Latn`, `es-419`…) son otro catálogo más y se hacen cuando se pidan; no se mezclan con las de la tabla.

El estado no se apunta aquí (para que no choquen las ramas): se ve en la rama `traduccion/<código>` y en la línea que cada rama añade al relevo. No cambies esta lista en la rama de un idioma.

### Europa

| # | Código | Idioma | `local` | Plurales | Notas |
|---|---|---|---|---|---|
| 1 | `fr` | Français | `fr-FR` | one, many, other | Hecho en `traduccion/frances` sobre la base anterior. Falta pasarlo a esta base y traducir `juego\|` y los textos nuevos. |
| 2 | `pt` | Português | `pt-PT` | one, many, other | |
| 3 | `it` | Italiano | `it-IT` | one, many, other | |
| 4 | `el` | Ελληνικά | `el-GR` | one, other | |
| 5 | `ca` | Català | `ca-ES` | one, many, other | Lengua de España |
| 6 | `gl` | Galego | `gl-ES` | one, other | Lengua de España |
| 7 | `eu` | Euskara | `eu-ES` | one, other | Lengua de España |
| 8 | `de` | Deutsch | `de-DE` | one, other | |
| 9 | `nl` | Nederlands | `nl-NL` | one, other | |
| 10 | `sv` | Svenska | `sv-SE` | one, other | |
| 11 | `da` | Dansk | `da-DK` | one, other | |
| 12 | `nb` | Norsk bokmål | `nb-NO` | one, other | |
| 13 | `fi` | Suomi | `fi-FI` | one, other | |
| 14 | `is` | Íslenska | `is-IS` | one, other | |
| 15 | `ga` | Gaeilge | `ga-IE` | one, two, few, many, other | |
| 16 | `cy` | Cymraeg | `cy-GB` | zero, one, two, few, many, other | |
| 17 | `pl` | Polski | `pl-PL` | one, few, many, other | |
| 18 | `cs` | Čeština | `cs-CZ` | one, few, many, other | |
| 19 | `sk` | Slovenčina | `sk-SK` | one, few, many, other | |
| 20 | `hu` | Magyar | `hu-HU` | one, other | |
| 21 | `ro` | Română | `ro-RO` | one, few, other | |
| 22 | `bg` | Български | `bg-BG` | one, other | Alfabeto cirílico |
| 23 | `hr` | Hrvatski | `hr-HR` | one, few, other | |
| 24 | `sr` | Српски | `sr-RS` | one, few, other | Cirílico; la variante latina va aparte |
| 25 | `sl` | Slovenščina | `sl-SI` | one, two, few, other | |
| 26 | `bs` | Bosanski | `bs-BA` | one, few, other | |
| 27 | `mk` | Македонски | `mk-MK` | one, other | Cirílico |
| 28 | `sq` | Shqip | `sq-AL` | one, other | |
| 29 | `uk` | Українська | `uk-UA` | one, few, many, other | Cirílico |
| 30 | `ru` | Русский | `ru-RU` | one, few, many, other | Cirílico |
| 31 | `be` | Беларуская | `be-BY` | one, few, many, other | Cirílico |
| 32 | `lt` | Lietuvių | `lt-LT` | one, few, many, other | |
| 33 | `lv` | Latviešu | `lv-LV` | zero, one, other | |
| 34 | `et` | Eesti | `et-EE` | one, other | |
| 35 | `mt` | Malti | `mt-MT` | one, two, few, many, other | |
| 36 | `lb` | Lëtzebuergesch | `lb-LU` | one, other | |
| 37 | `tr` | Türkçe | `tr-TR` | one, other | Entre Europa y Asia |

### África

El árabe marroquí (`ar`, `ar-MA`) está al final, en la campaña de derecha a izquierda.

| # | Código | Idioma | `local` | Plurales | Notas |
|---|---|---|---|---|---|
| 38 | `sw` | Kiswahili | `sw-KE` | one, other | |
| 39 | `am` | አማርኛ | `am-ET` | one, other | Alfabeto etíope |
| 40 | `ha` | Hausa | `ha-NG` | one, other | |
| 41 | `yo` | Yorùbá | `yo-NG` | other | |
| 42 | `ig` | Igbo | `ig-NG` | other | |
| 43 | `zu` | isiZulu | `zu-ZA` | one, other | |
| 44 | `xh` | isiXhosa | `xh-ZA` | one, other | |
| 45 | `af` | Afrikaans | `af-ZA` | one, other | |
| 46 | `so` | Soomaali | `so-SO` | one, other | |
| 47 | `mg` | Malagasy | `mg-MG` | one, other | |
| 48 | `wo` | Wolof | `wo-SN` | other | |

### Resto del mundo

| # | Código | Idioma | `local` | Plurales | Notas |
|---|---|---|---|---|---|
| 49 | `zh` | 中文 | `zh-CN` | other | Mandarín simplificado; el tradicional va aparte |
| 50 | `ja` | 日本語 | `ja-JP` | other | |
| 51 | `ko` | 한국어 | `ko-KR` | other | |
| 52 | `hi` | हिन्दी | `hi-IN` | one, other | |
| 53 | `bn` | বাংলা | `bn-BD` | one, other | |
| 54 | `id` | Bahasa Indonesia | `id-ID` | other | |
| 55 | `ms` | Bahasa Melayu | `ms-MY` | other | |
| 56 | `th` | ไทย | `th-TH` | other | |
| 57 | `vi` | Tiếng Việt | `vi-VN` | other | |
| 58 | `tl` | Filipino | `tl-PH` | one, other | |
| 59 | `my` | မြန်မာ | `my-MM` | other | |
| 60 | `km` | ខ្មែរ | `km-KH` | other | |
| 61 | `lo` | ລາວ | `lo-LA` | other | |
| 62 | `ne` | नेपाली | `ne-NP` | one, other | |
| 63 | `si` | සිංහල | `si-LK` | one, other | |
| 64 | `ta` | தமிழ் | `ta-IN` | one, other | |
| 65 | `te` | తెలుగు | `te-IN` | one, other | |
| 66 | `mr` | मराठी | `mr-IN` | one, other | |
| 67 | `gu` | ગુજરાતી | `gu-IN` | one, other | |
| 68 | `kn` | ಕನ್ನಡ | `kn-IN` | one, other | |
| 69 | `ml` | മലയാളം | `ml-IN` | one, other | |
| 70 | `pa` | ਪੰਜਾਬੀ | `pa-IN` | one, other | |
| 71 | `kk` | Қазақша | `kk-KZ` | one, other | Cirílico |
| 72 | `uz` | Oʻzbekcha | `uz-UZ` | one, other | |
| 73 | `az` | Azərbaycanca | `az-AZ` | one, other | |
| 74 | `ka` | ქართული | `ka-GE` | one, other | Alfabeto georgiano |
| 75 | `hy` | Հայերեն | `hy-AM` | one, other | Alfabeto armenio |
| 76 | `mn` | Монгол | `mn-MN` | one, other | Cirílico |

### Derecha a izquierda (campaña aparte)

Estos se leen al revés. Necesitan que la app ponga `dir="rtl"` y una revisión de diseño antes de traducirlos: no se hacen con esta plantilla hasta que el fundador lo pida. El primero será el árabe marroquí.

| Código | Idioma | `local` | Plurales |
|---|---|---|---|
| `ar` | العربية (árabe marroquí) | `ar-MA` | zero, one, two, few, many, other |
| `he` | עברית | `he-IL` | one, two, other |
| `fa` | فارسی | `fa-IR` | one, other |
| `ur` | اردو | `ur-PK` | one, other |
| `ps` | پښتو | `ps-AF` | one, other |
| `ckb` | کوردی | `ckb-IQ` | one, other |
