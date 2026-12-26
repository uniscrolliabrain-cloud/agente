// GRAN_MUNDO_V2 - salas de dos jugadores: solo pasan recados pequeña (voz por WebRTC, estado del muñeco,
// lo que dice un personaje con IA). El audio de la voz no pasa por aquí: va cifrado de un navegador a otro.
// Todo vive en la memoria del proceso y caduca solo si nadie está en la sala. Sin datos personales.
export interface RoomMessage { n: number; de: string; tipo: string; datos: unknown; at: number }
export interface RoomView { mensajes: RoomMessage[]; presentes: string[] }
interface Room { msgs: RoomMessage[]; next: number; seen: Map<string, number> }

export class GameRooms {
  private readonly rooms = new Map<string, Room>();
  constructor(private readonly now: () => number = Date.now, private readonly ttlMs = 45_000, private readonly maxRooms = 120, private readonly maxMsgs = 240) {}

  /** Tira las salas donde nadie entró ni preguntó en `ttlMs`. */
  private sweep(): void {
    const now = this.now();
    for (const [key, room] of this.rooms) {
      const last = room.seen.size ? Math.max(...room.seen.values()) : 0;
      if (now - last > this.ttlMs) this.rooms.delete(key);
    }
  }
  private room(key: string): Room {
    this.sweep();
    let room = this.rooms.get(key);
    if (!room) {
      while (this.rooms.size >= this.maxRooms) { const oldest = this.rooms.keys().next().value; if (oldest === undefined) break; this.rooms.delete(oldest); }
      room = { msgs: [], next: 1, seen: new Map() };
      this.rooms.set(key, room);
    }
    return room;
  }
  /** Deja un recado y devuelve su número, siempre creciente dentro de la sala. */
  post(key: string, de: string, tipo: string, datos: unknown): number {
    const room = this.room(key), at = this.now(), msg: RoomMessage = { n: room.next++, de, tipo, datos, at };
    room.msgs.push(msg);
    if (room.msgs.length > this.maxMsgs) room.msgs.splice(0, room.msgs.length - this.maxMsgs);
    room.seen.set(de, at);
    return msg.n;
  }
  /** Recados posteriores a `desde` y quién ha dado señales de vida hace poco. */
  since(key: string, de: string, desde: number): RoomView {
    const room = this.rooms.get(key);
    if (!room) return { mensajes: [], presentes: [] };
    const now = this.now(), cutoff = now - this.ttlMs;
    room.seen.set(de, now);
    for (const [who, at] of room.seen) if (at < cutoff) room.seen.delete(who);
    return { mensajes: room.msgs.filter((m) => m.n > desde), presentes: [...room.seen.keys()] };
  }
}
