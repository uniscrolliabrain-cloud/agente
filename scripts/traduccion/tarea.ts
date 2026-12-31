// Prepara la tarea diaria de traducción: mira el código de la web y escribe en español qué frases y datos faltan por traducir en cada idioma.
// Uso: pnpm exec tsx scripts/traduccion/tarea.ts [--salida archivo.md]. Si existe GITHUB_OUTPUT, deja hay=true|false y total=N.
import { appendFileSync, writeFileSync } from "node:fs";
import { catalogo, catalogos, compara, datosQueFaltan, pedidosDeLaWeb } from "./comprueba.ts";

const MAX_FRASES = 12, MAX_DATOS = 8, MAX_PROBLEMAS = 8, LIMITE = 45000;
interface Fila { codigo: string; frases: string[]; datos: string[]; problemas: string[] }
const cuenta = (f: Fila) => f.frases.length + f.datos.length + f.problemas.length;
const cosa = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const lista = (titulo: string, claves: string[], max: number): string[] => {
  const lineas = claves.slice(0, max).map((k) => `- ${titulo} \`${k}\``);
  if (claves.length > max) lineas.push(`- … y ${claves.length - max} más`);
  return lineas;
};

const args = process.argv.slice(2), pos = args.indexOf("--salida"), salida = pos >= 0 ? args[pos + 1] : undefined;
const { pedidos, mal: malCodigo } = pedidosDeLaWeb(), idiomas = catalogos();
const todos = Object.fromEntries(idiomas.map((c) => [c, catalogo(c)])), datos = datosQueFaltan(todos);
const filas: Fila[] = idiomas.map((c) => {
  const r = compara(c, pedidos, catalogo(c));
  // compara.apunta «falta «…»» por cada frase ausente; esas ya van en la lista de frases.
  return { codigo: c, frases: Object.keys(r.faltan), datos: datos.faltan[c] ?? [], problemas: r.mal.filter((x) => !x.includes(": falta «")) };
});
const frases = filas.reduce((s, f) => s + f.frases.length, 0), datosSueltos = filas.reduce((s, f) => s + f.datos.length, 0);
const problemas = filas.reduce((s, f) => s + f.problemas.length, 0) + malCodigo.length, total = frases + datosSueltos + problemas, hay = total > 0;
const fecha = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" }).format(new Date());
const sha = process.env.GITHUB_SHA?.slice(0, 10), ref = sha ? ` (commit \`${sha}\`)` : "";

const partes: string[] = [
  "<!-- traduccion-diaria: lo reescribe cada día .github/workflows/traduccion-diaria.yml -->",
  "## Traducción al día",
  "",
  hay ? `Revisado el código de la web el ${fecha}${ref}: **${frases + datosSueltos === 1 ? "falta" : "faltan"} ${cosa(frases, "frase", "frases")}${datosSueltos ? ` y ${cosa(datosSueltos, "dato guardado", "datos guardados")}` : ""} por traducir**${problemas ? `, y hay ${cosa(problemas, "problema", "problemas")} que arreglar` : ""}.`
    : `Revisado el código de la web el ${fecha}${ref}: **no falta ninguna traducción**.`,
  "",
  "Este issue lo crea o lo actualiza cada día la acción [Traducción al día](.github/workflows/traduccion-diaria.yml). Cuando ya no falta nada, se cierra solo y se vuelve a abrir si el código pide frases nuevas.",
  "Solo mira los idiomas que ya tienen catálogo en `apps/web/src/i18n/catalogos/`. Para empezar uno nuevo, sigue la lista de [TRADUCCION-IDIOMAS.md](docs/pendientes/TRADUCCION-IDIOMAS.md).",
  "",
  "### Cómo hacerla",
  "",
  "1. Coge un idioma y trabaja en una rama nueva `traduccion/<código>` que salga de `main` actualizada.",
  "2. Saca lo que falta, listo para rellenar: `corepack pnpm exec tsx scripts/traduccion/comprueba.ts <código> --faltan`.",
  "3. Añade solo esas claves a `apps/web/src/i18n/catalogos/<código>.json`. No cambies las claves en español ni las variables.",
  "4. Pasa la puerta: `comprueba.ts <código>`, `(cd apps/web && npx tsc --noEmit)`, `corepack pnpm test:web` y `corepack pnpm test:arquitectura`.",
  "5. Haz commit, sube la rama y para. No toques `main` ni `antesala`.",
  "",
  "### Por idioma",
  "",
  "| Idioma | Frases | Datos guardados | Problemas | Estado |",
  "|---|---|---|---|---|",
  ...filas.map((f) => `| \`${f.codigo}\` | ${f.frases.length} | ${f.datos.length} | ${f.problemas.length} | ${cuenta(f) ? "Falta traducir" : "Al día"} |`),
  ...(malCodigo.length ? [`| código | — | — | ${malCodigo.length} | Revisar |`] : []),
  "",
];

let largo = partes.join("\n").length;
const detalle = (f: Fila): string => {
  const lineas = [`### \`${f.codigo}\``, "", `Pendiente: ${cosa(f.frases.length, "frase", "frases")}; ${cosa(f.datos.length, "dato guardado", "datos guardados")}; ${cosa(f.problemas.length, "problema", "problemas")}.`, ""];
  lineas.push(...lista("Falta la frase:", f.frases, MAX_FRASES), ...lista("Falta el dato:", f.datos, MAX_DATOS), ...f.problemas.slice(0, MAX_PROBLEMAS).map((x) => `- Problema: ${x}`));
  if (f.problemas.length > MAX_PROBLEMAS) lineas.push(`- … y ${f.problemas.length - MAX_PROBLEMAS} problemas más`);
  lineas.push("", `Sácalo listo para rellenar con \`corepack pnpm exec tsx scripts/traduccion/comprueba.ts ${f.codigo} --faltan\`.`, "");
  return lineas.join("\n");
};
for (const f of filas) {
  if (!cuenta(f)) continue;
  const bloque = detalle(f);
  if (largo + bloque.length <= LIMITE) { partes.push(bloque); largo += bloque.length + 1; }
  else { const corto = `- \`${f.codigo}\`: ${f.frases.length} frases y ${f.datos.length} datos (detalle no incluido por tamaño; sácalo con \`comprueba.ts ${f.codigo} --faltan\`).`; partes.push(corto); largo += corto.length + 1; }
}
if (malCodigo.length) {
  const lineas = ["### Frases que el código no puede leer", "", ...malCodigo.slice(0, MAX_PROBLEMAS).map((x) => `- ${x}`)];
  if (malCodigo.length > MAX_PROBLEMAS) lineas.push(`- … y ${malCodigo.length - MAX_PROBLEMAS} más`);
  lineas.push("", "Arréglalas en el código: `txt` y `txtN` necesitan la frase escrita ahí mismo; para un dato guardado usa `txtDato`.", "");
  partes.push(lineas.join("\n"));
}
const texto = `${partes.join("\n").trimEnd()}\n`;
if (salida) writeFileSync(salida, texto); else process.stdout.write(texto);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `hay=${hay}\ntotal=${total}\n`);
