// Call only from an explicit user interaction. No automatic upload or recording.
export function pickLocalFile(kind: "document" | "photo"): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = kind === "photo" ? "image/*" : "application/pdf,image/*,text/plain";
    if (kind === "photo") input.setAttribute("capture", "environment");
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.click();
  });
}

export async function requestMicrophone(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("Micrófono no disponible");
  return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
}

export function releaseMicrophone(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}
