// MESA_DJ_V1 - el DJ de la casa. Mueve los mismos mandos que tú, y se ven moverse. Si tocas algo, te deja la mesa.
import { golpeEn, segDe } from "../../../../packages/domain/src/dj/analiza";
import { OTRO, type Lado, type Mesa } from "./motor";

/** Una mezcla de 16 compases. `g` son los golpes desde que entra la nueva. Devuelve cómo tienen que estar los mandos. */
export function manos(g: number): { cruce: number; gravesSale: number; gravesEntra: number; filtroSale: number; acaba: boolean } {
  const r = (a: number, b: number) => Math.max(0, Math.min(1, (g - a) / (b - a)));
  // 4 compases para asomar, cambio de graves en el 8, y la vieja se va por el filtro.
  return { cruce: r(0, 16) - 1 + r(40, 60), gravesSale: -r(31, 32), gravesEntra: r(31, 32) - 1, filtroSale: r(36, 60) * 0.75, acaba: g >= 64 };
}
export class Pinchadiscos {
  private hilo = 0; private fase: { entra: Lado; desde: number; largo: number } | null = null; dice = ""; private pide = false; private plan: { suena: Lado; en: number; largo: number } | null = null; private ultimo: Lado | null = null;
  constructor(private readonly m: Mesa, private readonly o: { cuenta: (texto: string) => void; /** Pone en ese plato la que mejor pega. */ trae?: (l: Lado) => Promise<boolean>; fin: () => void }) {}
  get activo() { return this.hilo !== 0; }
  empieza() { if (this.hilo) return; this.hilo = window.setInterval(() => this.m.lote(() => this.paso()), 40); }
  deja(texto = "Te dejo la mesa.") { if (!this.hilo) return; window.clearInterval(this.hilo); this.hilo = 0; this.fase = null; this.plan = null; this.ultimo = null; this.di(texto); this.o.fin(); }
  private di(t: string) { if (t !== this.dice) { this.dice = t; this.o.cuenta(t); } }
  private paso() {
    const m = this.m, s = m.estado; if (this.fase) { this.mezcla(this.fase); return; }
    const suena: Lado | null = s.a.toca ? "a" : s.b.toca ? "b" : null;
    if (!suena) { this.plan = null; const p: Lado = this.ultimo ? OTRO[this.ultimo] : "a", l: Lado = s[p].cancion ? p : s[OTRO[p]].cancion ? OTRO[p] : p; if (!s[l].cancion) { this.pon(l); return; } m.cruza(l === "a" ? -1 : 1); m.play(l); this.di("Empiezo con esta, desde el principio."); return; }
    this.ultimo = suena; const entra = OTRO[suena], c = s[entra].cancion; if (!c) { this.pon(entra); return; } if (s[entra].cargando) return;
    const an = s[suena].cancion!.analisis, g = golpeEn(m.donde(suena), an), total = golpeEn(an.segundos, an), fin = an.partes.at(-1)!;
    // Entra cuando la que suena llega a su final, y siempre a principio de frase: cada 32 golpes. Una vez elegido el momento, no se mueve.
    if (!this.plan || this.plan.suena !== suena || this.plan.en < g || this.plan.en - g > total) {
      const quiere = Math.max(g + 2, Math.min(total - 68, fin.que === "final" ? golpeEn(fin.en, an) : total - 68)) - 0.05, cada = (n: number, x: number) => Math.max(0, Math.ceil(x / n) * n);
      // Lo normal son 16 compases. Si queda poca canción, la misma mezcla en menos: 8, 4 o 2.
      const caben = [[32, 64], [16, 32], [16, 16], [8, 8]].map(([n, largo]) => ({ largo: largo!, en: [cada(n!, quiere), cada(n!, g + 2)].find((en) => en + largo! <= total - 1) })).find((x) => x.en !== undefined);
      this.plan = { suena, en: caben?.en ?? cada(4, g + 2), largo: caben?.largo ?? 8 };
    }
    const entrada = this.plan.en, faltan = entrada - g;
    if (faltan > 16) { this.di(`Espero al final de la frase. Faltan ${Math.ceil(faltan / 4)} compases.`); return; }
    if (!s[entra].sync) m.sync(entra); m.gira(entra, "graves", -1); m.gira(entra, "volumen", 0.85); m.gira(entra, "filtro", 0); this.di(`Preparo la siguiente sin graves. Entro en ${Math.max(1, Math.ceil(faltan))} golpes.`);
    if (faltan < 1.5) { const cuando = m.ctx.currentTime + faltan * 60 / m.bpm(suena); m.play(entra, cuando, c.analisis.primero); this.fase = { entra, desde: entrada, largo: this.plan.largo }; this.plan = null; }
  }
  private pon(l: Lado) { if (this.pide) return; if (!this.o.trae) { this.deja("Sube otra canción y sigo."); return; } this.pide = true; this.di("Busco una que pegue."); void this.o.trae(l).then((ok) => { this.pide = false; if (!ok) this.deja("No tengo otra canción que poner."); }); }
  private mezcla({ entra, desde, largo }: { entra: Lado; desde: number; largo: number }) {
    const m = this.m, sale = OTRO[entra], an = m.estado[sale].cancion?.analisis; if (!an) { this.fase = null; return; } const g = m.estado[sale].toca ? (golpeEn(m.donde(sale), an) - desde) * 64 / largo : 64, x = manos(g), signo = entra === "b" ? 1 : -1;
    m.cruza(x.cruce * signo); m.gira(sale, "graves", x.gravesSale); m.gira(entra, "graves", x.gravesEntra); m.gira(sale, "filtro", x.filtroSale);
    this.di(g < 16 ? "Asomo la nueva, todavía sin graves." : g < 31 ? "Suenan las dos. Ahora escucha los graves…" : g < 36 ? "¡Cambio de graves! Quito los de una y pongo los de la otra." : g < 60 ? "Saco la vieja con el filtro." : "Hecho. Queda la nueva.");
    if (x.acaba) { this.fase = null; m.para(sale); m.gira(sale, "graves", 0); m.gira(sale, "filtro", 0); m.salta(sale, segDe(0, an)); if (m.estado[entra].sync) m.sync(entra); if (this.o.trae) this.pon(sale); else this.deja("Hecho. Ahora prueba tú."); }
  }
}
