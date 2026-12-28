// Reúne todos los escenarios visuales del mundo y añade el mar, las corrientes visibles y las rutas.
import { Malla, normaliza, type V3 } from '../../motor/geometria.ts';
import type { FocoDef } from '../../motor/focos.ts';
import { PAL, type EscenaVisual } from './comun.ts';
import { construirTerreno } from './terreno.ts';
import { construirN01, construirN02, construirN03 } from './nacar-base.ts';
import { construirN04, construirN05, construirN06, construirTorreTransito } from './nacar-ciudad.ts';
import { construirBarrios } from './nacar-barrios.ts';
import { construirAerea } from './aerea.ts';
import { CORRIENTES, TIROLINAS } from '../datos.ts';

/** Superficie del océano: rejilla translúcida de dos tonos que solo se muestra vista desde fuera del agua. */
export function construirSuperficieMar(): Malla {
  const m = new Malla();
  const nx = 28, nz = 38;
  const x0 = -96, x1 = 106, z0 = -254, z1 = 40;
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const xa = x0 + ((x1 - x0) * i) / nx, xb = x0 + ((x1 - x0) * (i + 1)) / nx;
      const za = z0 + ((z1 - z0) * j) / nz, zb = z0 + ((z1 - z0) * (j + 1)) / nz;
      const ola = 0.5 + 0.5 * Math.sin(xa * 0.09 + za * 0.07);
      const col = ola > 0.62 ? '#3ba7b2' : ola > 0.32 ? '#2b8e9f' : '#24758a';
      const A: V3 = [xa, 0, za], B: V3 = [xa, 0, zb], C: V3 = [xb, 0, zb], D: V3 = [xb, 0, za];
      m.quad('agua', A, B, C, D, col, [0, 1, 0]);
    }
  }
  return m;
}

function construirMarYCorrientes(): Malla {
  const m = new Malla();
  // Corrientes: cintas translúcidas con espina luminosa y flechas de dirección.
  for (const c of CORRIENTES) {
    const a = c.a, b = c.b;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const L = Math.hypot(dx, dy, dz) || 1;
    const dir: V3 = [dx / L, dy / L, dz / L];
    const pts: V3[] = [];
    const n = 10;
    const perp: V3 = normaliza([-dir[2], 0, dir[0]]);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ond = Math.sin(t * Math.PI * 2.5 + c.a[0]) * 0.9;
      pts.push([a[0] + dx * t + perp[0] * ond, a[1] + dy * t + Math.sin(t * Math.PI) * 0.4, a[2] + dz * t + perp[2] * ond]);
    }
    const anchos = pts.map((_, i) => (typeof c.radio === 'number' ? c.radio * 0.2 * (0.3 + 0.7 * Math.sin((i / n) * Math.PI)) : 0.8));
    m.cinta(pts, anchos, '#2fb9b4', { capa: 'membrana', normalRef: [0, 1, 0], colorFin: '#4a9fd0', doble: true });
    m.tubo(pts, 0.07, '#9ff0e6', { capa: 'brillo', lados: 5 });
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      const p: V3 = [a[0] + dx * t, a[1] + dy * t + 0.1, a[2] + dz * t];
      const w = 0.9;
      for (const lado of [-1, 1]) {
        m.tubo([p, [p[0] + dir[0] * 1.3 + perp[0] * w * lado, p[1] + dir[1] * 1.3, p[2] + dir[2] * 1.3 + perp[2] * w * lado]], [0.07, 0.025], '#c9fff6', { capa: 'brillo', lados: 5 });
      }
    }
  }
  // Ruta superficial costa → Nácar: destellos-guía espaciados.
  const ruta: [number, number, number][] = [[0, -2, -6], [2, -6, -16], [0, -10, -26], [-6, -14, -38], [-18, -18, -52], [-26, -21, -64], [-27, -25, -80], [-18, -28, -92], [-2, -33, -104], [16, -38, -112], [26, -40, -118]];
  for (let i = 0; i < ruta.length; i++) {
    const p = ruta[i]!;
    m.esfera([p[0], p[1], p[2]], 0.22, i % 2 ? PAL.ambarCalido : PAL.aguamarina, { capa: 'brillo', det: 4, seg: 6 });
  }
  // Cuerdas de las tirolinas.
  for (const t of TIROLINAS) {
    const a = t.inicio, b = t.fin;
    const pts: V3[] = [];
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 1.05 * Math.sin(Math.PI * k), a[2] + (b[2] - a[2]) * k]);
    }
    m.tubo(pts, 0.05, '#f5e8cc', { lados: 5 });
  }
  return m;
}

export interface MundoVisual {
  estaticas: { id: string; malla: Malla }[];
  luces: FocoDef[];
  dinamicos: { id: string; malla: Malla; luces: FocoDef[]; oculto: boolean }[];
}

export function construirMundoVisual(): MundoVisual {
  const estaticas: { id: string; malla: Malla }[] = [];
  const luces: FocoDef[] = [];
  const dinamicos: MundoVisual['dinamicos'] = [];
  const agregar = (ev: EscenaVisual): void => {
    estaticas.push({ id: ev.id, malla: ev.malla });
    luces.push(...ev.luces);
    if (ev.dinamicos) {
      for (const [nombre, d] of Object.entries(ev.dinamicos)) {
        dinamicos.push({ id: nombre, malla: d.malla, luces: d.luces ?? [], oculto: d.oculto ?? false });
      }
    }
  };
  estaticas.push({ id: 'terreno', malla: construirTerreno() });
  agregar(construirN01());
  agregar(construirN02());
  agregar(construirN03());
  agregar(construirN04());
  agregar(construirN05());
  agregar(construirN06());
  for (const ev of construirBarrios()) agregar(ev);
  const torre = construirTorreTransito();
  estaticas.push({ id: 'torre', malla: torre.malla });
  luces.push(...torre.luces);
  for (const ev of construirAerea().escenas) agregar(ev);
  estaticas.push({ id: 'superficie', malla: construirSuperficieMar() });
  estaticas.push({ id: 'mar', malla: construirMarYCorrientes() });
  return { estaticas, luces, dinamicos };
}
