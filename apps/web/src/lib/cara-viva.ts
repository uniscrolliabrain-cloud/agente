// CARA_VIVA_V1 - hace hablar a un retrato en el propio aparato: abre la boca con la voz, parpadea y mueve la cabeza.
// No sale nada fuera ni cuesta dinero. Solo mueve lo dibujado; no cambia quién es.
import { txt } from "../i18n/index.ts";

type Punto = readonly [number, number];
/** Dónde está cada cosa, de 0 a 1 desde arriba a la izquierda. El retrato es cuadrado. */
export interface Rasgos {
  /** Comisura, centro y comisura de la línea entre los labios. */
  boca: readonly [Punto, Punto, Punto];
  /** Si en el retrato ya está abierta: hasta dónde baja por el centro. */
  abierta?: number;
  barbilla: number;
  /** Izquierda, arriba, derecha y abajo de cada ojo. */
  ojos: readonly (readonly [number, number, number, number])[];
  /** De dónde sale el color de cada párpado, si encima del ojo hay pelo o pestañas. */
  piel?: readonly [Punto, Punto];
  /** Cuánto llega a abrir. */
  abre: number;
  /** Cuánto se mueve la cabeza: 1 es lo normal; menos si el retrato lleva marco. */
  vaiven?: number;
}
export interface Gesto { abre: number; redonda: number; parpado: number; giro: number; x: number; y: number }
export const QUIETO: Gesto = { abre: 0, redonda: 0, parpado: 0, giro: 0, x: 0, y: 0 };

/** Del sonido que está saliendo a la forma de la boca. Va por el sonido, no por las letras. */
export function formaDe(onda: Float32Array, hz: number): { abre: number; redonda: number } {
  let todo = 0, grave = 0, bajo = 0, medio = 0;
  const a = 1 - Math.exp(-2 * Math.PI * 700 / hz), b = 1 - Math.exp(-2 * Math.PI * 2600 / hz);
  for (const x of onda) { bajo += a * (x - bajo); medio += b * (x - medio); todo += x * x; grave += bajo * bajo; }
  const fuerza = Math.sqrt(todo / Math.max(1, onda.length));
  if (fuerza < 0.008) return { abre: 0, redonda: 0 };
  let agudo = 0, m = 0;
  for (const x of onda) { m += b * (x - m); agudo += (x - m) ** 2; }
  const g = grave / todo, s = agudo / todo;
  // Una «s» suena fuerte con la boca casi cerrada; una «o» y una «u» son casi todo graves.
  return { abre: Math.min(1, (fuerza / 0.16) ** 0.6) * (1 - 0.75 * Math.min(1, s * 1.6)), redonda: Math.max(0, Math.min(1, (g - 0.72) * 4)) };
}

/** Lo que hace la cara en cada momento. Abre deprisa y cierra más despacio, como una boca de verdad. */
export class Vida {
  private abre = 0; private redonda = 0; private proximo = 1.6; private cierra = -1; private viveza = 0;
  constructor(private readonly azar: () => number = Math.random) {}
  paso(t: number, dt: number, forma: { abre: number; redonda: number }): Gesto {
    const hacia = (de: number, a: number, sube: number, baja: number) => de + (a - de) * (1 - Math.exp(-dt / (a > de ? sube : baja)));
    this.abre = hacia(this.abre, forma.abre, 0.035, 0.07); this.redonda = hacia(this.redonda, forma.redonda, 0.06, 0.09);
    this.viveza = hacia(this.viveza, forma.abre > 0.05 ? 1 : 0, 0.4, 0.9);
    if (this.cierra < 0 && t >= this.proximo) this.cierra = t;
    const p = this.cierra < 0 ? 0 : (t - this.cierra) / 0.19;
    if (p >= 1) { this.cierra = -1; this.proximo = t + (this.azar() < 0.15 ? 0.25 : 1.8 + this.azar() * 3.2); }
    const v = 0.45 + 0.55 * this.viveza;
    return { abre: this.abre, redonda: this.redonda, parpado: p > 0 && p < 1 ? Math.sin(p * Math.PI) ** 0.6 : 0,
      giro: v * (0.014 * Math.sin(t * 0.83) + 0.009 * Math.sin(t * 1.9 + 1)), x: v * 0.006 * Math.sin(t * 0.61 + 2), y: 0.0025 * Math.sin(t * 1.5) + v * 0.004 * Math.sin(t * 2.3) - 0.004 * this.abre };
  }
}

const PUNTOS = `attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;
const PINTA = `precision highp float;
varying vec2 v; uniform sampler2D foto; uniform vec4 marco; uniform vec2 b0,b1,b2; uniform float hueco,barbilla,abre,redonda,parpado,giro,vaiven; uniform vec2 va; uniform vec4 ojo[2]; uniform vec2 tono[2];
float linea(float x){ vec2 a=b0,b=b1,c=b2; return a.y*(x-b.x)*(x-c.x)/((a.x-b.x)*(a.x-c.x))+b.y*(x-a.x)*(x-c.x)/((b.x-a.x)*(b.x-c.x))+c.y*(x-a.x)*(x-b.x)/((c.x-a.x)*(c.x-b.x)); }
void main(){
  vec2 p=marco.xy+v*marco.zw; float ancho=(b2.x-b0.x)*.5, cx=(b0.x+b2.x)*.5, alto=barbilla-b1.y;
  // La cabeza se mueve y los hombros no.
  float libre=1.-smoothstep(barbilla-.02,barbilla+.22,p.y); vec2 eje=vec2(cx,barbilla+.12), q=p-eje-va*libre*vaiven; float g=giro*libre*vaiven; q=mat2(cos(g),-sin(g),sin(g),cos(g))*q; p=q+eje;
  vec2 s=p;
  // Boca redonda: se estrecha alrededor.
  float cerca=exp(-pow((p.y-b1.y)/(alto*.55),2.))*(1.-smoothstep(ancho*.9,ancho*1.9,abs(p.x-cx))); s.x=cx+(p.x-cx)*(1.+.24*redonda*cerca);
  float u=(s.x-cx)/ancho, l=linea(clamp(s.x,b0.x-ancho*.3,b2.x+ancho*.3)), arco=pow(max(0.,1.-u*u),.62);
  bool yaAbierta=hueco>0.; float tam=yaAbierta?hueco:0., cae=yaAbierta?(abre-1.)*tam:abre;
  // Mandíbula: baja entera hasta la barbilla y se va apagando hacia el cuello y las mejillas.
  float sube=yaAbierta?0.:.16*cae*arco, bajaBorde=l+tam*arco+(cae-(yaAbierta?0.:.16*cae))*arco;
  float y=s.y; bool dentro=false;
  if(s.y<l-sube||(abs(u)>=1.&&s.y<l)){ float k=1.-smoothstep(0.,alto*.42,l-s.y); y=s.y+sube*k; if(y>l&&abs(u)<1.) y=l; }
  else if(!yaAbierta&&s.y<bajaBorde&&abs(u)<1.) dentro=true;
  else if(yaAbierta&&s.y<bajaBorde&&abs(u)<1.){ float d=max(.0001,bajaBorde-l), k=(s.y-l)/d; y=l+tam*arco*k; }
  else { float f=s.y; for(int i=0;i<5;i++){ float h=clamp((f-l-tam*arco)/alto,0.,2.), w=1.+h*1.15, r=clamp(1.-(s.x-cx)*(s.x-cx)/(ancho*ancho*w*w),0.,1.), m=mix(pow(r,.62),r*r*(3.-2.*r),smoothstep(0.,.45,h+max(0.,abs(s.x-cx)/ancho-.75)*2.))*(1.-smoothstep(.75,1.75,h))*(cae<0.?1.-.8*smoothstep(.15,.8,h):1.); f=s.y-(cae*(yaAbierta?1.:.84))*m; } y=max(f,l+tam*arco); }
  vec2 o=vec2(s.x,y);
  vec3 color=texture2D(foto,o).rgb;
  // El párpado de arriba baja: piel de justo encima del ojo y la pestaña en el borde.
  if(parpado>.01) for(int i=0;i<2;i++){ vec4 e=ojo[i]; float ax=(e.z-e.x)*.5, ex=(o.x-(e.x+e.z)*.5)/(ax*1.16), alt=e.w-e.y; if(abs(ex)<1.){
    float c=sqrt(1.-ex*ex), my=mix(e.y,e.w,.6), t=my-(my-e.y+alt*.10)*c, f=my+(e.w-my+alt*.07)*c, lid=mix(t,f,parpado), k=clamp((o.y-t)/max(.0001,f-t),0.,1.), fino=alt*.035;
    vec2 de=vec2((e.x+e.z)*.5+ex*ax*.8,t-alt*(.36-.10*k)); vec3 piel=(texture2D(foto,de).rgb*2.+texture2D(foto,de+vec2(ax*.18,-alt*.05)).rgb+texture2D(foto,de-vec2(ax*.18,alt*.05)).rgb)*.25; if(tono[i].x>0.) piel=mix(piel,texture2D(foto,tono[i]).rgb,.85); piel*=1.02-.16*abs(k-.45);
    float tapa=smoothstep(t-fino*2.,t+alt*.16,o.y)*(1.-smoothstep(lid-fino,lid,o.y)); color=mix(color,piel,tapa);
    float raya=exp(-pow((o.y-lid)/(alt*.055),2.))*smoothstep(0.,.35,c)*min(1.,parpado*3.); color=mix(color,piel*.22,raya*.9);
  } }
  if(dentro){
    float techo=l-sube, d=max(.0001,bajaBorde-techo), k=(s.y-techo)/d, px=.0016;
    vec3 fondo=mix(vec3(.20,.035,.035),vec3(.10,.012,.018),smoothstep(0.,.55,k));
    float lengua=smoothstep(1.,.62,length(vec2(u/.62,(s.y-bajaBorde)/max(.0001,d*.52)))); fondo=mix(fondo,vec3(.72,.27,.26)*(.75+.25*k),lengua);
    float filo=techo+min(d*.42,alto*.15)*(1.-.25*u*u); float diente=(1.-smoothstep(filo-px*1.5,filo+px,s.y))*(1.-smoothstep(.72,.9,abs(u))); fondo=mix(fondo,vec3(.90,.85,.79)*(.72+.24*smoothstep(0.,.3,k))*(1.-.28*u*u),diente*smoothstep(alto*.03,alto*.10,d));
    fondo*=mix(.55,1.,smoothstep(0.,.10,k)); 
    float borde=min(s.y-techo,bajaBorde-s.y); vec3 labio=texture2D(foto,vec2(s.x,l)).rgb; color=mix(labio*.8,fondo,smoothstep(0.,px*1.6,borde));
  }
  gl_FragColor=vec4(color,1.);
}`;

export interface Lienzo { dibuja(gesto: Gesto): void; cierra(): void }
/** Prepara el retrato en un lienzo. `mira`: el trozo que se ve, de 0 a 1 [x, y, ancho, alto]. */
export function lienzo(canvas: HTMLCanvasElement, foto: TexImageSource, r: Rasgos, mira: readonly [number, number, number, number] = [0, 0, 1, 1]): Lienzo {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error(txt("Este aparato no puede mover su cara. Sigue con la voz."));
  const programa = gl.createProgram()!;
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, PUNTOS], [gl.FRAGMENT_SHADER, PINTA]] as const) {
    const s = gl.createShader(tipo)!; gl.shaderSource(s, texto); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || txt("No se pudo preparar su cara."));
    gl.attachShader(programa, s);
  }
  gl.linkProgram(programa); gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(programa, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto);
  for (const [que, como] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, que, como);
  const u = (n: string) => gl.getUniformLocation(programa, n);
  gl.uniform4f(u("marco"), ...mira); r.boca.forEach((b, i) => gl.uniform2f(u(`b${i}`), b[0], b[1]));
  gl.uniform1f(u("hueco"), r.abierta ? r.abierta - r.boca[1][1] : 0); gl.uniform1f(u("barbilla"), r.barbilla); gl.uniform1f(u("vaiven"), r.vaiven ?? 1);
  gl.uniform4fv(u("ojo"), r.ojos.flatMap((o) => [...o])); gl.uniform2fv(u("tono"), (r.piel ?? [[0, 0], [0, 0]]).flatMap((o) => [...o]));
  const [abre, redonda, parpado, giro, va] = ["abre", "redonda", "parpado", "giro", "va"].map(u) as [WebGLUniformLocation, WebGLUniformLocation, WebGLUniformLocation, WebGLUniformLocation, WebGLUniformLocation];
  return {
    dibuja(g) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      // Una boca que ya sonríe abierta nunca se cierra del todo: enseñaría un pliegue.
      gl.uniform1f(abre, r.abierta ? 0.22 + r.abre * g.abre : r.abre * g.abre); gl.uniform1f(redonda, g.redonda * Math.min(1, g.abre * 2)); gl.uniform1f(parpado, g.parpado); gl.uniform1f(giro, g.giro); gl.uniform2f(va, g.x, g.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    cierra() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

/** Mueve un retrato con lo que se oye. `onda` deja el sonido de ahora en el papel que le dan y dice a cuánto va, o null si no hay nadie. */
export function anima(canvas: HTMLCanvasElement, foto: TexImageSource, rasgos: Rasgos, onda: (papel: Float32Array<ArrayBuffer>) => number | null): () => void {
  const cara = lienzo(canvas, foto, rasgos), vida = new Vida(), papel = new Float32Array(1024), quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cuadro = 0, antes = performance.now(), cerrada = false;
  const pinta = (ahora: number) => {
    if (cerrada) return;
    cuadro = requestAnimationFrame(pinta);
    if (ahora - antes < 30) return;
    const hz = onda(papel), gesto = vida.paso(ahora / 1000, Math.min(0.1, (ahora - antes) / 1000), hz ? formaDe(papel, hz) : { abre: 0, redonda: 0 }); antes = ahora;
    cara.dibuja(quieta ? { ...gesto, giro: 0, x: 0, y: 0 } : gesto);
  };
  pinta(antes + 40);
  return () => { if (cerrada) return; cerrada = true; cancelAnimationFrame(cuadro); cara.cierra(); };
}
/** Las medidas de un retrato a partir de seis toques: los dos ojos, las dos comisuras, entre los labios y la barbilla. */
export function mide([ojoA, ojoB, a, b, centro, barbilla]: readonly [Punto, Punto, Punto, Punto, Punto, Punto]): Rasgos & { ojos: [[number, number, number, number], [number, number, number, number]] } {
  const u = (v: number) => Math.min(1, Math.max(0, Math.round(v * 1e4) / 1e4)), [oi, od] = ojoA[0] <= ojoB[0] ? [ojoA, ojoB] : [ojoB, ojoA], [i, d] = a[0] <= b[0] ? [a, b] : [b, a];
  const entre = Math.max(0.04, od[0] - oi[0]), ojo = ([x, y]: Punto): [number, number, number, number] => [u(x - entre * 0.24), u(y - entre * 0.14), u(x + entre * 0.24), u(y + entre * 0.13)];
  const ancho = Math.max(0.02, d[0] - i[0]), medio = Math.min(d[0] - ancho * 0.2, Math.max(i[0] + ancho * 0.2, centro[0])), baja = Math.max(centro[1] + 0.03, barbilla[1]);
  return { boca: [[u(i[0]), u(i[1])], [u(medio), u(centro[1])], [u(d[0]), u(d[1])]], barbilla: u(baja), abre: u(Math.min(0.2, Math.max(0.005, (baja - centro[1]) * 0.34))), ojos: [ojo(oi), ojo(od)] };
}
