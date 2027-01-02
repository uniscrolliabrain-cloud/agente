// NEO4J_V1 - copia del grafo del patrimonio en un Neo4j propio, para buscar caminos largos. PostgreSQL manda: esta copia se puede borrar y rehacer cuando se quiera.
//
// Sin configurar no hace nada y todo sigue funcionando. Nunca decide permisos: quien pregunta comprueba después cada nudo.
import type { Relacion } from "../../../../packages/domain/src/patrimonio/relaciones.ts";

export interface Neo4jConfig { url: string; user: string; password: string; database: string }
/** Las cuatro variables o ninguna. Sin cifrar, solo dentro de la máquina o de su red privada. */
export function neo4jDelEntorno(env: NodeJS.ProcessEnv, privada: (host: string) => boolean): Neo4jConfig | undefined {
  const url = env.NEO4J_URL?.trim(), user = env.NEO4J_USER?.trim(), password = env.NEO4J_PASSWORD?.trim(), database = env.NEO4J_DATABASE?.trim() || "neo4j"; if (!url && !password) return undefined;
  try { const u = new URL(url ?? ""), dentro = ["localhost", "127.0.0.1"].includes(u.hostname) || privada(u.hostname); if (!user || !password || u.username || u.password || u.pathname !== "/" || !(u.protocol === "https:" || (u.protocol === "http:" && dentro)) || !/^[a-z][a-z0-9.-]{0,62}$/i.test(database)) throw Error(); return { url: u.origin, user, password, database }; }
  catch { console.warn("[patrimonio] NEO4J_* está mal puesto: se sigue solo con PostgreSQL."); return undefined; }
}
export interface NudoNeo4j { nudo: string; clase: string; nombre: string }
export class Neo4j {
  constructor(private readonly config: Neo4jConfig, private readonly transport: typeof fetch = fetch) {}
  /** La API contesta 202 cuando la consulta se ha hecho, y los fallos de la consulta vienen dentro. */
  async corre(statement: string, parameters: Record<string, unknown> = {}): Promise<unknown[][]> {
    const r = await this.transport(`${this.config.url}/db/${this.config.database}/query/v2`, { method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000), headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Basic ${Buffer.from(`${this.config.user}:${this.config.password}`).toString("base64")}` }, body: JSON.stringify({ statement, parameters }) });
    const body = await r.json().catch(() => null) as { data?: { values?: unknown[][] }; errors?: { code?: string }[] } | null;
    if (!r.ok || !body || body.errors?.length) throw Error(`NEO4J_${body?.errors?.[0]?.code ?? r.status}`); return body.data?.values ?? [];
  }
  async vive(): Promise<boolean> { try { return (await this.corre("RETURN 1"))[0]?.[0] === 1; } catch { return false; } }
  private lista = false;
  private async prepara() { if (this.lista) return; await this.corre("CREATE CONSTRAINT patrimonio_nudo IF NOT EXISTS FOR (n:Nudo) REQUIRE (n.empresa, n.nudo) IS UNIQUE"); this.lista = true; }
  /** Pone o actualiza. Repetirlo no duplica. */
  async pon(empresa: string, nudos: NudoNeo4j[], uniones: Pick<Relacion, "de" | "clase" | "a" | "estado" | "confianza">[]) {
    await this.prepara(); for (let i = 0; i < nudos.length; i += 500) await this.corre("UNWIND $xs AS x MERGE (n:Nudo {empresa:$empresa, nudo:x.nudo}) SET n.clase=x.clase, n.nombre=x.nombre", { empresa, xs: nudos.slice(i, i + 500) });
    for (let i = 0; i < uniones.length; i += 500) await this.corre("UNWIND $xs AS x MERGE (a:Nudo {empresa:$empresa, nudo:x.de}) MERGE (b:Nudo {empresa:$empresa, nudo:x.a}) MERGE (a)-[r:UNE {clase:x.clase}]->(b) SET r.estado=x.estado, r.confianza=x.confianza", { empresa, xs: uniones.slice(i, i + 500).map(({ de, clase, a, estado, confianza }) => ({ de, clase, a, estado, confianza })) });
  }
  async quita(empresa: string, nudo: string) { await this.corre("MATCH (n:Nudo {empresa:$empresa, nudo:$nudo}) DETACH DELETE n", { empresa, nudo }); }
  /** Pone todo lo que esa persona ve y quita de la copia lo que ya no está en esa vista. `conserva` son los nudos de otros que esa vista no alcanza y no se borran. */
  async rehace(empresa: string, nudos: NudoNeo4j[], uniones: Relacion[], conserva: string[] = []) {
    await this.pon(empresa, nudos, uniones);
    const vivos = nudos.map((n) => n.nudo), vivas = [...new Set(uniones.map((r) => `${r.de}|${r.clase}|${r.a}`))];
    await this.corre("MATCH (a:Nudo {empresa:$empresa})-[r:UNE]->(b:Nudo {empresa:$empresa}) WHERE NOT (a.nudo + '|' + r.clase + '|' + b.nudo) IN $vivas AND NOT a.nudo IN $conserva AND NOT b.nudo IN $conserva DELETE r", { empresa, vivas, conserva });
    await this.corre("MATCH (n:Nudo {empresa:$empresa}) WHERE NOT n.nudo IN $vivos AND NOT n.nudo IN $conserva DETACH DELETE n", { empresa, vivos, conserva });
    return { nudos: nudos.length, uniones: uniones.length };
  }
  /** Los nudos que el grafo une con estos, a uno o dos saltos, sin salir de lo que esa persona ve. */
  async vecinos(empresa: string, nudos: readonly string[], visibles: readonly string[], saltos = 2): Promise<string[]> {
    if (!nudos.length) return [];
    const n = Math.min(3, Math.max(1, Math.trunc(saltos)));
    const filas = await this.corre(`MATCH (a:Nudo {empresa:$empresa}) WHERE a.nudo IN $nudos MATCH p = (a)-[:UNE*1..${n}]-(b:Nudo {empresa:$empresa}) WHERE all(x IN nodes(p) WHERE x.nudo IN $visibles) AND all(r IN relationships(p) WHERE NOT r.estado IN ['rechazada','obsoleta']) RETURN DISTINCT b.nudo`, { empresa, nudos: [...nudos], visibles: [...visibles] });
    const dentro = new Set(visibles);
    return [...new Set(filas.map((f) => f[0]).filter((x): x is string => typeof x === "string" && dentro.has(x)))];
  }
  /** El camino más corto que pasa solo por lo que esa persona ve. Devuelve `de|clase|a` de cada paso. */
  async camino(empresa: string, de: string, a: string, visibles: string[]): Promise<string[] | null> {
    const filas = await this.corre("MATCH (a:Nudo {empresa:$empresa, nudo:$de}), (b:Nudo {empresa:$empresa, nudo:$a}) MATCH p = shortestPath((a)-[:UNE*..15]-(b)) WHERE all(n IN nodes(p) WHERE n.nudo IN $visibles) AND all(r IN relationships(p) WHERE NOT r.estado IN ['rechazada','obsoleta']) RETURN [r IN relationships(p) | startNode(r).nudo + '|' + r.clase + '|' + endNode(r).nudo]", { empresa, de, a, visibles }), x = filas[0]?.[0];
    return Array.isArray(x) && x.every((y) => typeof y === "string") ? x : null;
  }
}
