/** Native builds use an explicitly configured HTTPS API origin; web remains same-origin. */
export function apiUrl(path: string): string {
  if (!path.startsWith("/api/") || /[\\#\u0000-\u0020\u007f]/.test(path) ||
      new URL(path, "https://local.invalid").pathname !== path.split("?")[0]) {
    throw new Error("Ruta API inválida");
  }
  if (import.meta.env?.VITE_ANDROID_BUILD !== "true") return path;
  const raw = import.meta.env.VITE_ANDROID_API_ORIGIN;
  if (!raw) throw new Error("Origen API Android no configurado");
  const origin = new URL(raw);
  if (origin.protocol !== "https:" || origin.username || origin.password || origin.origin !== raw) {
    throw new Error("Origen API Android inválido");
  }
  return origin.origin + path;
}
