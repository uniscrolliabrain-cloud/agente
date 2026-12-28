// Interfaz mínima del mundo: rótulo de zona, pista contextual, burbuja de conversación, etiquetas cercanas y controles táctiles.
export interface Etiqueta {
  id: string;
  texto: string;
  x: number;
  y: number;
  visible: boolean;
  tono?: string;
}

export class Hud {
  zona: HTMLDivElement;
  pista: HTMLDivElement;
  burbuja: HTMLDivElement;
  nombre: HTMLElement;
  texto: HTMLElement;
  prof: HTMLDivElement;
  ayuda: HTMLDivElement;
  etiquetas: HTMLDivElement;
  velo: HTMLDivElement;
  mando: HTMLDivElement;
  btnAccion: HTMLButtonElement;
  btnSaltar: HTMLButtonElement;
  btnBajar: HTMLButtonElement;
  private pool = new Map<string, HTMLDivElement>();
  private tZona = 0;
  private tBurbuja = 0;
  private tAyuda = 0;

  constructor(raiz: HTMLElement) {
    raiz.insertAdjacentHTML('beforeend', `
      <div id="zona" class="zona"></div>
      <div id="prof" class="prof"></div>
      <a href="/" class="btn salir" aria-label="Salir de Nácar y volver a Agntia">Salir</a>
      <div id="pista" class="pista"></div>
      <div id="burbuja" class="burbuja"><b class="nombre"></b><p class="texto"></p></div>
      <div id="ayuda" class="ayuda"></div>
      <div id="etiquetas"></div>
      <div id="velo"></div>
      <div id="mando" class="mando" aria-label="Mover"></div>
      <button id="btn-bajar" class="btn redondo bajar" aria-label="Bajar">Bajar</button>
      <button id="btn-saltar" class="btn redondo saltar" aria-label="Subir o saltar">Subir</button>
      <button id="btn-accion" class="btn accion" aria-label="Acción">Acción</button>
    `);
    this.zona = raiz.querySelector('#zona')!;
    this.prof = raiz.querySelector('#prof')!;
    this.pista = raiz.querySelector('#pista')!;
    this.burbuja = raiz.querySelector('#burbuja')!;
    this.nombre = raiz.querySelector('#burbuja .nombre')!;
    this.texto = raiz.querySelector('#burbuja .texto')!;
    this.ayuda = raiz.querySelector('#ayuda')!;
    this.etiquetas = raiz.querySelector('#etiquetas')!;
    this.velo = raiz.querySelector('#velo')!;
    this.mando = raiz.querySelector('#mando')!;
    this.btnAccion = raiz.querySelector('#btn-accion')!;
    this.btnSaltar = raiz.querySelector('#btn-saltar')!;
    this.btnBajar = raiz.querySelector('#btn-bajar')!;
  }

  tituloZona(texto: string): void {
    this.zona.textContent = texto;
    this.zona.classList.remove('visible');
    void this.zona.offsetWidth;
    this.zona.classList.add('visible');
    this.tZona = 4.2;
  }

  ayudaInicial(texto: string): void {
    this.ayuda.textContent = texto;
    this.ayuda.classList.add('visible');
    this.tAyuda = 9;
  }

  ponerPista(texto: string | null): void {
    if (texto) {
      this.pista.textContent = texto;
      this.pista.classList.add('visible');
    } else {
      this.pista.classList.remove('visible');
    }
  }

  ponerAccion(texto: string | null): void {
    this.btnAccion.textContent = texto ? texto.slice(0, 22) : 'Acción';
    this.btnAccion.classList.toggle('lista', Boolean(texto));
  }

  ponerSaltar(texto: string, mostrar: boolean, bajar: boolean): void {
    this.btnSaltar.textContent = texto;
    this.btnSaltar.style.display = mostrar ? '' : 'none';
    this.btnBajar.style.display = bajar ? '' : 'none';
  }

  ponerProfundidad(texto: string): void {
    if (this.prof.textContent !== texto) this.prof.textContent = texto;
  }

  mostrarBurbuja(nombre: string, texto: string, tono = '#f2e6d0', segundos = 9): void {
    this.nombre.textContent = nombre;
    this.nombre.style.color = tono;
    this.texto.textContent = texto;
    this.burbuja.classList.add('visible');
    this.tBurbuja = segundos;
    void this.burbuja.offsetWidth;
  }

  cerrarBurbuja(): void {
    this.burbuja.classList.remove('visible');
    this.tBurbuja = 0;
  }

  burbujaAbierta(): boolean {
    return this.burbuja.classList.contains('visible');
  }

  ponerVelo(opacidad: number): void {
    this.velo.style.opacity = String(opacidad);
  }

  actualizarEtiquetas(lista: Etiqueta[]): void {
    const usadas = new Set<string>();
    for (const e of lista) {
      if (!e.visible) continue;
      usadas.add(e.id);
      let d = this.pool.get(e.id);
      if (!d) {
        d = document.createElement('div');
        d.className = 'etiqueta';
        this.etiquetas.appendChild(d);
        this.pool.set(e.id, d);
      }
      if (d.textContent !== e.texto) d.textContent = e.texto;
      d.style.transform = `translate(${Math.round(e.x)}px, ${Math.round(e.y)}px)`;
      if (e.tono) d.style.color = e.tono;
      d.style.opacity = '1';
    }
    for (const [id, d] of this.pool) {
      if (!usadas.has(id)) d.style.opacity = '0';
    }
  }

  actualizar(dt: number): void {
    if (this.tZona > 0) {
      this.tZona -= dt;
      if (this.tZona <= 0) this.zona.classList.remove('visible');
    }
    if (this.tAyuda > 0) {
      this.tAyuda -= dt;
      if (this.tAyuda <= 0) this.ayuda.classList.remove('visible');
    }
    if (this.tBurbuja > 0) {
      this.tBurbuja -= dt;
      if (this.tBurbuja <= 0) this.burbuja.classList.remove('visible');
    }
  }
}
