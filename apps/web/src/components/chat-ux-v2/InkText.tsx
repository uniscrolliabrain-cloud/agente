// MOTION_V1 - texto del chat mientras se escribe: cada palabra es un nodo estable
// (clave por posición); al montarse, «asienta la tinta» por CSS (.ink-w). Las
// palabras ya visibles no se vuelven a animar.
export default function InkText({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return <>{parts.map((p, i) => (p && !/^\s+$/.test(p) ? <span className="ink-w" key={i}>{p}</span> : p))}</>;
}
