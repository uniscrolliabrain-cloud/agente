// Guarda en este aparato los dibujos a mano y la página de manga de cada persona. No salen de aquí si no los lleva a su Drive.
//
// TALLER_MANGA_V1 - cada clave empieza por la persona: en un aparato compartido nadie ve lo de otro.
let abierta: Promise<IDBDatabase> | null = null;
const abre = () => abierta ??= new Promise<IDBDatabase>((bien, mal) => {
  const r = indexedDB.open("agntia-manga", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("cosas"); };
  r.onsuccess = () => bien(r.result); r.onerror = () => { abierta = null; mal(r.error); };
});
const pide = async <T>(modo: IDBTransactionMode, que: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const t = (await abre()).transaction("cosas", modo), r = que(t.objectStore("cosas"));
  return new Promise((bien, mal) => { t.oncomplete = () => bien(r.result); t.onerror = t.onabort = () => mal(t.error); });
};
export interface MiDibujo { id: string; foto: Blob }
export const leeMisDibujos = async (yo: string): Promise<MiDibujo[]> => await pide<MiDibujo[] | undefined>("readonly", (s) => s.get(`${yo}/dibujos`)) ?? [];
export const guardaMisDibujos = (yo: string, d: MiDibujo[]) => pide("readwrite", (s) => s.put(d, `${yo}/dibujos`));
export const leePagina = <T>(yo: string) => pide<T | undefined>("readonly", (s) => s.get(`${yo}/pagina`));
export const guardaPagina = (yo: string, p: unknown) => pide("readwrite", (s) => s.put(p, `${yo}/pagina`));

/** Una imagen, sea de donde sea, a un tamaño que no llene el aparato. */
export async function encoge(foto: Blob, lado = 1400): Promise<Blob> {
  const m = await createImageBitmap(foto), k = Math.min(1, lado / Math.max(m.width, m.height)), l = document.createElement("canvas");
  l.width = Math.round(m.width * k); l.height = Math.round(m.height * k); l.getContext("2d")!.drawImage(m, 0, 0, l.width, l.height); m.close();
  return enBlob(l);
}
export const enBlob = (l: HTMLCanvasElement) => new Promise<Blob>((bien, mal) => l.toBlob((b) => b ? bien(b) : mal(new Error("No se ha podido guardar la imagen.")), "image/png"));
