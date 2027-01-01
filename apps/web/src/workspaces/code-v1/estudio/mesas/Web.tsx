// ESTUDIO_V1 - webs por bloques: se arrastran, se ven al momento y salen en un solo archivo.
import { txt } from "../../../../i18n";
import { useEffect, useMemo, useState } from "react";
import { Download, Image, MessageSquare } from "lucide-react";
import { paginaWeb } from "../../../../../../../packages/domain/src/estudio/paginas";
import type { Bloque, TipoBloque } from "../../../../../../../packages/domain/src/estudio/tipos";
import fraunces from "../../../../components/login-v3/fonts/fraunces-latin.woff2?url";
import manrope from "../../../../components/login-v3/fonts/manrope-latin.woff2?url";
import { baja } from "../api";
import { Ordena } from "../Ordena";
import { Accion, Campo, Colores, Elegir, Opciones, type Mesa } from "../piezas";

const TIPOS: [TipoBloque, string][] = [["portada", txt("Portada")], ["texto", txt("Texto")], ["imagen", txt("Imagen")], ["tarjetas", txt("Tarjetas")], ["boton", txt("Botón")], ["contacto", txt("Contacto")], ["pie", txt("Pie")]];
export default function Web({ d, e }: Mesa<"web">) {
  const [cual, setCual] = useState<string | null>(d.bloques[0]?.id ?? null), [pide, setPide] = useState(false), [dentro, setDentro] = useState<Record<string, string>>({}), b = d.bloques.find((x) => x.id === cual), clave = [...new Set(d.bloques.flatMap((x) => x.medio ? [x.medio] : []))].join(",");
  useEffect(() => { let fin = false; for (const id of clave ? clave.split(",") : []) void baja(id).then((f) => { const l = new FileReader(); l.onload = () => { if (!fin) setDentro((v) => ({ ...v, [id]: String(l.result) })); }; l.readAsDataURL(f); }, () => undefined); return () => { fin = true; }; }, [clave]);
  const [letra, setLetra] = useState<string>(); useEffect(() => { let fin = false; void fetch(d.letra === "Fraunces" ? fraunces : manrope).then((r) => r.blob()).then((f) => { const l = new FileReader(); l.onload = () => { if (!fin) setLetra(String(l.result)); }; l.readAsDataURL(f); }, () => undefined); return () => { fin = true; }; }, [d.letra]);
  const html = useMemo(() => paginaWeb(d, (id) => dentro[id], letra), [d, dentro, letra]), cambia = (a: Partial<Bloque>) => void e.mando("cambiar", { id: cual, ...a }), tarjeta = (i: number, a: object) => b && cambia({ tarjetas: b.tarjetas.map((t, k) => k === i ? { ...t, ...a } : t) });
  return <div className="agest-mesa"><div className="agest-ver"><iframe title={txt("Vista previa de la web")} sandbox="" srcDoc={html}/></div>
  <div className="agest-mandos"><div className="agest-botones"><Accion main si onClick={() => void e.mando("exportar")}><Download size={16}/>{txt("Exportar HTML")}</Accion></div>
    <Ordena que={txt("Bloques")} lista={d.bloques.map((x) => ({ id: x.id, texto: `${TIPOS.find(([k]) => k === x.tipo)![1]}${x.titulo ? ` · ${x.titulo}` : ""}` }))} elegido={cual} elige={setCual} mueve={(id, puesto) => void e.mando("mover", { id, puesto })} quita={(id) => void e.mando("quitar", { id })}/>
    <div className="agest-opciones" role="group" aria-label={txt("Añadir bloque")}><span>{txt("Añadir")}</span>{TIPOS.map(([tipo, n]) => <button key={tipo} type="button" onClick={() => void e.mando("bloque", { tipo, titulo: tipo === "pie" || tipo === "boton" ? "" : n }).then((r) => { if (r) setCual((r.proyecto.datos as typeof d).bloques.at(-1)!.id); })}>{n}</button>)}</div>
    {b && <div className="agest-caja"><b>{TIPOS.find(([k]) => k === b.tipo)![1]}</b><Campo que={txt("Título")} valor={b.titulo} guarda={(titulo) => cambia({ titulo })}/><Campo que={txt("Texto")} valor={b.texto} area={3} largo={6000} guarda={(texto) => cambia({ texto })}/>{b.tipo === "tarjetas" && b.tarjetas.map((t, i) => <div key={i} className="agest-reglas"><Campo que={txt("Tarjeta {valor}", { valor: i + 1 })} valor={t.titulo} largo={120} guarda={(titulo) => tarjeta(i, { titulo })}/><Campo que={txt("Qué dice")} valor={t.texto} largo={800} guarda={(texto) => tarjeta(i, { texto })}/></div>)}
      {b.tipo !== "tarjetas" && b.tipo !== "pie" && <div className="agest-reglas"><Campo que={txt("Botón")} valor={b.boton} largo={60} guarda={(boton) => cambia({ boton })}/><Campo que={txt("A dónde lleva")} valor={b.enlace} largo={500} pista="https://…" guarda={(enlace) => cambia({ enlace })}/></div>}
      {b.tipo !== "tarjetas" && b.tipo !== "pie" && <div className="agest-botones"><button type="button" onClick={() => setPide(true)}><Image size={16}/>{b.medio ? txt("Cambiar foto") : txt("Poner foto")}</button>{b.medio && <button type="button" onClick={() => cambia({ medio: null })}>{txt("Quitar foto")}</button>}</div>}</div>}
    <div className="agest-caja"><b>{txt("Estilo")}</b><Campo que={txt("Nombre de la página")} valor={d.titulo} largo={120} guarda={(titulo) => void e.mando("estilo", { titulo })}/><Colores que={txt("Color")} valor={d.color} e={e} elige={(color) => void e.mando("estilo", { color })}/><Colores que={txt("Fondo")} valor={d.fondo} e={e} elige={(fondo) => void e.mando("estilo", { fondo })}/><Opciones que={txt("Letra")} valor={d.letra} hay={[[txt("Manrope"), txt("Moderna")], ["Fraunces", txt("Clásica")]]} elige={(letra) => void e.mando("estilo", { letra })}/></div>
    <p className="agest-nota"><MessageSquare size={14}/>{" "}{txt("Para que la cambie la IA, pídeselo en el chat de arriba. Por ejemplo: «hazla para una peluquería».")}</p></div>
  {pide && <Elegir tipo="imagen" e={e} cierra={() => setPide(false)} elige={(m) => { setPide(false); cambia({ medio: m.id }); }}/>}</div>;
}
