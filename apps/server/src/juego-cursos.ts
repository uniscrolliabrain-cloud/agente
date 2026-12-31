// Los cursos juego de Gonzo: qué hay, por qué pasito va cada persona y lo que Gonzo recibe para darle el curso.
//
// CURSOS_JUEGO_V1 - el orden lo lleva el servidor, no el modelo: Gonzo solo recibe el pasito en el que está quien le
// habla, y el siguiente se abre cuando esa persona lo da por logrado. Cada cual tiene su camino, sin tocar el de otro.
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { CURSOS, type CursoJuego } from "./juego-cursos-datos.ts";
import { cierraAcademia } from "./juego-academia.ts";

const CASA = "juego-casa", CAMINOS = "cursos";
type Db = Pick<TenantScopedStore, "get" | "put">;
/** `hechos`: cuántos pasitos lleva logrados de cada curso. */
interface Camino { id: string; activo: number | null; hechos: Record<string, number> }

const pasosDe = (c: CursoJuego) => c.modulos.flatMap((m, i) => m.pasos.map((p, j) => ({ ...p, modulo: i, paso: j })));
const frase = (s: string) => /[.?!»]$/.test(s) ? s : `${s}.`;
const conNombre = <T>(valor: T, quien: string): T => JSON.parse(JSON.stringify(valor).replaceAll("{quien}", JSON.stringify(quien).slice(1, -1))) as T;
async function camino(db: Db, yo: string): Promise<Camino> { return await db.get<Camino>(CASA, CAMINOS, yo) ?? { id: yo, activo: null, hechos: {} }; }
const llevo = (c: CursoJuego, v: Camino) => Math.min(v.hechos[c.n] ?? 0, pasosDe(c).length);

const GUIA = `ESTÁS DANDO UN CURSO
- Tú ya sabes hacer este juego. Quien aprende y lo construye es quien te habla, sea quien sea de la familia. Tú propones, preguntas, mejoras y avisas; el nombre, las reglas, los números y la prompt los decide esa persona. Nunca entregues el juego entero.
- Trátale como a un adolescente o a un adulto que sabe jugar: humor y pique, sí; hablarle como a un niño pequeño, no.
- Tres frases como mucho y una sola pregunta al final. Primero que lo toque y lo note; el nombre técnico, después y en una frase.
- Un pasito cada vez, el que pone abajo. Lo enganchas con una frase, elige, mejoráis su prompt, lo prueba y lo cerráis. Los demás no se abren todavía.
- Cuando te cuente que lo ha logrado, celébralo con el detalle concreto y dile que toque «Logrado», encima del chat: así se abre el siguiente. Tú no puedes marcarlo, ni ver ni probar su juego.
- Si no sale, el mismo pasito más pequeño o de otra manera. Ayuda lo justo: una pregunta, luego una pista, luego dos opciones y solo al final un trozo juntos.
- Cuando diga una prompt, repítela tal cual, pregunta lo que falta, di tu versión y qué has añadido, y que elija la suya, la tuya o una mezcla. Una sola mecánica por prompt.
- Si se va por las ramas, ríete con la idea, guárdala en una frase para luego y vuelve al pasito.
- Si algo falla, que diga antes su sospecha. Cambiad una sola cosa y volved a probar.
- El juego se construye con prompts en Agntia Code. Escribe tú la prompt final, corta, para pegarla allí. Solo das código si lo trae la tarjeta o si te lo pide, una línea o un trozo pequeño y explicado.
- Si dicen que Agntia Code no está conectado, no os paréis: con un ordenador y Roblox Studio, dale tú el script del pasito, corto, con --!strict, dónde se pega y qué hace cada parte. Sin ordenador, dejad decidido el pasito y escrita su prompt.
- No digas que algo está hecho, guardado, probado o publicado: tú no puedes verlo.
- Además del curso, cada cual inventa su propio juego grande, que dura semanas. De ese solo preguntas: no propongas respuestas, nombres ni ideas, porque se lo destripas.`;

/** La tarjeta del curso con el pasito de ahora. Lo que viene después se nombra, pero no se cuenta. */
export function tarjeta(curso: CursoJuego, hechos: number, quien = "quien aprende"): string {
  const c = conNombre(curso, quien), pasos = pasosDe(c), ahora = pasos[hechos], m = ahora ? c.modulos[ahora.modulo]! : null;
  const donde = ahora && m ? [
    `AHORA: módulo ${ahora.modulo + 1} de ${c.modulos.length}, «${m.titulo}», pasito ${ahora.paso + 1} de ${m.pasos.length}, «${ahora.titulo}».`,
    `Qué hay que hacer: ${frase(ahora.hace)} Logrado cuando ${frase(ahora.logrado)}`,
    `Gancho del módulo: «${m.gancho}» Decide ${frase(m.decide)}`,
    `Prompt de muestra. Si dice «${m.dice}», tú: «${m.mejora}»`,
    `El módulo está hecho cuando ${frase(m.hecho)} Puede fallar: ${frase(m.falla)}`,
    `Si se va por las ramas: ${frase(m.ramas)}`,
  ] : ["AHORA: el curso está acabado. Celebra lo que ha hecho, pregunta qué se lleva para su juego grande y que elija el curso siguiente en «Cursos»."];
  return [GUIA, [`TARJETA DEL CURSO ${c.n}, «${c.titulo}» (el nombre es provisional: se puede cambiar). ${c.lema}`,
    ...donde,
    pasos.slice(0, hechos).length ? `Ya logrado: ${pasos.slice(0, hechos).map((p) => p.titulo).join("; ")}.` : "Es el principio: aún no hay nada hecho.",
    `Módulos: ${c.modulos.map((x, i) => `${i + 1}, ${x.titulo}`).join("; ")}.`,
    `Reglas de partida, que se pueden cambiar diciendo qué pasa entonces:\n${c.reglas.map((r) => `- ${r}`).join("\n")}`,
    `Rack, lo que se puede subir y bajar:\n${c.rack.map(([sub, ...x]) => `- ${sub}: ${x.slice(0, 3).join(" / ")}. Se nota: ${x[3]}`).join("\n")}`,
    `Al acabar sabrá ${frase(c.aprende)} No se lo anuncies.`, `Código, GitHub y Roblox en este curso: ${c.codigo}`,
    c.chispas.length ? `Chispas de código, una por sesión como mucho y que la adivine:\n${c.chispas.map(([l, p]) => `- \`${l}\` ${p}`).join("\n")}` : "",
    c.leer ? `Código de muestra, para leerlo en trozos cuando toque:\n\`\`\`lua\n${c.leer.luau}\n\`\`\`\n${c.leer.nota}` : "",
    c.grande ? `Pregunta para su juego grande, una vez en el curso: «${c.grande}»` : "",
    `Trampas típicas:\n${c.trampas.map((x) => `- ${x}`).join("\n")}`, `Preguntas buenas: ${c.preguntas.join(" ")}`].filter(Boolean).join("\n")].join("\n\n");
}
/** El curso que tiene abierto esa persona, si tiene alguno. */
export async function cursoAbierto(db: Db, yo: string, quien?: string): Promise<string | undefined> {
  const v = await camino(db, yo), c = CURSOS.find((x) => x.n === v.activo);
  return c && tarjeta(c, llevo(c, v), quien);
}

const cambio = z.strictObject({ activo: z.number().int().nullable(), hechos: z.number().int().min(0).optional() });
type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string } } } };
/** Va montada dentro de la casa, que ya comprueba que quien entra es de este espacio. */
export function cursosRoutes(db: Db, persona: (yo: string) => Promise<{ nombre: string; dirige: boolean } | undefined>) {
  const app = new Hono<Env>();
  const vista = async (v: Camino) => {
    const nombre = (await persona(v.id))?.nombre.split(" ")[0] ?? "quien aprende";
    const c = CURSOS.find((x) => x.n === v.activo), hechos = c ? llevo(c, v) : 0, p = c && pasosDe(c)[hechos];
    return { activo: c ? { n: c.n, titulo: c.titulo, hechos, total: pasosDe(c).length, ...(p ? { modulo: p.modulo + 1, paso: p.paso + 1, pasito: p.titulo } : {}) } : null,
      cursos: CURSOS.map((x) => ({ n: x.n, slug: x.slug, titulo: x.titulo, lema: conNombre(x.lema, nombre), total: pasosDe(x).length, hechos: llevo(x, v) })) };
  };
  app.get("/cursos", async (c) => c.json(await vista(await camino(db, c.get("owner")))));
  app.get("/cursos/:n", async (c) => {
    const yo = c.get("owner"), curso = CURSOS.find((x) => String(x.n) === c.req.param("n"));
    if (!curso) throw new AppError("Ese curso no existe", 404);
    const [v, soy] = await Promise.all([camino(db, yo), persona(yo)]), { n, slug, titulo, lema, reglas, rack, modulos, aprende } = conNombre(curso, soy?.nombre.split(" ")[0] ?? "quien aprende");
    return c.json({ n, slug, titulo, lema, reglas, rack, modulos: modulos.map((m) => ({ titulo: m.titulo, pasos: m.pasos })), hechos: llevo(curso, v), total: pasosDe(curso).length, ...(soy?.dirige ? { aprende } : {}) });
  });
  /** Abrir un curso, cerrarlo (`null`) o mover un pasito. De uno en uno: así nadie se salta el camino sin querer. */
  app.put("/cursos", async (c) => {
    const yo = c.get("owner"), leido = cambio.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError("Datos no válidos", 422);
    const { activo, hechos } = leido.data, v = await camino(db, yo), curso = CURSOS.find((x) => x.n === activo);
    if (activo !== null && !curso) throw new AppError("Ese curso no existe", 404);
    if (curso && hechos !== undefined) {
      if (hechos > pasosDe(curso).length || Math.abs(hechos - llevo(curso, v)) > 1) throw new AppError("Ese pasito ya ha cambiado. Vuelve a abrir el curso.", 409);
      v.hechos = { ...v.hechos, [curso.n]: hechos };
    }
    const nuevo = { ...v, id: yo, activo };
    await db.put(CASA, CAMINOS, nuevo);
    if (activo !== null) await cierraAcademia(db, yo);
    return c.json(await vista(nuevo));
  });
  return app;
}
