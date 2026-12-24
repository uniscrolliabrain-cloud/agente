// FAMILIA_V1 - cuando LAIA dice «Feliz Navidad» pasa el trineo, crece el árbol y se asoma Papá Noel.
import noel from "./navidad/papa-noel.webp";
import tree from "./navidad/arbol.webp";
import gift from "./navidad/regalo.webp";
import deer from "./navidad/reno.webp";
import sled from "./navidad/trineo.webp";
export { gift };
/** Se cargan mientras el regalo está cerrado, para que aparezcan justo a tiempo. */
export const preloadChristmas = () => { for (const src of [noel, tree, deer, sled]) new Image().src = src; };

export default function Christmas() {
  return (
    <div className="fam-xmas" aria-hidden="true">
      <div className="fam-sleigh">
        <img src={deer} alt="" /><img src={deer} alt="" />
        <span><img src={sled} alt="" /><img src={noel} alt="" /><img src={gift} alt="" /></span>
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${70 + i * 8}%`, top: `${38 + (i * 37) % 44}%`, animationDelay: `${(i * 90) % 700}ms` }} />)}
      </div>
      <img className="fam-tree" src={tree} alt="" /><img className="fam-noel" src={noel} alt="" />
    </div>
  );
}
