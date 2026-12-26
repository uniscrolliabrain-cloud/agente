// GONZO_CHAT_V1 - aplica lo que decide studio-chat.ts sobre las conversaciones y el chat de siempre.
import { useCallback, useEffect, useRef, useState } from "react";
import { GONZO, GONZO_ID, isGonzo, remembering, step, type Memory } from "./studio-chat";

interface Options {
  /** Empresa y persona: cada una recuerda su conversación con Gonzo. */
  scope: string | null;
  studio: boolean;
  chatVisible: boolean;
  threads: {
    loaded: boolean; activeId: string | null;
    threads: readonly { id: string; title: string; messageCount: number }[];
    select(id: string): void;
    createNew(title?: string): Promise<{ id: string } | null>;
  };
  chat: { ready: boolean; busy: boolean; personaId?: string; confirmedPersonaId?: string; setPersonaId(id: string | undefined): void };
  onOpen(): void;
  onClose(): void;
}
const key = (scope: string) => `agntia.gonzo-chat:${scope}`;
const read = (scope: string | null) => { try { return scope ? localStorage.getItem(key(scope)) : null; } catch { return null; } };

export function useStudioChat({ scope, studio, chatVisible, threads, chat, onOpen, onClose }: Options) {
  const memory = useRef<{ scope: string | null; value: Memory }>({ scope: null, value: remembering(null) });
  /** Crear una conversación tarda; si falla no se insiste hasta volver a entrar. */
  const creating = useRef(false);
  const failed = useRef(false);
  const [, again] = useState(0);
  useEffect(() => { failed.current = false; }, [studio, chatVisible, scope]);

  useEffect(() => {
    if (!scope) return;
    if (memory.current.scope !== scope) memory.current = { scope, value: remembering(read(scope)) };
    const previous = memory.current.value;
    const { memory: next, act } = step(previous, {
      studio, chatVisible, settled: threads.loaded && !creating.current && !failed.current, busy: chat.busy, ready: chat.ready,
      activeId: threads.activeId, threads: threads.threads, persona: chat.personaId, confirmed: chat.confirmedPersonaId,
    });
    const save = (value: Memory) => {
      memory.current.value = value;
      if (value.own !== previous.own) try { if (value.own) localStorage.setItem(key(scope), value.own); else localStorage.removeItem(key(scope)); } catch { /* sin almacenamiento se reconoce por el título */ }
    };
    save(next);
    if (!act) return;
    if (act.do === "select") threads.select(act.id);
    else if (act.do === "persona") chat.setPersonaId(GONZO_ID);
    else if (act.do === "open") onOpen();
    else if (act.do === "close") onClose();
    else {
      creating.current = true;
      void threads.createNew(act.own ? GONZO : undefined).then((thread) => {
        if (!thread) failed.current = true;
        else if (act.own && memory.current.scope === scope) save({ ...memory.current.value, own: thread.id });
      }).finally(() => { creating.current = false; again((n) => n + 1); });
    }
  });

  return {
    /** Llamar antes de llevar a la persona desde Gaming a una conversación concreta. */
    keep: useCallback(() => { if (memory.current.value.was.studio) memory.current.value.keep = true; }, []),
    /** Nombre de quien atiende el botón y el chat; nulo: LAIA, como siempre. */
    button: studio || (chatVisible && isGonzo(chat.personaId)) ? GONZO : null,
    who: isGonzo(chat.personaId) || (studio && !chat.ready) ? GONZO : null,
  };
}
