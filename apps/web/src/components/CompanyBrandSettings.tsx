// Permite al propietario editar la marca de su empresa desde Ajustes.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { txt } from "../i18n";
import { ImagePlus, X } from "lucide-react";
import { brandImage, useBrand } from "../lib/company-brand";

const MAX_BYTES = 128 * 1024;
/** Cualquier foto del móvil vale: se achica aquí hasta que cabe y se guarda como PNG. */
async function pngPayload(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw Error(txt("No se pudo abrir esa imagen. Prueba con otra.")); });
    const width = image.naturalWidth || 512, height = image.naturalHeight || 512;
    for (let side = Math.min(512, Math.max(width, height)); side >= 32; side = Math.floor(side * .75)) {
      const canvas = document.createElement("canvas"), scale = side / Math.max(width, height);
      canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL("image/png").split(",")[1] ?? "";
      if (encoded.length * 3 / 4 <= MAX_BYTES) return encoded;
    }
    throw Error(txt("Esa imagen pesa demasiado. Prueba con otra."));
  } finally { URL.revokeObjectURL(url); }
}

function Picture({ label, hint, image, onChange, onError }: { label: string; hint: string; image: string | null; onChange: (value: string | null) => void; onError: (message: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const choose = async (file: File | undefined) => {
    if (!file) return;
    onError("");
    try { onChange(await pngPayload(file)); } catch (error) { onError(error instanceof Error ? error.message : txt("No se pudo leer la imagen.")); }
    if (input.current) input.current.value = "";
  };
  return (
    <div className="company-brand-file">
      <input ref={input} type="file" accept="image/*" hidden aria-label={txt("Archivo de {archivo}", { archivo: label.toLowerCase() })} onChange={(event) => void choose(event.target.files?.[0])} />
      <button type="button" className="company-brand-pick" aria-label={image ? txt("Cambiar {archivo}", { archivo: label.toLowerCase() }) : txt("Elegir {archivo}", { archivo: label.toLowerCase() })} onClick={() => input.current?.click()}>
        {image ? <img src={brandImage(image)} alt="" /> : <ImagePlus size={24} aria-hidden="true" />}
      </button>
      <div><b>{label}</b><small>{hint}</small></div>
      {image && <button type="button" className="aj-icon" aria-label={txt("Quitar {archivo}", { archivo: label.toLowerCase() })} onClick={() => onChange(null)}><X size={18} aria-hidden="true" /></button>}
    </div>
  );
}

export default function CompanyBrandSettings({ initialName }: { initialName: string }) {
  const state = useBrand(), brand = state?.brand;
  const [name, setName] = useState(brand?.name ?? initialName), [entryText, setEntryText] = useState(brand?.entryText ?? "");
  const [primary, setPrimary] = useState(brand?.primary ?? "#6550dd"), [secondary, setSecondary] = useState(brand?.secondary ?? "#9b6816");
  const [logo, setLogo] = useState(brand?.logo ?? null), [icon, setIcon] = useState(brand?.icon ?? null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null), [busy, setBusy] = useState(false), [leaving, setLeaving] = useState(false);
  // La marca puede llegar con la pantalla ya abierta.
  useEffect(() => {
    if (!brand) return;
    setName(brand.name); setEntryText(brand.entryText); setPrimary(brand.primary); setSecondary(brand.secondary); setLogo(brand.logo); setIcon(brand.icon);
  }, [brand]);
  const fail = (text: string) => setMessage(text ? { text, ok: false } : null);
  const run = async (work: () => Promise<void>, done: string) => {
    if (!state || busy) return;
    setBusy(true); setMessage(null);
    try { await work(); setMessage({ text: done, ok: true }); setLeaving(false); }
    catch (error) { fail(error instanceof Error ? error.message : txt("No se pudo guardar la marca.")); }
    finally { setBusy(false); }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => state!.save({ expectedVersion: brand?.version ?? 0, name, entryText, primary, secondary, logo, icon }), txt("Marca guardada."));
  };
  const reset = () => run(async () => {
    await state!.reset(brand!.version);
    setName(initialName); setEntryText(""); setPrimary("#6550dd"); setSecondary("#9b6816"); setLogo(null); setIcon(null);
  }, txt("Has vuelto a la marca de AgntiaPro."));
  const color = (label: string, value: string, set: (value: string) => void) => (
    <label className="company-brand-color"><input type="color" value={value} onChange={(event) => set(event.target.value)} /><span>{label}</span></label>
  );
  const picture = logo ?? icon;
  return (
    <form className="aj-body" onSubmit={submit}>
      <div className="company-brand-preview" aria-hidden="true" style={{ borderColor: primary }}>
        {picture ? <img src={brandImage(picture)} alt="" /> : <i style={{ background: primary }}>{name.trim()[0]?.toUpperCase()}</i>}
        <div><b>{name || txt("Tu empresa")}</b><small style={{ color: secondary }}>{entryText || txt("Así se verá tu marca")}</small></div>
      </div>
      <label className="aj-field"><span>{txt("Nombre de la aplicación")}</span><input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="aj-field"><span>{txt("Texto de entrada")}</span><input maxLength={220} value={entryText} placeholder={txt("La frase que se lee al entrar")} onChange={(event) => setEntryText(event.target.value)} /></label>
      <div className="company-brand-colors">{color(txt("Color principal"), primary, setPrimary)}{color(txt("Color secundario"), secondary, setSecondary)}</div>
      <Picture label={txt("Logo")} hint={txt("Se ve dentro de la app")} image={logo} onChange={setLogo} onError={fail} />
      <Picture label={txt("Icono")} hint={txt("Se ve en la pestaña")} image={icon} onChange={setIcon} onError={fail} />
      {message && <p className="aj-message" data-ok={message.ok} role="status">{message.text}</p>}
      <button type="submit" className="aj-primary" disabled={busy}>{busy ? txt("Un momento…") : txt("Guardar marca")}</button>
      {brand && (leaving
        ? <button type="button" className="aj-secondary" disabled={busy} onClick={() => void reset()}>{txt("Sí, quitar mi marca")}</button>
        : <button type="button" className="aj-link" onClick={() => setLeaving(true)}>{txt("Volver a la marca de AgntiaPro")}</button>)}
    </form>
  );
}
