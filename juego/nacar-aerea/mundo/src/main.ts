// Entrada del mundo jugable Nácar / Aérea: monta el escenario, el personaje, los habitantes, el HUD mínimo y el bucle de juego.
import * as pc from 'playcanvas';
import './estilos.css';
import { crearAplicacion, crearMateriales, montarMalla, mallaQuad, crearSol } from './motor/nucleo.ts';
import { Cielo } from './motor/cielo.ts';
import { Focos, type FocoDef } from './motor/focos.ts';
import { Entrada } from './motor/entrada.ts';
import type { V3 } from './motor/geometria.ts';
import { Hud, type Etiqueta } from './mundo/hud.ts';
import { construirMundoVisual } from './mundo/escenas/index.ts';
import { Jugador, SUPERFICIE_PIES } from './mundo/jugador.ts';
import { CuerpoPropio, Pintor } from './mundo/cuerpos.ts';
import { pideTumbado } from './mundo/tumbado.ts';
import { crearBoro } from './mundo/habitantes/boro.ts';
import { Habitantes, hablarCon } from './mundo/habitantes/sistema.ts';
import { Fauna } from './mundo/fauna.ts';
import {
  ZONAS, ZONA_POR_ID, distancia2D, detectarZona, ambienteDe, alturaTerrenoNacar, alturaSueloAerea,
  empujeCorriente, enAerea, PUNTOS_SEGUROS, TIROLINAS, puntoTirolina, type Zona, type Tirolina,
} from './mundo/datos.ts';
import {
  cargarEstado, guardarEstado, estadoInicial, marcar, tiene, descubrir, anotarTema, recordar,
  memoria, type EstadoMundo,
} from './mundo/estado.ts';

interface Interaccion {
  id: string;
  pos: V3;
  radio: number;
  etiqueta: () => string | null;
  accion: () => void;
}

const params = new URLSearchParams(location.search);
const raiz = document.getElementById('mundo') as HTMLDivElement;
const capa = document.getElementById('capa') as HTMLDivElement;
const cargando = document.createElement('div');
cargando.className = 'cargando';
cargando.textContent = 'NÁCAR · AÉREA';
document.body.appendChild(cargando);

let estado: EstadoMundo = params.get('nuevo') === '1' ? estadoInicial() : cargarEstado();

// Posición inicial: guardada o forzada por URL (?zona=, ?pos=x,y,z&yaw=).
let inicioPos: V3 = [...estado.pos] as V3;
let inicioYaw = estado.yaw;
let inicioPitch: number | undefined;
const zonaUrl = params.get('zona');
if (zonaUrl && ZONA_POR_ID.has(zonaUrl)) {
  const z = ZONA_POR_ID.get(zonaUrl)!;
  inicioPos = [...z.spawn] as V3;
  inicioYaw = z.yaw;
  estado.pos = [...z.spawn] as V3;
  estado.yaw = z.yaw;
  estado.seguro = [...z.spawn] as V3;
  estado.zona = z.id;
}
const posUrl = params.get('pos');
if (posUrl) {
  const p = posUrl.split(',').map(Number);
  if (p.length >= 3 && p.every(Number.isFinite)) inicioPos = [p[0]!, p[1]!, p[2]!];
}
const yawUrl = params.get('yaw');
if (yawUrl && Number.isFinite(Number(yawUrl))) inicioYaw = Number(yawUrl);
const pitchUrl = params.get('pitch');
if (pitchUrl && Number.isFinite(Number(pitchUrl))) inicioPitch = Number(pitchUrl);
const sinHud = params.get('hud') === '0';
if (sinHud) capa.style.display = 'none';

const canvas = document.createElement('canvas');
raiz.appendChild(canvas);
const app = crearAplicacion(canvas);
const mats = crearMateriales(app);
const quad = mallaQuad(app);
const hud = new Hud(capa);
const entrada = new Entrada(hud, canvas);

const sol = crearSol(app, app.root);
const camara = new pc.Entity('camara');
camara.addComponent('camera', { clearColor: new pc.Color(0.1, 0.3, 0.4), fov: 62, nearClip: 0.12, farClip: 1600 });
app.root.addChild(camara);
camara.setPosition(0, 6, 32);

const luzJugador = new pc.Entity('luz-jugador');
luzJugador.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.86, 0.68), intensity: 1.2, range: 26, falloffMode: pc.LIGHTFALLOFF_INVERSESQUARED });
app.root.addChild(luzJugador);

const cielo = new Cielo(app, camara, mats, sol, quad);

// Escenario visual.
const visual = construirMundoVisual();
const focos = new Focos(app, mats.haloBase, quad);
const dinamicos = new Map<string, pc.Entity>();
let superficieMar: pc.Entity | null = null;
const escenasEstaticas = new Map<string, pc.Entity>();
for (const est of visual.estaticas) {
  const { entidad } = montarMalla(app, mats, est.malla, `escena-${est.id}`);
  escenasEstaticas.set(est.id, entidad);
  if (est.id === 'superficie') superficieMar = entidad;
}
for (const d of visual.dinamicos) {
  const { entidad } = montarMalla(app, mats, d.malla, `din-${d.id}`);
  entidad.enabled = !d.oculto;
  dinamicos.set(d.id, entidad);
  if (d.luces.length) focos.crearVarios(d.luces);
}
focos.crearVarios(visual.luces);
for (const d of visual.dinamicos) {
  if (d.oculto) focos.activarGrupo(`din:${d.id}`, false);
}

// Personaje.
const pintor = new Pintor(app, false, false);
const figura = new pc.Entity('jugador', app);
app.root.addChild(figura);
const jugador = new Jugador(inicioPos, inicioYaw, figura, new CuerpoPropio(app, pintor, figura));
if (inicioPitch !== undefined) jugador.pitch = inicioPitch;
jugador.colocar(inicioPos, inicioYaw);
cielo.fijar(ambienteDe(jugador.pos), true);

// Boro, criatura resonante del desfiladero.
const boroBase: V3 = [-24.8, alturaTerrenoNacar(-24.8, -64), -64];
const boro = crearBoro(app, mats, boroBase);
const focoBoro: FocoDef = { pos: [boroBase[0], boroBase[1] + 2.0, boroBase[2]], tam: 6.5, color: '#c9b6ff', fuerza: 1.35, pulso: 0.1 };
const focosBoro = new Focos(app, mats.haloBase, quad);
focosBoro.crear(focoBoro);

// Habitantes de Nácar y Aérea (P01–P28) y fauna animada.
const habitantes = new Habitantes(app, pintor);
const fauna = new Fauna(app, mats);

// Viaje (ascensor o tirolina): estado propio, fundido en ascensor, sin botones nuevos.
type Viaje = { tipo: 'ascensor'; t: number; dur: number; destino: 'A01' | 'N06'; aplicado: boolean } | { tipo: 'tirolina'; t: number; dur: number; ti: Tirolina };
let viaje: Viaje | null = null;
const velo = document.createElement('div');
velo.setAttribute('aria-hidden', 'true');
velo.style.cssText = 'position:fixed;inset:0;background:#04121c;opacity:0;pointer-events:none;z-index:30';
document.body.appendChild(velo);

function iniciarAscensor(destino: 'A01' | 'N06'): void {
  viaje = { tipo: 'ascensor', t: 0, dur: 2.6, destino, aplicado: false };
}
function iniciarTirolina(ti: Tirolina): void {
  viaje = { tipo: 'tirolina', t: 0, dur: ti.id === 'tirolina-a01' ? 2.8 : 4.6, ti };
}
function actualizarViaje(dt: number): void {
  if (!viaje) return;
  const v = viaje;
  v.t += dt / v.dur;
  const k = Math.min(1, v.t);
  if (v.tipo === 'ascensor') {
    velo.style.opacity = String(k < 0.5 ? k * 2 : (1 - k) * 2);
    if (k >= 0.5 && !v.aplicado) {
      v.aplicado = true;
      if (v.destino === 'A01') {
        jugador.colocar([20, 272.3, -204.2], 0);
      } else {
        jugador.colocar([20, alturaTerrenoNacar(20, -205) + 0.05, -205], Math.PI);
        jugador.enAgua = true;
      }
      estado.seguro = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
      marcar(estado, 'ascensorActivado');
      if (!tiene(estado, 'anilloAbierto')) {
        marcar(estado, 'anilloAbierto');
        encenderDinamico('anillo', true);
      }
      recordar(estado, 'orven', 'El ascensor subió a Aérea y volvió a bajar.');
      recordar(estado, 'anel', 'Viaje registrado en la torre de tránsito.');
      ultimaZona = '';
      ultimoTitulo = '';
    }
    if (k >= 1) {
      velo.style.opacity = '0';
      hud.mostrarBurbuja(
        v.destino === 'A01' ? 'Torre de tránsito' : 'Sima del Umbral',
        v.destino === 'A01'
          ? 'El ascensor asciende por el núcleo de la torre y se detiene en la dársena de Aérea. El aire es liviano y huele a sal alta. El anillo del Umbral ha quedado abierto.'
          : 'El ascensor desciende de nuevo al océano. El agua te abraza y las luces del Anillo del Umbral giran lentas, ya encendidas.',
        '#7ff2e6', 9,
      );
      viaje = null;
      guardarEstado(estado);
    }
    return;
  }
  // Tirolina: recorrido suave por la curva del cable.
  const s = k * k * (3 - 2 * k);
  const p = puntoTirolina(v.ti, s);
  jugador.pos = [p[0], p[1] - 1.72, p[2]];
  jugador.vel = [0, 0, 0];
  jugador.yaw = Math.atan2(v.ti.fin[0] - v.ti.inicio[0], v.ti.fin[2] - v.ti.inicio[2]);
  jugador.enAgua = false;
  jugador.enSuelo = false;
  jugador.planeando = true;
  if (k >= 1) {
    const fin = v.ti.fin;
    jugador.colocar([fin[0], fin[1] + 0.25, fin[2]], jugador.yaw);
    jugador.planeando = false;
    if (v.ti.id === 'tirolina-a02') {
      marcar(estado, 'tirolinaA02Realizada');
      recordar(estado, 'tesa', 'Cruzó la tirolina del Alisio y aterrizó en A03.');
      hud.mostrarBurbuja('Tirolina del Alisio', 'El cable canta y el aire te golpea las orejas. Sueltas a tiempo y aterrizas entre las semillas huecas de A03. Tesa querrá saber cómo fue.', '#ffd28a', 9);
    } else {
      marcar(estado, 'tirolinaA01Realizada');
      hud.mostrarBurbuja('Tirolina de práctica', 'El descenso es corto y amable. La plataforma de A01 queda a tu espalda y el kiosco de Senda, delante.', '#ffe2b8', 8);
    }
    viaje = null;
    guardarEstado(estado);
  }
}

/* --------------------------- Interacciones --------------------------- */
let zonaActual: Zona | null = null;

function encenderDinamico(nombre: string, encendido: boolean): void {
  const ent = dinamicos.get(nombre);
  if (ent) ent.enabled = encendido;
  focos.activarGrupo(`din:${nombre}`, encendido);
}

const interacciones: Interaccion[] = [
  {
    id: 'valvula-farol', pos: [2.9, alturaTerrenoNacar(2.9, -45) + 1.2, -45], radio: 4.4,
    etiqueta: () => (tiene(estado, 'farol3Reparado') ? null : 'Reparar la derivación'),
    accion: () => {
      marcar(estado, 'farol3Reparado');
      encenderDinamico('farol3', true);
      encenderDinamico('jardin', true);
      recordar(estado, 'sira', 'Un viajero reparó la derivación del tercer farol.');
      hud.mostrarBurbuja('Jardín de los Faroles', 'La válvula cede. La luz vuelve a correr por la derivación y el tercer farol despierta en ámbar. Una avenida de destellos marca el camino al desfiladero.', '#ffd28a', 10);
      guardarEstado(estado);
    },
  },
  {
    id: 'farol-ambar', pos: [-6.4, alturaTerrenoNacar(-6.4, -34) + 5.2, -34], radio: 3.2,
    etiqueta: () => 'Mirar el farol ámbar',
    accion: () => hud.mostrarBurbuja('Farol de ámbar', 'Dentro de la cápsula de nácar, una luz espesa gira despacio, como miel con memoria. Al acercarte, el jardín entero parece respirar contigo.', '#ffd28a', 9),
  },
  {
    id: 'farol-verde', pos: [6.8, alturaTerrenoNacar(6.8, -37) + 5.7, -37], radio: 3.2,
    etiqueta: () => 'Mirar el farol verdemar',
    accion: () => hud.mostrarBurbuja('Farol verdemar', 'Su resplandor es frío y limpio. Las algas cercanas se inclinan hacia él como si escucharan una canción muy antigua.', '#7ff2e6', 9),
  },
  {
    id: 'farol-tercero', pos: [0.4, alturaTerrenoNacar(0.4, -43.5) + 5.8, -43.5], radio: 3.6,
    etiqueta: () => (tiene(estado, 'farol3Reparado') ? 'Contemplar el tercer farol' : 'Examinar el tercer farol'),
    accion: () => {
      if (tiene(estado, 'farol3Reparado')) {
        hud.mostrarBurbuja('Tercer farol', 'Ya no está apagado. Su luz ámbar se mezcla con el verdemar y el jardín se ve distinto: más ancho, más hondo, más vivo.', '#ffd28a', 9);
      } else {
        hud.mostrarBurbuja('Tercer farol', 'La cápsula está fría. Un zumbido tenue baja por la tubería hasta una válvula atascada, allí a la derecha.', '#7ff2e6', 9);
      }
    },
  },
  {
    id: 'espiral-ensenada', pos: [2.5, -5.2, -17], radio: 4.6,
    etiqueta: () => 'Examinar la espiral luminosa',
    accion: () => {
      if (!tiene(estado, 'espiralVista')) {
        marcar(estado, 'espiralVista');
        hud.mostrarBurbuja('Espiral de la ensenada', 'Una espiral de luz yace en la arena, demasiado regular para ser natural. Desde la superficie parece un remolino; de cerca, una invitación.', '#7ff2e6', 9);
      } else {
        hud.mostrarBurbuja('Espiral de la ensenada', 'La luz recorre la espiral sin prisa. Algo allá abajo, en el azul profundo, parece responder con un pulso.', '#7ff2e6', 7);
      }
    },
  },
  {
    id: 'contemplar-aguja', pos: [-7, 1.4, -4.4], radio: 3.6,
    etiqueta: () => 'Contemplar la Aguja',
    accion: () => hud.mostrarBurbuja('La Aguja', 'La roca se alza como una aguja de coser el cielo al mar. Una veta de nácar sube por su costado y, cuando el sol la toca, parece latir.', '#ffd28a', 9),
  },
  {
    id: 'boro', pos: [boroBase[0], boroBase[1] + 1.6, boroBase[2]], radio: 5.2,
    etiqueta: () => 'Hablar con Boro',
    accion: () => {
      const m = memoria(estado, 'boro');
      const n = m.encuentros;
      let texto: string;
      if (!tiene(estado, 'boroNombre')) {
        marcar(estado, 'boroNombre');
        texto = '«Tus pasos suenan a plata mojada, viajero. Me llamo Boro. Aquí el canto no entra por los oídos: entra por los huesos. Escucha esa grieta: alguien dejó una espiral escrita en la roca, y no la escribió el mar.»';
      } else if (tiene(estado, 'farol3Reparado') && !m.temas.includes('farol')) {
        texto = '«¿Oyes? El jardín canta más alto desde que despertaste al tercer farol. La luz viaja por las raíces y llega hasta aquí. Los fareros de la ciudad sabrán leer ese pulso.»';
        m.temas.push('farol');
      } else if (n % 3 === 1) {
        texto = '«Los balcones de basalto son buenos para escuchar. Sube al de la izquierda, donde la pared tiembla, y mira la luz del fondo. Si la recuerdas al volver, te diré un nombre secreto.»';
      } else if (n % 3 === 2) {
        texto = '«Los peces pequeños nadan en espiral cuando presienten una corriente. Síguela si quieres llegar antes a la ciudad. Y si ves sombras de nácar, no corras: ellas también tienen curiosidad.»';
      } else {
        texto = '«Bajo este desfiladero hay un río distinto. La corriente del Atajo te llevará hacia la ciudad si te dejas llevar. Pero vuelve a visitarme: las grietas cambian de tono según quien las escucha.»';
      }
      hud.mostrarBurbuja('Boro', texto, '#c9b6ff', 12);
      anotarTema(estado, 'boro', 'canto');
    },
  },
];

// Ascensor océano ↔ Aérea (Sima del Umbral ↔ Dársena del Alisio).
const posAscensorSubir: V3 = [23.4, alturaTerrenoNacar(23.4, -207.5) + 1.0, -207.5];
interacciones.push({
  id: 'ascensor-subir', pos: posAscensorSubir, radio: 4.6,
  etiqueta: () => (enAerea(jugador.pos) ? null : 'Subir en ascensor a Aérea'),
  accion: () => iniciarAscensor('A01'),
});
interacciones.push({
  id: 'ascensor-bajar', pos: [20, 273.2, -212.4], radio: 4.4,
  etiqueta: () => (enAerea(jugador.pos) ? 'Bajar en ascensor a Nácar' : null),
  accion: () => iniciarAscensor('N06'),
});
// Tirolinas de Aérea.
for (const ti of TIROLINAS) {
  interacciones.push({
    id: ti.id, pos: [ti.inicio[0], ti.inicio[1] - 0.2, ti.inicio[2]], radio: ti.radioUso + 0.5,
    etiqueta: () => (enAerea(jugador.pos) ? `Lanzarse por ${ti.nombre}` : null),
    accion: () => iniciarTirolina(ti),
  });
}
// Hablantes: cada uno con su voz, su memoria y su reacción al estado del mundo.
for (const h of habitantes.lista) {
  if (!h.perfil) continue;
  interacciones.push({
    id: `npc-${h.id}`, pos: [h.base[0], h.base[1] + 1.2, h.base[2]], radio: 5.0,
    etiqueta: () => `Hablar con ${h.nombre.split(' ')[0]}`,
    accion: () => {
      const r = hablarCon(h.perfil, estado);
      hud.mostrarBurbuja(`${r.nombre} · ${r.oficio}`, r.texto, r.tono, 12);
    },
  });
}

/* ------------------------------- Bucle ------------------------------- */
const ayudaVista = new Set<string>();
const pistasZona: Record<string, string> = {
  N01: 'Arrastra para mirar · entra al agua · mantén Bajar para sumergirte',
  N02: 'Sigue los faroles · repara la derivación apagada que da al desfiladero',
  N03: 'Escucha el canto de la grieta · Boro espera junto a las marcas luminosas',
  N04: 'La plaza de las Mareas Menores · el Archivo queda al este · habla con sus habitantes',
  N05: 'El Archivo de la Ballena · las costillas guardan ecos · Iri trabaja aquí',
  N06: 'La Sima del Umbral · el ascensor de la torre sube a Aérea · Orven cuida la puerta',
  N07: 'El Barrio del Revés · las casas cuelgan del techo de basalto · mira hacia arriba',
  N08: 'El Bazar de las Cosas Inútiles · cada puesto guarda un objeto raro · escucha la campana',
  N09: 'El Comedor de las Tres Mareas · tres calderas de colores en la cabecera',
  N10: 'Los Jardines del Pulso Lento · respira con las hojas y los faroles',
  N11: 'La Clínica de las Aletas · cápsulas de reposo y una botica de frascos luminosos',
  N12: 'El Arrecife de los Resonadores · los cuernos de coral apuntan al tótem central',
  N13: 'Los Talleres de la Luz Tenaz · el ventanal redondo arde al sur del edificio',
  N14: 'El Mercado Vertical · sube la corriente entre las torres y mira los balcones',
  N15: 'El Cementerio de las Formas · cada lápida recuerda una figura distinta',
  N16: 'El Umbral de Agua Doble · dos puertas de agua frente a un estanque quieto',
  N17: 'La Asamblea de los Tres Anillos · tres aros se cruzan sobre el podio',
  N18: 'El Refugio de las Lámparas Lejanas · sigue el camino de luces hacia el oeste',
  A01: 'Aérea · mantén Subir/Saltar para planear · el ascensor baja a Nácar · Senda te espera',
  A02: 'El Arco de las Cuerdas · salta a la tirolina para cruzar a A03',
  A03: 'Jardín de las Semillas Huecas · cruza el puente textil hacia A04',
  A04: 'La Aguja de Asteria · contempla el prisma de tres caras',
};

let tiempo = 0;
let acumGuardado = 0;
let acumSeguro = 0;
let ultimaZona = '';
let ultimoTitulo = '';
let interaccionCercana: Interaccion | null = null;
let tiempoBoro = 0;
let miraBoro = 0;
let reproduciendo = true;
let aceleracion = 1;

function zonaDeRespaldo(pos: V3): Zona | null {
  return detectarZona(pos);
}

function aplicarZona(z: Zona | null): void {
  const id = z?.id ?? '';
  if (id === ultimaZona) return;
  ultimaZona = id;
  zonaActual = z;
  if (z) {
    const nueva = descubrir(estado, z.id);
    estado.zona = z.id;
    const titulo = z.id === 'A01' || z.id === 'A02' || z.id === 'A03' || z.id === 'A04' ? z.nombre : z.nombre;
    if (titulo !== ultimoTitulo) {
      hud.tituloZona(titulo);
      ultimoTitulo = titulo;
    }
    if (nueva) {
      const pista = pistasZona[z.id];
      if (pista) {
        hud.ayudaInicial(pista);
        ayudaVista.add(z.id);
      }
    }
  }
}

function respawn(): void {
  let objetivo: V3 = [...estado.seguro] as V3;
  if (enAerea(objetivo) ? objetivo[1] < 250 : objetivo[1] < -80) {
    let mejor = PUNTOS_SEGUROS[0]!;
    let dMin = Infinity;
    for (const p of PUNTOS_SEGUROS) {
      const d = Math.hypot(p.pos[0] - jugador.pos[0], p.pos[2] - jugador.pos[2]);
      if (d < dMin) { dMin = d; mejor = p; }
    }
    objetivo = [...mejor.pos] as V3;
    if (enAerea(objetivo)) {
      const g = alturaSueloAerea(objetivo[0], objetivo[2]);
      if (g) objetivo[1] = g.y;
    }
  }
  jugador.colocar(objetivo, jugador.yaw);
  jugador.enAgua = false;
  hud.mostrarBurbuja('El Alisio', 'El viento te sostiene y te devuelve al último refugio. Respira: aún puedes intentarlo otra vez.', '#ffe2b8', 6);
}

function paso(dt: number, dtVisual = dt): void {
  tiempo += dt;
  tiempoBoro += dt;
  estado.tiempoJugado += dt;

  const mirar = entrada.consumirMirar();
  if (viaje) {
    actualizarViaje(dt);
  } else {
    const r = jugador.actualizar(dt, entrada, mirar, tiempo);
    if (r.caida) respawn();
  }

  // Cámara y personaje.
  jugador.actualizarCamara(camara);
  jugador.aplicarFigura(tiempo);
  // Visibilidad por zonas: solo se dibuja lo cercano (ahorra trabajo en GPU y en equipos modestos).
  const aerea = enAerea(jugador.pos);
  const px = jugador.pos[0], pz = jugador.pos[2], py = jugador.pos[1];
  const vis: Record<string, boolean> = {
    terreno: !aerea, mar: !aerea, torre: aerea ? true : pz < -150,
    N01: !aerea && pz > -26, N02: !aerea && pz > -66 && pz < -12,
    N03: !aerea && pz < -38 && pz > -100 && px > -52 && px < 8,
    N04: !aerea && pz < -90 && pz > -160 && px > -14, N05: !aerea && px > 30 && pz < -138 && pz > -196, N06: !aerea && pz < -176,
    N07: !aerea && px < -8 && pz < -114 && pz > -168, N08: !aerea && px > -14 && px < 22 && pz < -128 && pz > -166,
    N09: !aerea && px > 30 && px < 78 && pz < -90 && pz > -132, N10: !aerea && px < -2 && pz < -16 && pz > -72,
    N11: !aerea && px < -22 && pz < -36 && pz > -86, N12: !aerea && px < -22 && pz < -72 && pz > -124,
    N13: !aerea && px > 40 && pz < -112 && pz > -158, N14: !aerea && px > 14 && px < 64 && pz < -152 && pz > -204,
    N15: !aerea && px > 32 && pz < -180 && pz > -232, N16: !aerea && px > 54 && pz < -200,
    N17: !aerea && px > 54 && px < 102 && pz < -126 && pz > -174, N18: !aerea && px < -30 && pz < -148 && pz > -204,
    AEREA: aerea,
  };
  for (const [id, ent] of escenasEstaticas) {
    if (id in vis) ent.enabled = vis[id]!;
  }
  // La superficie del mar solo se dibuja cuando la cámara está fuera del agua.
  if (superficieMar) superficieMar.enabled = !aerea && camara.getPosition().y > -0.35;
  boro.enabled = !aerea && pz < -36 && pz > -102 && px < 10;
  void py;
  // Por encima de la cabeza: pegada al cuerpo lo quemaba de blanco.
  luzJugador.setPosition(jugador.pos[0], jugador.pos[1] + 3.4, jugador.pos[2]);

  // Boro: respira, flota y mira al viajero cuando está cerca.
  const distBoro = Math.hypot(jugador.pos[0] - boroBase[0], jugador.pos[2] - boroBase[2]);
  const bob = Math.sin(tiempoBoro * 1.1) * 0.16;
  boro.setPosition(boroBase[0], boroBase[1] + 0.15 + bob, boroBase[2]);
  let yawBoro = 0.55;
  if (distBoro < 16) {
    const dx = jugador.pos[0] - boroBase[0], dz = jugador.pos[2] - boroBase[2];
    yawBoro = Math.atan2(dx, dz);
  }
  let diff = ((((yawBoro * 180) / Math.PI - miraBoro + 180) % 360) + 360) % 360 - 180;
  diff = Math.max(-90 * dt, Math.min(90 * dt, diff));
  miraBoro += diff;
  boro.setEulerAngles(0, miraBoro, 0);
  focosBoro.actualizar(camara, tiempo, jugador.pos, 95);

  // Zona y ambiente.
  const z = detectarZona(jugador.pos) ?? zonaDeRespaldo(jugador.pos);
  aplicarZona(z);
  const ambiente = ambienteDe(jugador.pos);
  cielo.actualizar(dtVisual, ambiente);
  if (sol.light) {
    if (ambiente === 'abismo' || ambiente === 'umbral') luzJugador.light!.intensity = 1.9;
    else if (ambiente === 'marMedio') luzJugador.light!.intensity = 1.3;
    else if (ambiente === 'marClaro') luzJugador.light!.intensity = 0.85;
    else luzJugador.light!.intensity = 0.45;
  }
  focos.actualizar(camara, tiempo, jugador.pos, 92);

  // Habitantes (rutinas y visibilidad) y fauna.
  habitantes.actualizar(tiempo, dt, jugador.pos, true);
  fauna.actualizar(tiempo, jugador.pos);

  // Interacción más cercana (desactivada durante un viaje).
  if (viaje) {
    interaccionCercana = null;
    hud.ponerAccion(viaje.tipo === 'ascensor' ? 'Ascensor en marcha…' : 'Tirolina en marcha…');
    hud.ponerPista(viaje.tipo === 'tirolina' ? 'Mantén el rumbo y suelta al llegar' : null);
    entrada.accionPulsada = false;
  } else {
  let cercana: Interaccion | null = null;
  let mejorD = Infinity;
  for (const it of interacciones) {
    const et = it.etiqueta();
    if (!et) continue;
    const d = Math.hypot(jugador.pos[0] - it.pos[0], jugador.pos[2] - it.pos[2]);
    const dy = Math.abs(jugador.pos[1] + 1.0 - it.pos[1]);
    // Distancia horizontal con tolerancia vertical: hablar o usar algo no falla por un escalón de terreno.
    if (d < it.radio && dy < 4.5 && d < mejorD) { mejorD = d; cercana = it; }
  }
  interaccionCercana = cercana;
  const etiqueta = cercana ? cercana.etiqueta() : null;
  hud.ponerAccion(etiqueta);
  hud.ponerPista(etiqueta ? `${etiqueta} · ${entradaTexto('acción')}` : null);
  if (entrada.accionPulsada && interaccionCercana) {
    interaccionCercana.accion();
    guardarEstado(estado);
  }
  }

  // Etiquetas del mundo (proyección a pantalla).
  const etiquetas: Etiqueta[] = [];
  const nombreZonaCercana = (pos: V3, texto: string, tono: string, distMax: number, dx = 0, dy = 1.8, dz = 0) => {
    const d = Math.hypot(jugador.pos[0] - pos[0], jugador.pos[1] - pos[1], jugador.pos[2] - pos[2]);
    if (d > distMax) return;
    const pantalla = camara.camera!.worldToScreen(new pc.Vec3(pos[0] + dx, pos[1] + dy, pos[2] + dz), undefined, window.innerWidth, window.innerHeight);
    etiquetas.push({ id: texto, texto, x: pantalla.x, y: pantalla.y, visible: pantalla.z > 0 && d < distMax, tono });
  };
  nombreZonaCercana(boroBase, 'Boro', '#d9c8ff', 18);
  nombreZonaCercana([2.9, alturaTerrenoNacar(2.9, -45) + 1.6, -45], tiene(estado, 'farol3Reparado') ? 'Derivación de luz' : 'Derivación atascada', '#ffe0ae', 10);
  nombreZonaCercana([-7, 1.4, -4.4], 'La Aguja', '#ffe9c7', 26, 0, 12, 0);
  hud.actualizarEtiquetas(etiquetas);

  // Profundidad o altura.
  if (enAerea(jugador.pos)) {
    hud.ponerProfundidad(`${Math.round(jugador.pos[1])} m sobre el mar · Aérea`);
  } else if (jugador.pos[1] < -2) {
    const prof = Math.round(-(jugador.pos[1] + 1.0));
    hud.ponerProfundidad(`${prof} m de profundidad · ${ambiente === 'marClaro' ? 'aguas claras' : ambiente === 'marMedio' ? 'bajamar' : 'abismo'}`);
  } else {
    hud.ponerProfundidad('Costa · nivel del mar');
  }

  // Botones contextuales.
  if (viaje) {
    hud.ponerSaltar(viaje.tipo === 'ascensor' ? 'Subir' : 'Planeando', false, true);
  } else {
    hud.ponerSaltar(jugador.enAgua ? 'Subir' : 'Saltar', true, jugador.enAgua || enAerea(jugador.pos));
    if (enAerea(jugador.pos) && !jugador.enSuelo) hud.ponerSaltar('Planear', true, false);
  }

  // Guardado de posición segura y automático.
  acumSeguro += dt;
  if (acumSeguro > 1.2) {
    acumSeguro = 0;
    const enPie = (jugador.enSuelo && !jugador.enAgua) || (enAerea(jugador.pos) && jugador.enSuelo);
    if (enPie && !enAerea(jugador.pos)) {
      const suelo = alturaTerrenoNacar(jugador.pos[0], jugador.pos[2]);
      if (suelo > -1.5) {
        estado.seguro = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
      }
    } else if (enPie) {
      estado.seguro = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
    }
    estado.pos = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
    estado.yaw = jugador.yaw;
  }
  acumGuardado += dt;
  if (acumGuardado > 4) {
    acumGuardado = 0;
    estado.pos = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
    estado.yaw = jugador.yaw;
    guardarEstado(estado);
  }

  hud.actualizar(dt);
  entrada.finCuadro();
}

function entradaTexto(tipo: 'acción'): string {
  const tactil = 'matchMedia' in window && window.matchMedia('(pointer: coarse)').matches;
  void tipo;
  return tactil ? 'toca Acción' : 'E o Enter';
}

// Actualización principal con reloj acotado.
let ultimo = performance.now();
// Con el móvil de pie no se juega: se para y se pide tumbarlo.
const tumbado = pideTumbado(() => entrada.sueltaTodo());
app.on('update', () => {
  const ahora = performance.now();
  const dtReal = Math.min(0.6, Math.max(0.001, (ahora - ultimo) / 1000));
  const dt = Math.min(0.05, dtReal);
  ultimo = ahora;
  if (tumbado() && reproduciendo) paso(Math.min(0.05, dt * aceleracion), dtReal);
});
app.start();

// Guardar al salir.
window.addEventListener('pagehide', () => {
  estado.pos = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
  estado.yaw = jugador.yaw;
  guardarEstado(estado);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    estado.pos = [jugador.pos[0], jugador.pos[1], jugador.pos[2]];
    estado.yaw = jugador.yaw;
    guardarEstado(estado);
  }
});

// Exposición para comprobaciones locales (no es interfaz de usuario).
(window as unknown as { __nacar?: unknown }).__nacar = {
  estado,
  app,
  jugador,
  interacciones,
  zonaActual: () => zonaActual?.id ?? null,
  ambiente: () => cielo.ambiente,
  teletransportar: (x: number, y: number, z: number, yaw?: number) => {
    jugador.colocar([x, y, z], yaw);
    ultimaZona = '';
  },
  mirar: (yaw: number, pitch?: number) => { jugador.yaw = yaw; if (pitch !== undefined) jugador.pitch = pitch; },
  accion: (id: string) => interacciones.find((i) => i.id === id)?.accion(),
  pausar: (v: boolean) => { reproduciendo = !v; },
  acelerar: (k: number) => { aceleracion = Number.isFinite(k) && k > 0 ? Math.min(12, k) : 1; },
  habitantes: () => habitantes.lista.map((h) => ({ id: h.id, nombre: h.nombre, zona: h.zona, base: h.base })),
  viajar: (tipo: 'ascensor' | 'tirolina', id?: string) => {
    if (tipo === 'ascensor') iniciarAscensor(id === 'N06' ? 'N06' : 'A01');
    else {
      const ti = TIROLINAS.find((t) => t.id === id) ?? TIROLINAS[0]!;
      iniciarTirolina(ti);
    }
  },
  viaje: () => (viaje ? { tipo: viaje.tipo, t: Math.min(1, viaje.t) } : null),
  hablar: (id: string) => {
    const h = habitantes.porId(id);
    return h ? hablarCon(h.perfil, estado) : null;
  },
  actualizarZona: () => aplicarZona(detectarZona(jugador.pos)),
  variables: { SUPERFICIE_PIES, ZONAS },
  altura: (x: number, z: number) => alturaTerrenoNacar(x, z),
  sueloAereo: (x: number, z: number) => alturaSueloAerea(x, z),
};

// Quitar la pantalla de carga tras el primer cuadro real.
app.once('frameend', () => {
  requestAnimationFrame(() => {
    cargando.style.transition = 'opacity .6s ease';
    cargando.style.opacity = '0';
    setTimeout(() => cargando.remove(), 700);
  });
});
void distancia2D;
void empujeCorriente;
