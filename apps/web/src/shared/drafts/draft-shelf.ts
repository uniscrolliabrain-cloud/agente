// CHAT_DRAFT_SHELF_V1 - lo que se está escribiendo pertenece a su conversación.
// Vive solo en memoria y muere al cambiar de sesión: no se guarda texto privado en el
// navegador. Un valor escrito desde una conversación nunca aparece en otra.
type Listener = () => void;

export class DraftShelf<T> {
  private items = new Map<string, T>();
  private listeners = new Set<Listener>();
  private session: number | null = null;
  private readonly currentSession: () => number;
  constructor(currentSession: () => number) { this.currentSession = currentSession; }

  private fresh() {
    const now = this.currentSession();
    if (this.session !== now) { this.session = now; this.items.clear(); }
  }
  get(key: string): T | undefined { this.fresh(); return this.items.get(key); }
  set(key: string, value: T | undefined): void {
    this.fresh();
    if (value === undefined) this.items.delete(key);
    else this.items.set(key, value);
    for (const listener of [...this.listeners]) listener();
  }
  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
}
