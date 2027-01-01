// PATRIMONIO_V1 - el grafo del patrimonio: el emblema en el centro y alrededor lo que hay. Tocar un nudo abre sus archivos.
import { FileText, Film, Hash, Image as ImageIcon, Lock, Music, Package, Share2, Users, type LucideIcon } from "lucide-react";
import { txt, txtN } from "../../i18n";
import { BrandMark } from "../../components/BrandMark";
import { cuantos, nudos, type Filtro, type Nudo, type Pieza } from "./modelo";

const DIBUJO: Record<Nudo["dibujo"], LucideIcon> = { imagenes: ImageIcon, videos: Film, audio: Music, documentos: FileText, otros: Package, etiqueta: Hash, compartido: Users };
const SITIO = [[15, 17], [85, 17], [15, 81], [85, 81], [13, 49], [87, 49]] as const;

export default function Grafo({ piezas, cargando, onAbrir }: { piezas: readonly Pieza[]; cargando: boolean; onAbrir: (f: Filtro) => void }) {
  const todos = nudos(piezas), compartidas = piezas.filter((p) => p.compartida).length;
  return (
    <section className="pt-grafo" aria-labelledby="pt-grafo-t">
      <header><h2 id="pt-grafo-t">{txt("Grafo de conocimiento")}</h2><p>{txt("Toca un nudo para ver sus archivos.")}</p></header>
      <div className="pt-red">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{todos.map((n, i) => { const [x, y] = SITIO[i]!, medio = (x + 50) / 2; return <path key={n.id} data-oro={i % 3 === 2 || undefined} d={`M${x} ${y}C${medio} ${y} ${medio} 49 50 49`} />; })}</svg>
        <div className="pt-centro"><span><BrandMark size={50} casa /></span><b>{txt("Patrimonio")}</b><small>{cargando ? txt("Abriendo…") : cuantos(piezas.length)}</small></div>
        {todos.map((n, i) => { const I = DIBUJO[n.dibujo], [x, y] = SITIO[i]!; return <button key={n.id} type="button" className="pt-nudo" data-oro={n.dibujo === "videos" || undefined} data-suave={n.dibujo === "etiqueta" || n.dibujo === "compartido" || undefined} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => onAbrir(n.filtro)}><span><I size={21} aria-hidden="true" /></span><b>{n.nombre}</b><small>{n.cuantos}</small></button>; })}
      </div>
      <footer><span><Share2 size={16} aria-hidden="true" />{cuantos(piezas.length)}</span><span><Lock size={16} aria-hidden="true" />{compartidas ? txtN(compartidas, "{n} de Drive compartido", "{n} de Drive compartidos") : txt("Tu Drive es privado")}</span></footer>
    </section>
  );
}
