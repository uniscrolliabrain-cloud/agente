// OBSERVATORIO_V1 - cliente minimo del API desplegado para los informes del runtime.
// Credenciales solo por entorno (secretos de GitHub): AGNTIA_API_URL, AGNTIA_OBS_EMAIL,
// AGNTIA_OBS_PASSWORD. El usuario debe ser administrador de las empresas a observar.
export interface Company { tenantId: string; role: string; displayName: string }
export class RuntimeClient {
  private token = "";
  constructor(readonly base: string) {}
  static fromEnv(): RuntimeClient | null {
    const url = process.env.AGNTIA_API_URL?.trim();
    return url && process.env.AGNTIA_OBS_EMAIL && process.env.AGNTIA_OBS_PASSWORD ? new RuntimeClient(url.replace(/\/$/, "")) : null;
  }
  async login() {
    const r = await fetch(`${this.base}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: process.env.AGNTIA_OBS_EMAIL, password: process.env.AGNTIA_OBS_PASSWORD }) });
    if (!r.ok) throw Error(`login: HTTP ${r.status}`);
    this.token = ((await r.json()) as { token: string }).token;
  }
  async request(path: string, tenantId?: string, init: RequestInit = {}) {
    return fetch(`${this.base}${path}`, { ...init, redirect: "error", headers: { Authorization: `Bearer ${this.token}`,
      ...(tenantId ? { "X-Tenant-Id": tenantId } : {}), ...(init.body ? { "Content-Type": "application/json" } : {}), ...(init.headers as Record<string, string> ?? {}) } });
  }
  async json<T>(path: string, tenantId?: string, init?: RequestInit): Promise<T> {
    const r = await this.request(path, tenantId, init);
    if (!r.ok) throw Error(`${path}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json() as Promise<T>;
  }
  async text(path: string, tenantId?: string): Promise<string> {
    const r = await this.request(path, tenantId);
    if (!r.ok) throw Error(`${path}: HTTP ${r.status}`);
    return r.text();
  }
  async companies(): Promise<Company[]> {
    return (await this.json<{ companies?: Company[] }>("/api/auth/me")).companies ?? [];
  }
}
