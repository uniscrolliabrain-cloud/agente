// La portada de elmundodesol.agntiapro.com: una página de manga de noche con la entrada a El Mundo.
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { txt } from "../i18n";
import { entraEnElMundo } from "./puerta";
import sol from "../dj/img/portada.webp";
import platos from "../dj/img/platos.webp";
import juega from "../juego/img/cursos/velocidad-200.webp";
import crea from "../juego/img/cursos/de-tu-mundo-a-roblox.webp";
import dibuja from "../juego/img/manga/portada.webp";
import piensa from "../juego/img/muro/ajedrez/picados.webp";
import maya from "../juego/img/maya.webp";
import gonzo from "../juego/img/gonzo.webp";
import "./portada-sol.css";

const LETRAS = "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Manrope:wght@500;700;800&display=swap";
const VINETAS = [
  { id: "juega", foto: juega, titulo: txt("Juega"), texto: txt("Un mundo abierto con coches, motos y misiones. Solo o con tu gente.") },
  { id: "dibuja", foto: dibuja, titulo: txt("Dibuja"), texto: txt("Tu manga, viñeta a viñeta. Manchar la mesa es opcional.") },
  { id: "pincha", foto: platos, titulo: txt("Pincha"), texto: txt("Una mesa de DJ y un curso para aprender a usarla.") },
  { id: "crea", foto: crea, titulo: txt("Crea"), texto: txt("27 cursos para hacer tus propios juegos y llevarlos a Roblox.") },
  { id: "piensa", foto: piensa, titulo: txt("Piensa"), texto: txt("Ajedrez, ciencias y francés. Duele menos de lo que parece.") },
] as const;

function Entrada() {
  const [quien, setQuien] = useState(""), [clave, setClave] = useState(""), [ver, setVer] = useState(false), [fallo, setFallo] = useState(""), [va, setVa] = useState(false);
  const entra = async (e: FormEvent) => {
    e.preventDefault(); if (va) return;
    if (!quien.trim() || !clave) { setFallo(txt("Escribe tu dirección y tu contraseña.")); return; }
    setVa(true); setFallo("");
    try { await entraEnElMundo(quien, clave); } catch (x) { setFallo(x instanceof Error && x.message ? x.message : txt("No se ha podido entrar. Inténtalo de nuevo.")); setVa(false); }
  };
  return (
    <form className="sol-entrada" id="entrar" onSubmit={(e) => void entra(e)} noValidate>
      <label htmlFor="sol-quien">{txt("Tu dirección")}</label>
      <input id="sol-quien" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="nombre@agntiapro.com" value={quien} onChange={(e) => setQuien(e.target.value)} />
      <label htmlFor="sol-clave">{txt("Contraseña")}</label>
      <div className="sol-clave">
        <input id="sol-clave" type={ver ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={clave} onChange={(e) => setClave(e.target.value)} />
        <button type="button" aria-pressed={ver} aria-label={ver ? txt("Ocultar contraseña") : txt("Mostrar contraseña")} onClick={() => setVer(!ver)}>{ver ? <EyeOff size={20} /> : <Eye size={20} />}</button>
      </div>
      {fallo && <p className="sol-fallo" role="alert">{fallo}</p>}
      <button type="submit" className="sol-boton" disabled={va}>{va ? txt("Entrando…") : txt("Entrar")}{!va && <ArrowRight size={22} aria-hidden="true" />}</button>
      <p className="sol-nota">{txt("Es tu cuenta de AgntiaPro. ¿Entras con Google?")} <a href="https://app.agntiapro.com/?acceso=1">{txt("Por la web de siempre")}</a></p>
    </form>
  );
}

export default function PortadaSol() {
  useEffect(() => {
    if (document.querySelector(`link[href="${LETRAS}"]`)) return;
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: LETRAS }));
  }, []);
  return (
    <div className="sol">
      <header className="sol-alto">
        <div className="sol-foto"><img src={sol} alt="" width={1080} height={720} fetchPriority="high" /><i aria-hidden="true" /></div>
        <div className="sol-dice">
          <h1><small>{txt("El Mundo de")}</small> Sol</h1>
          <p>{txt("Juegos, manga, música y dos que no duermen nunca: Maya y Gonzo.")}</p>
          <Entrada />
        </div>
      </header>
      <main>
        <section className="sol-pagina" aria-label={txt("Qué hay dentro")}>
          {VINETAS.map((v) => <article key={v.id} data-v={v.id}><img src={v.foto} alt="" loading="lazy" /><div><h2>{v.titulo}</h2><p>{v.texto}</p></div></article>)}
        </section>
        <section className="sol-dos" aria-label="Maya · Gonzo">
          <figure data-q="maya"><img src={maya} alt="" loading="lazy" width={900} height={900} /><figcaption><b>Maya</b>{txt("Te echa un cable con el cole. No te hace los deberes: ya lo han intentado.")}</figcaption></figure>
          <figure data-q="gonzo"><img src={gonzo} alt="" loading="lazy" width={900} height={900} /><figcaption><b>Gonzo</b>{txt("Te enseña a hacer juegos. Si algo explota, dice que era parte del plan.")}</figcaption></figure>
        </section>
      </main>
      <footer className="sol-pie">
        <a className="sol-boton" href="#entrar" onClick={() => window.setTimeout(() => document.getElementById("sol-quien")?.focus({ preventScroll: true }), 400)}>{txt("Entrar")}<ArrowRight size={22} aria-hidden="true" /></a>
        <p>{txt("Solo se entra con cuenta.")} <a href="/legal#aviso-legal">{txt("Aviso legal")}</a> <a href="/legal#privacidad">{txt("Privacidad")}</a></p>
      </footer>
    </div>
  );
}
