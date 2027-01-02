// Los cuerpos de Nácar y Aérea: los mismos que en El Mundo. Quien juega lleva su propio personaje; cada habitante, el suyo.
import * as pc from 'playcanvas';
import { Pintor } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/campus/pintor.ts';
import { haceFigura, trazaDe, type Traza } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/campus/figura.ts';
import { haceFiguraHecha } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/figura-hecha.ts';
import { DAD, person, SON } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/doc.ts';
import type { CharacterDraft } from '../../../../../apps/web/src/workspaces/world-studio-v1/contracts.ts';
import { mezcla } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/campus/taller.ts';
import type { Perfil } from './habitantes/perfiles.ts';

export { Pintor };
export interface Cuerpo { root: pc.Entity; pose(t: number, andar: number, gesto: string, aire?: boolean): void; destroy(): void }

const PIELES = ['#f3c6a0', '#e3a37c', '#c98a62', '#9a6545', '#6f4630'];
const PELOS = ['#2b2027', '#54301f', '#8a4a26', '#c98d3f', '#4b3a7a', '#1f5f74'];
const SUELTOS: Traza['peinado'][] = ['revuelto', 'rizado-corto', 'media-melena', 'peinado-atras', 'dos-tonos'];
const GORRO: Record<Perfil['gorro'], Traza['peinado'] | null> = { ninguno: null, gorro: 'gorra', casco: 'casquete', lazo: 'recogido-rizado', cuernos: 'plumas', aureola: 'ondas' };
const ROPA: Record<Perfil['equipo'], Traza['ropa']> = { mochila: 'sudadera', delantal: 'camisa', chaleco: 'chaleco', capa: 'abrigo', herramientas: 'chaqueta' };

/** De la ficha de un habitante a su cuerpo: su ropa, su color y su talla de siempre, con cara y proporciones de persona. */
export function trazaHabitante(p: Perfil): Traza {
  let n = 0;
  for (const c of p.id) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  const [, ropa, acento] = p.colores;
  return {
    piel: PIELES[n % PIELES.length]!, pelo: PELOS[(n >>> 3) % PELOS.length]!, ojos: '#3a2a22',
    alto: p.alto * 0.95, talle: p.ancho,
    peinado: GORRO[p.gorro] ?? SUELTOS[(n >>> 5) % SUELTOS.length]!,
    ropa: ROPA[p.equipo], color: ropa, color2: p.gorro === 'gorro' ? acento : mezcla(acento, '#ffffff', 0.1), pantalon: mezcla(ropa, '#14121c', 0.6), zapato: mezcla(acento, '#14121c', 0.35), acento, brillo: acento,
    extra: [...(p.equipo === 'mochila' ? ['mochila' as const] : []), ...(p.equipo === 'herramientas' ? ['cinturon' as const] : []), ...(p.gorro === 'casco' ? ['visor' as const] : []), 'colgante'],
  };
}
export const cuerpoDe = (app: pc.Application, pintor: Pintor, p: Perfil): Cuerpo => haceFigura(app, pintor, trazaHabitante(p));

const guardado = <T>(clave: string): T | null => { try { return JSON.parse(localStorage.getItem(clave) ?? 'null') as T | null; } catch { return null; } };

/** El personaje que cada uno se ha hecho en El Mundo. Se lee y nada más: aquí no se guarda ni se cambia. */
async function miPersonaje(): Promise<CharacterDraft> {
  const yo = guardado<{ tenantId?: string; companies?: { tenantId: string; role: string }[] }>('agente_user');
  const casa = person(yo?.companies?.some((c) => c.tenantId === yo.tenantId && c.role === 'owner') ? DAD : SON);
  const token = guardado<{ token?: string }>('agente_auth')?.token;
  if (!token) return casa;
  // La misma clave que escribe el juego al abrir un mundo (live/entrada.ts).
  const ultimoMundo = localStorage.getItem('agntia.mundo.abierto');
  try {
    const pide = async <T>(ruta: string): Promise<T> => {
      const r = await fetch(ruta, { headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) throw new Error(String(r.status));
      return await r.json() as T;
    };
    const id = ultimoMundo ?? (await pide<{ worlds: { id: string }[] }>('/api/mundos')).worlds[0]?.id;
    if (!id) return casa;
    const { doc } = await pide<{ doc: { built?: { who?: CharacterDraft }[] } }>(`/api/mundos/${encodeURIComponent(id)}`);
    return doc.built?.find((x) => x.who?.brain.kind === 'jugador')?.who ?? casa;
  } catch { return casa; }
}

/** Empieza con el cuerpo de partida y se cambia por el de cada uno en cuanto llega. */
export class CuerpoPropio implements Cuerpo {
  readonly root: pc.Entity;
  private cuerpo: Cuerpo;
  constructor(app: pc.Application, pintor: Pintor, donde: pc.Entity) {
    this.root = donde;
    const viste = (who: CharacterDraft): Cuerpo => {
      const base = { ...haceFigura(app, pintor, trazaDe(who)), key: '' };
      return who.modelo ? haceFiguraHecha(app, who.modelo, base) : base;
    };
    this.cuerpo = viste(person(SON));
    donde.addChild(this.cuerpo.root);
    void miPersonaje().then((who) => {
      const nuevo = viste(who);
      this.cuerpo.destroy();
      this.cuerpo = nuevo;
      donde.addChild(nuevo.root);
    }).catch(() => { /* se sigue con el de partida */ });
  }
  pose(t: number, andar: number, gesto: string, aire = false): void { this.cuerpo.pose(t, andar, gesto, aire); }
  destroy(): void { this.cuerpo.destroy(); }
}
