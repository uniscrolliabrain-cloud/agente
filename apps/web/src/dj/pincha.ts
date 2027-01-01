// MESA_DJ_V1 - el DJ de la casa. Mueve los mismos mandos que tú, y se ven moverse. Si tocas algo, te deja la mesa.
import { txt } from "../i18n";
import { golpeEn, iguala, segDe, type Analisis } from "../../../../packages/domain/src/dj/analiza";
import { OTRO, type Lado, type Mesa } from "./motor";

/** Una mezcla de 16 compases. `g` son los golpes desde que entra la nueva. Devuelve cómo tienen que estar los mandos. */
export function manos(g: number): { cruce: number; gravesSale: number; gravesEntra: number; filtroSale: number; acaba: boolean } {
  const r = (a: number, b: number) => Math.max(0, Math.min(1, (g - a) / (b - a)));
  // 4 compases para asomar, cambio de graves en el 8, y la vieja se va por el filtro.
  return { cruce: r(0, 16) - 1 + r(40, 60), gravesSale: -r(31, 32), gravesEntra: r(31, 32) - 1, filtroSale: r(36, 60) * 0.75, acaba: g >= 64 };
}
/** Cuando no van al mismo paso no se juntan: la vieja se va con el eco en 2 compases y la nueva entra en su sitio. */
export function relevo(g: number): { volumenSale: number; acaba: boolean } { return { volumenSale: 0.85 * (1 - Math.max(0, Math.min(1, (g + 4) / 4))), acaba: g >= 8 }; }
/** En qué golpe entra la nueva y cuánto dura la mezcla. Lo normal son 16 compases. En un tema corto, de 40 segundos, la mezcla encoge para que suene casi entero: nunca entra antes de la mitad. */
export function cuando({ g, total, final, suelto, prisa }: { g: number; total: number; /** Golpe en que empieza su parte final, si la tiene. */ final: number | null; suelto: boolean; prisa: boolean }): { en: number; largo: number } {
  const cada = (n: number, x: number) => Math.max(0, Math.ceil(x / n) * n), formas: readonly (readonly [number, number])[] = suelto ? [[16, 8], [8, 8]] : prisa ? [[16, 32], [16, 16], [8, 8]] : [[32, 64], [16, 32], [16, 16], [8, 8]], corta = total < 160;
  // Primero, lo más tarde que quepa. Solo si ya no hay sitio se entra en la frase siguiente.
  if (!prisa) for (const [n, largo] of formas) {
    const acaba = total - (corta ? largo + 2 : 68), en = cada(n, Math.max(g + 2, corta ? Math.floor(acaba / n) * n : Math.min(acaba, final ?? acaba)) - 0.05);
    if (en + largo <= total - 1 && (!corta || g > total / 2 || en >= total / 2)) return { en, largo };
  }
  for (const [n, largo] of formas) { const en = cada(n, g + 6); if (en + largo <= total - 1 && (prisa || g > total / 2)) return { en, largo }; }
  return { en: cada(4, g + 6), largo: 8 };
}
/** Dónde empieza una canción que entra a mitad: así su parte fuerte llega justo al acabar la mezcla. */
export function entradaDe(a: Analisis, largo: number): number { const p = a.partes.find((q) => q.que === "estribillo" && golpeEn(q.en, a) >= largo - 1); return p ? segDe(Math.max(0, Math.round(golpeEn(p.en, a)) - largo), a) : a.primero; }
export class Pinchadiscos {
  private hilo = 0; private fase: { entra: Lado; desde: number; largo: number; suelto: boolean } | null = null; private prisa = false; dice = ""; private pide = false; private plan: { suena: Lado; en: number; largo: number; suelto: boolean } | null = null; private ultimo: Lado | null = null;
  constructor(private readonly m: Mesa, private readonly o: { cuenta: (texto: string) => void; /** Pone en ese plato la que mejor pega. */ trae?: (l: Lado) => Promise<boolean>; fin: () => void }) {}
  get activo() { return this.hilo !== 0; }
  get mezclando() { return this.fase !== null; }
  /** Ha cambiado el momento: trae otra y entra en la próxima frase, sin esperar al final. */
  cambia(): boolean { if (!this.hilo || this.fase || this.pide || this.prisa) return false; const { a, b } = this.m.estado, suena: Lado | null = a.toca ? "a" : b.toca ? "b" : null; if (!suena || !this.o.trae) return false; this.prisa = true; this.plan = null; this.pon(OTRO[suena]); return true; }
  private get suena(): Lado | null { const { a, b } = this.m.estado; return a.toca ? "a" : b.toca ? "b" : null; }
  /** Trae otra al plato libre, sin entrar todavía. */
  recarga(): boolean { const suena = this.suena; if (!this.hilo || this.fase || this.pide || !suena || !this.o.trae) return false; this.plan = null; this.pon(OTRO[suena]); return true; }
  /** MUSICA_MOVIDA_V1 - corta a la siguiente ya, por su parte fuerte. Falso si aún no está lista. */
  salta(): boolean {
    const m = this.m, sale = this.suena; if (!this.hilo || this.fase || this.pide || !sale) return false; const entra = OTRO[sale], c = m.estado[entra].cancion, an = m.estado[sale].cancion?.analisis; if (!c || !an || m.estado[entra].cargando) return false;
    m.gira(entra, "graves", 0); m.gira(entra, "filtro", 0); m.gira(entra, "volumen", 0.85); m.play(entra, undefined, entradaDe(c.analisis, 0)); this.plan = null; this.prisa = false; this.ultimo = entra; this.cierra(entra, sale, an); return true;
  }
  empieza() { if (this.hilo) return; this.hilo = window.setInterval(() => this.m.lote(() => this.paso()), 40); }
  deja(texto = txt("Te dejo la mesa.")) { if (!this.hilo) return; window.clearInterval(this.hilo); this.hilo = 0; for (const l of ["a", "b"] as const) if (this.m.estado[l].efecto === "eco") this.m.efecto(l, null); this.fase = null; this.plan = null; this.ultimo = null; this.prisa = false; this.di(texto); this.o.fin(); }
  private di(t: string) { if (t !== this.dice) { this.dice = t; this.o.cuenta(t); } }
  private paso() {
    const m = this.m, s = m.estado; if (this.fase) { this.mezcla(this.fase); return; }
    const suena: Lado | null = s.a.toca ? "a" : s.b.toca ? "b" : null;
    if (!suena) { this.plan = null; const p: Lado = this.ultimo ? OTRO[this.ultimo] : "a", l: Lado = s[p].cancion ? p : s[OTRO[p]].cancion ? OTRO[p] : p; if (!s[l].cancion) { this.pon(l); return; } m.cruza(l === "a" ? -1 : 1); m.play(l); this.di(txt("Empiezo con esta, desde el principio.")); return; }
    this.ultimo = suena; const entra = OTRO[suena], c = s[entra].cancion; if (!c) { this.pon(entra); return; } if (s[entra].cargando || this.pide) return;
    const an = s[suena].cancion!.analisis, g = golpeEn(m.donde(suena), an), total = golpeEn(an.segundos, an), fin = an.partes.at(-1)!;
    // Entra cuando la que suena llega a su final, y siempre a principio de frase: cada 32 golpes. Una vez elegido el momento, no se mueve.
    if (!this.plan || this.plan.suena !== suena || this.plan.en < g || this.plan.en - g > total) {
      const suelto = Math.abs(iguala(m.bpm(suena), c.analisis.bpm) - 1) > 0.085, prisa = this.prisa, caben = cuando({ g, total, final: fin.que === "final" ? golpeEn(fin.en, an) : null, suelto, prisa });
      this.plan = { suena, en: caben.en, largo: caben.largo, suelto };
    }
    const entrada = this.plan.en, faltan = entrada - g;
    if (faltan > 16) { this.di(txt("Espero al final de la frase. Faltan {ceil} compases.", { ceil: Math.ceil(faltan / 4) })); return; }
    const { suelto, largo } = this.plan;
    if (suelto) {
      if (s[entra].sync) m.sync(entra); if (s[entra].pitch) m.pitch(entra, 0); m.gira(entra, "graves", 0); m.gira(entra, "volumen", 0.85); m.gira(entra, "filtro", 0); this.di(txt("Van a distinto paso: saco esta con eco y entro limpio."));
      if (faltan < 4) { m.cruza(0); m.efecto(suena, "eco"); m.gira(suena, "volumen", relevo(-faltan).volumenSale); }
    } else {
    if (!s[entra].sync) m.sync(entra); m.gira(entra, "graves", -1); m.gira(entra, "volumen", 0.85); m.gira(entra, "filtro", 0); this.di(txt("Preparo la siguiente sin graves. Entro en {ceil} golpes.", { ceil: Math.max(1, Math.ceil(faltan)) })); }
    if (faltan < 1.5) { const cuando = m.ctx.currentTime + faltan * 60 / m.bpm(suena); m.play(entra, cuando, this.prisa ? entradaDe(c.analisis, largo) : c.analisis.primero); this.fase = { entra, desde: entrada, largo, suelto }; this.plan = null; this.prisa = false; }
  }
  private pon(l: Lado) { if (this.pide) return; if (!this.o.trae) { this.deja(txt("Sube otra canción y sigo.")); return; } this.pide = true; this.di(txt("Busco una que pegue.")); void this.o.trae(l).then((ok) => { this.pide = false; if (!ok) this.deja(txt("No tengo otra canción que poner.")); }); }
  private mezcla({ entra, desde, largo, suelto }: { entra: Lado; desde: number; largo: number; suelto: boolean }) {
    const m = this.m, sale = OTRO[entra], an = m.estado[sale].cancion?.analisis; if (!an) { this.fase = null; return; }
    if (suelto) { const y = relevo(m.estado[sale].toca ? golpeEn(m.donde(sale), an) - desde : 8); m.gira(sale, "volumen", y.volumenSale); this.di(txt("Dentro la nueva.")); if (y.acaba) { m.efecto(sale, null); this.cierra(entra, sale, an); } return; }
    const g = m.estado[sale].toca ? (golpeEn(m.donde(sale), an) - desde) * 64 / largo : 64, x = manos(g), signo = entra === "b" ? 1 : -1;
    m.cruza(x.cruce * signo); m.gira(sale, "graves", x.gravesSale); m.gira(entra, "graves", x.gravesEntra); m.gira(sale, "filtro", x.filtroSale);
    this.di(g < 16 ? txt("Asomo la nueva, todavía sin graves.") : g < 31 ? txt("Suenan las dos. Ahora escucha los graves…") : g < 36 ? txt("¡Cambio de graves! Quito los de una y pongo los de la otra.") : g < 60 ? txt("Saco la vieja con el filtro.") : txt("Hecho. Queda la nueva."));
    if (x.acaba) this.cierra(entra, sale, an);
  }
  private cierra(entra: Lado, sale: Lado, an: Analisis) {
    const m = this.m; this.fase = null; m.para(sale); m.cruza(entra === "b" ? 1 : -1); m.gira(sale, "graves", 0); m.gira(sale, "filtro", 0); m.gira(sale, "volumen", 0.85); m.salta(sale, segDe(0, an)); if (m.estado[entra].sync) m.sync(entra); if (this.o.trae) this.pon(sale); else this.deja(txt("Hecho. Ahora prueba tú."));
  }
}
