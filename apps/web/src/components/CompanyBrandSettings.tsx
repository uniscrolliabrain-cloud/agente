// Permite al propietario editar la marca de su empresa desde Ajustes.
import { useState, type FormEvent } from "react";
import { brandImage, useBrand } from "../lib/company-brand";

async function pngPayload(file: File): Promise<string> {
  if (file.type !== "image/png" || file.size > 128 * 1024) throw Error("Elige un PNG de hasta 128 KiB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return window.btoa(binary);
}

export default function CompanyBrandSettings({ initialName }: { initialName: string }) {
  const state = useBrand();
  const brand = state?.brand;
  const [name, setName] = useState(brand?.name ?? initialName);
  const [entryText, setEntryText] = useState(brand?.entryText ?? "");
  const [primary, setPrimary] = useState(brand?.primary ?? "#6550dd");
  const [secondary, setSecondary] = useState(brand?.secondary ?? "#9b6816");
  const [logo, setLogo] = useState(brand?.logo ?? null);
  const [icon, setIcon] = useState(brand?.icon ?? null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const choose = async (file: File | undefined, update: (value: string | null) => void) => {
    if (!file) return;
    setMessage("");
    try { update(await pngPayload(file)); }
    catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo leer la imagen."); }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!state || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await state.save({ expectedVersion: brand?.version ?? 0, name, entryText, primary, secondary, logo, icon });
      setMessage("Marca guardada.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo guardar la marca.");
    } finally { setBusy(false); }
  };
  return <form className="aj-body company-brand-form" onSubmit={submit}>
    <label>Nombre de la aplicación <input required maxLength={80} value={name} onChange={event => setName(event.target.value)} /></label>
    <label>Texto de entrada <textarea rows={3} maxLength={220} value={entryText} onChange={event => setEntryText(event.target.value)} /></label>
    <div className="company-brand-inputs">
      <label>Color principal <input type="color" value={primary} onChange={event => setPrimary(event.target.value)} /></label>
      <label>Color secundario <input type="color" value={secondary} onChange={event => setSecondary(event.target.value)} /></label>
    </div>
    <div className="company-brand-inputs">
      {([[ "Logo", logo, setLogo ], [ "Icono", icon, setIcon ]] as const).map(([label, image, setImage]) =>
        <div key={label} className="company-brand-file">
          <label>{label} PNG <input type="file" accept="image/png" onChange={event => void choose(event.target.files?.[0], setImage)} /></label>
          {image && <>
            <img className="company-brand-image" width={52} height={52} src={brandImage(image)} alt={label} />
            <button type="button" onClick={() => setImage(null)}>Quitar {label.toLowerCase()}</button>
          </>}
        </div>)}
    </div>
    <button type="submit" disabled={busy}>{busy ? "Guardando…" : "Guardar marca"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
