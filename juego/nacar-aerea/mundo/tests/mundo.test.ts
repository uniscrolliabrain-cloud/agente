// Pruebas puras de datos y estado del mundo Nácar / Aérea (sin navegador ni WebGL).
import { describe, it, expect } from 'vitest';
import {
  ZONAS, ZONA_POR_ID, detectarZona, alturaTerrenoNacar, alturaSueloAerea, enAerea,
  puntoTirolina, TIROLINAS, PUNTOS_SEGUROS, ISLAS, PLATAFORMAS,
} from '../src/mundo/datos.ts';
import {
  estadoInicial, marcar, tiene, memoria, anotarTema, recordar, normalizarEstado, descubrir, darCapacidad, guardarEstado, cargarEstado,
} from '../src/mundo/estado.ts';
import { construirBarrios } from '../src/mundo/escenas/nacar-barrios.ts';

describe('zonas y geografía', () => {
  it('cada zona tiene identificador único y su centro cae en ella misma', () => {
    const ids = new Set(ZONAS.map((z) => z.id));
    expect(ids.size).toBe(ZONAS.length);
    expect(ZONAS.length).toBeGreaterThanOrEqual(23);
    for (const z of ZONAS) {
      if (z.id === 'A05') continue; // refugio lejano: siempre cae en la zona más cercana
      expect(detectarZona([z.centro[0], z.spawn[1], z.centro[2]])?.id).toBe(z.id);
    }
  });

  it('Nácar queda bajo el agua y Aérea sobre el cielo', () => {
    expect(enAerea([0, 10, 0])).toBe(false);
    expect(enAerea([20, 270, -200])).toBe(true);
    for (const id of ['N01', 'N02', 'N03', 'N04', 'N05', 'N06']) {
      expect(alturaTerrenoNacar(ZONA_POR_ID.get(id)!.spawn[0], ZONA_POR_ID.get(id)!.spawn[2])).toBeLessThan(id === 'N01' ? 6 : 0);
    }
  });

  it('la explanada de N04 es transitable y sin escalones bruscos en su borde sur', () => {
    const yCentro = alturaTerrenoNacar(26, -120);
    const yBorde = alturaTerrenoNacar(26, -104);
    expect(Math.abs(yCentro - yBorde)).toBeLessThan(5);
    let anterior = alturaTerrenoNacar(26, -150);
    for (let z = -148; z <= -92; z += 2) {
      const y = alturaTerrenoNacar(26, z);
      expect(Math.abs(y - anterior)).toBeLessThan(1.6);
      anterior = y;
    }
  });

  it('las islas y plataformas de Aérea tienen suelo pisable', () => {
    for (const isla of ISLAS) {
      if (isla.id === 'A05') continue;
      const g = alturaSueloAerea(isla.cx, isla.cz);
      expect(g).not.toBeNull();
      expect(g!.y).toBeGreaterThan(250);
    }
    for (const p of PLATAFORMAS) {
      if (!p.pisable) continue;
      expect(alturaSueloAerea(p.cx, p.cz)).not.toBeNull();
    }
    expect(alturaSueloAerea(0, 0)).toBeNull();
  });

  it('las tirolinas van de la plataforma de salida a un punto más bajo y cercano al destino', () => {
    for (const ti of TIROLINAS) {
      const a = puntoTirolina(ti, 0);
      const m = puntoTirolina(ti, 0.5);
      const b = puntoTirolina(ti, 1);
      expect(Math.hypot(a[0] - ti.inicio[0], a[2] - ti.inicio[2])).toBeLessThan(0.5);
      expect(Math.hypot(b[0] - ti.fin[0], b[2] - ti.fin[2])).toBeLessThan(0.5);
      expect(b[1]).toBeLessThan(ti.inicio[1] + 0.5);
      expect(m[1]).toBeLessThan(Math.max(a[1], b[1]) + 0.01);
    }
  });

  it('los puntos seguros de Aérea tienen suelo pisable y hay uno por isla', () => {
    expect(PUNTOS_SEGUROS.length).toBeGreaterThanOrEqual(4);
    for (const p of PUNTOS_SEGUROS) {
      expect(enAerea(p.pos)).toBe(true);
      expect(alturaSueloAerea(p.pos[0], p.pos[2])).not.toBeNull();
    }
    for (const isla of ['A01', 'A02', 'A03', 'A04']) {
      expect(PUNTOS_SEGUROS.some((p) => Math.hypot(p.pos[0] - ISLAS.find((i) => i.id === isla)!.cx, p.pos[2] - ISLAS.find((i) => i.id === isla)!.cz) < 16)).toBe(true);
    }
  });
});

describe('barrios de Nácar', () => {
  it('N07–N18 tienen escena propia con geometría y luces', () => {
    const barrios = construirBarrios();
    const ids = barrios.map((b) => b.id);
    expect(ids).toEqual(['N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18']);
    for (const b of barrios) {
      expect(b.malla.triangulos).toBeGreaterThan(600);
      expect(b.luces.length).toBeGreaterThan(2);
    }
  });
});

describe('estado persistente y memoria', () => {
  it('marcar, descubrir y capacidades son idempotentes', () => {
    const e = estadoInicial();
    expect(tiene(e, 'ascensorActivado')).toBe(false);
    marcar(e, 'ascensorActivado');
    expect(tiene(e, 'ascensorActivado')).toBe(true);
    marcar(e, 'ascensorActivado', false);
    expect(tiene(e, 'ascensorActivado')).toBe(false);
    expect(descubrir(e, 'N04')).toBe(true);
    expect(descubrir(e, 'N04')).toBe(false);
    expect(darCapacidad(e, 'planear')).toBe(true);
    expect(darCapacidad(e, 'planear')).toBe(false);
  });

  it('la memoria de un habitante acumula encuentros, temas y recuerdos con límite', () => {
    const e = estadoInicial();
    const m = memoria(e, 'sira');
    anotarTema(e, 'sira', 'farol');
    anotarTema(e, 'sira', 'charla');
    m.confianza = 3;
    for (let i = 0; i < 20; i++) recordar(e, 'sira', `recuerdo ${i}`);
    expect(m.encuentros).toBe(2);
    expect(m.temas).toEqual(['farol', 'charla']);
    expect(m.recuerdos.length).toBe(12);
    expect(m.recuerdos.at(-1)).toBe('recuerdo 19');
  });

  it('normalizarEstado descarta basura y conserva lo válido', () => {
    const e = normalizarEstado({ version: 1, flags: { a: true }, pos: [1, 2, 3], yaw: 2, basura: 9 });
    expect(e.flags.a).toBe(true);
    expect(e.pos).toEqual([1, 2, 3]);
    expect(e.yaw).toBe(2);
    expect(normalizarEstado({ version: 99, pos: 'x' }).descubiertas).toEqual([]);
    expect(normalizarEstado(null).zona).toBe('N01');
  });

  it('guardar y cargar conserva el viaje realizado', () => {
    const memoriaLocal = new Map<string, string>();
    const almacen = { getItem: (k: string) => memoriaLocal.get(k) ?? null, setItem: (k: string, v: string) => { memoriaLocal.set(k, v); } };
    const e = estadoInicial();
    marcar(e, 'ascensorActivado');
    marcar(e, 'tirolinaA02Realizada');
    recordar(e, 'tesa', 'Cruzó la tirolina del Alisio.');
    guardarEstado(e, almacen);
    const r = cargarEstado(almacen);
    expect(tiene(r, 'ascensorActivado')).toBe(true);
    expect(tiene(r, 'tirolinaA02Realizada')).toBe(true);
    expect(memoria(r, 'tesa').recuerdos).toContain('Cruzó la tirolina del Alisio.');
  });
});
