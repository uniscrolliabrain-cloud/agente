// EL_LIBRO_V1 - el libro del espacio de ejemplo: solo lo escrito a mano y las fichas, sin servidor.
import { MODULOS } from "@agente/domain/fichas";
import { Buscador, deParte, entrada, indice, lee, type Libro, type PaginaLibro, type ParteId } from "@agente/domain/libro";
import { DE_AGENTES, DE_APPS, explica, PRIMEROS } from "@agente/domain/libro-textos";
import { ApiError } from "../api/client";
import { PEOPLE } from "../workspaces/agenda-v1/model";
import { APPS } from "../workspaces/escritorio-v1/catalogo";

let hecho: { libro: Libro; buscador: Buscador } | null = null;
function libro() {
  if (hecho) return hecho;
  const paginas: PaginaLibro[] = [
    ...PRIMEROS.map((c): PaginaLibro => ({ ...c, id: `empieza/${c.id}`, parte: "empieza", grupo: "Primeros pasos", mira: [...c.mira] })),
    ...APPS.flatMap((a): PaginaLibro[] => { const m = Object.values(MODULOS).find((x) => x.id === a.id), t = DE_APPS[a.id], base = { id: `app/${a.id}`, parte: "apps" as const, titulo: a.nombre, app: a.id, palabras: a.busca ?? "", mira: ["empieza/diez-minutos"] };
      return m ? [{ ...base, grupo: "Fichas de la empresa", resumen: m.vacio, cuerpo: [m.vacio, `## Qué se guarda\n\n${[m.titulo, ...m.campos.map((c) => c.nombre)].map((x) => `- ${x}`).join("\n")}`, m.ojo && `> ${m.ojo}`].filter(Boolean).join("\n\n") }] : t ? [{ ...base, grupo: "Aplicaciones", resumen: t.que, cuerpo: explica(t) }] : []; }),
    ...Object.entries(DE_AGENTES).map(([id, t]): PaginaLibro => ({ id: `agente/${id}`, parte: "agentes", grupo: "Quién es quién", titulo: PEOPLE.find((p) => p.id === id)?.name ?? id, resumen: t.que, cuerpo: explica(t), mira: ["empieza/hablar"] })),
  ];
  return hecho = { libro: { version: "", hecho: new Date().toISOString(), archivos: [], paginas }, buscador: new Buscador(paginas) };
}
export async function demoLibro(url: URL): Promise<unknown> {
  const { libro: l, buscador } = libro(), q = (k: string) => url.searchParams.get(k) ?? "", ve = () => true;
  switch (url.pathname) {
    case "/api/libro": return indice(l, ve, false);
    case "/api/libro/parte": return deParte(l, ve, q("id") as ParteId, q("grupo") || undefined);
    case "/api/libro/buscar": return { paginas: buscador.busca(q("q"), ve, 30).map(entrada) };
    case "/api/libro/pagina": { const p = lee(l, ve, false, q("id")); if (p) return p; }
  }
  throw new ApiError(404, "Esa página no está");
}
