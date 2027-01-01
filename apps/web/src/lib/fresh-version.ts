// VERSION_FRESCA_V1 - una pestaña abierta desde antes de publicar sigue con la app antigua: el servidor
// ya enseña cosas que ella no sabe pintar. Al volver a la app se comprueba y, si hay otra, se recarga.
export const entryOf = (html: string): string | null => /<script[^>]+type="module"[^>]+src="([^"]+)"/.exec(html)?.[1] ?? null;

/** No se recarga a mitad de una llamada, de una respuesta, con algo escrito ni con una foto o una ventanita de El Mundo abierta. */
const busy = () => Boolean(document.querySelector('.live-call, .voces[data-on], .cux-stream-row, [data-ink="live"], .jg-puesta, .jg-ventana[open]')) ||
  Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input:not([type=hidden], [type=checkbox], [type=radio])")).some((field) => field.value.trim() !== "");

export function keepFresh(): void {
  const running = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.getAttribute("src");
  if (!running) return;
  let checking = false, picking = false;
  // FOTO_SIN_RECARGA_V1 - elegir una foto saca de la app y vuelve: recargar justo entonces perdería lo elegido.
  document.addEventListener("click", (e) => { if (e.target instanceof HTMLInputElement && e.target.type === "file") picking = true; }, true);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || checking) return;
    if (picking) { picking = false; return; }
    if (busy()) return;
    checking = true;
    void fetch("/", { cache: "no-store" }).then((res) => (res.ok ? res.text() : "")).then((html) => {
      const latest = entryOf(html);
      if (latest && latest !== running && document.visibilityState === "visible" && !busy()) location.reload();
    }).catch(() => undefined).finally(() => { checking = false; });
  });
}
