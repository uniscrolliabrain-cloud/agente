// Entrada de juego: joystick táctil (nipplejs), arrastre de cámara, botones grandes y teclado para pruebas en PC.
import nipplejs from 'nipplejs';
import type { Hud } from '../mundo/hud.ts';

export class Entrada {
  private teclas = new Set<string>();
  private joy = { x: 0, y: 0 };
  private mirarX = 0;
  private mirarY = 0;
  private punteroActivo: number | null = null;
  private ultimoX = 0;
  private ultimoY = 0;
  saltarPulsado = false;
  saltarMantenido = false;
  bajarMantenido = false;
  accionPulsada = false;
  reintentarPulsada = false;
  private botonSaltarTactil = false;
  private botonBajarTactil = false;
  private botonAccionTactil = false;
  private mando: ReturnType<typeof nipplejs.create> | null = null;

  constructor(private hud: Hud, private lienzo: HTMLCanvasElement) {
    const enh = (fn: (e: KeyboardEvent) => void) => (e: KeyboardEvent) => { fn(e); };
    window.addEventListener('keydown', enh((e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!this.teclas.has(k)) {
        if (k === ' ') this.saltarPulsado = true;
        if (k === 'e' || k === 'enter') this.accionPulsada = true;
        if (k === 'r') this.reintentarPulsada = true;
      }
      this.teclas.add(k);
    }));
    window.addEventListener('keyup', (e) => { this.teclas.delete(e.key.toLowerCase()); });
    window.addEventListener('blur', () => { this.teclas.clear(); });

    // Arrastrar para mirar.
    lienzo.style.touchAction = 'none';
    lienzo.addEventListener('pointerdown', (e) => {
      if (this.punteroActivo !== null) return;
      this.punteroActivo = e.pointerId;
      this.ultimoX = e.clientX;
      this.ultimoY = e.clientY;
      lienzo.setPointerCapture?.(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.punteroActivo) return;
      this.mirarX += e.clientX - this.ultimoX;
      this.mirarY += e.clientY - this.ultimoY;
      this.ultimoX = e.clientX;
      this.ultimoY = e.clientY;
    });
    const soltar = (e: PointerEvent) => {
      if (e.pointerId === this.punteroActivo) this.punteroActivo = null;
    };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);

    // Joystick táctil.
    try {
      this.mando = nipplejs.create({
        zone: hud.mando, mode: 'static', position: { left: '50%', top: '50%' },
        color: '#f5ead6', size: 118, restJoystick: true, fadeTime: 120, threshold: 0.04,
      });
      // nipplejs 1 avisa con un solo dato, { data }. Antes eran dos: leerlo como antes dejaba el mando pintado y sin mover nada.
      this.mando.on('move', ({ data }) => { this.joy.x = data.vector.x; this.joy.y = data.vector.y; });
      this.mando.on('end', () => { this.joy.x = 0; this.joy.y = 0; });
    } catch {
      // Sin joystick (pruebas): queda el teclado.
    }

    const pulsar = (el: HTMLElement, abajo: () => void, arriba?: () => void) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); abajo(); });
      const fin = () => arriba?.();
      el.addEventListener('pointerup', fin);
      el.addEventListener('pointercancel', fin);
      el.addEventListener('pointerleave', fin);
    };
    pulsar(hud.btnSaltar, () => { this.botonSaltarTactil = true; this.saltarPulsado = true; }, () => { this.botonSaltarTactil = false; });
    pulsar(hud.btnBajar, () => { this.botonBajarTactil = true; }, () => { this.botonBajarTactil = false; });
    pulsar(hud.btnAccion, () => { this.botonAccionTactil = true; this.accionPulsada = true; }, () => { this.botonAccionTactil = false; });
  }

  /** Al poner el móvil de pie a medias de un gesto: nada se queda pulsado. */
  sueltaTodo(): void {
    this.teclas.clear();
    this.joy.x = 0; this.joy.y = 0;
    this.punteroActivo = null;
    this.botonSaltarTactil = this.botonBajarTactil = this.botonAccionTactil = false;
  }

  eje(): { x: number; y: number } {
    let x = this.joy.x;
    let y = this.joy.y;
    const t = this.teclas;
    if (t.has('a') || t.has('arrowleft')) x -= 1;
    if (t.has('d') || t.has('arrowright')) x += 1;
    if (t.has('w') || t.has('arrowup')) y += 1;
    if (t.has('s') || t.has('arrowdown')) y -= 1;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }

  consumirMirar(): { x: number; y: number } {
    const out = { x: this.mirarX, y: this.mirarY };
    this.mirarX = 0;
    this.mirarY = 0;
    return out;
  }

  get mantenerSaltar(): boolean {
    return this.botonSaltarTactil || this.teclas.has(' ');
  }

  get mantenerBajar(): boolean {
    return this.botonBajarTactil || this.teclas.has('c') || this.teclas.has('control');
  }

  get mantenerAccion(): boolean {
    return this.botonAccionTactil || this.teclas.has('e');
  }

  finCuadro(): void {
    this.saltarPulsado = false;
    this.accionPulsada = false;
    this.reintentarPulsada = false;
  }
}
