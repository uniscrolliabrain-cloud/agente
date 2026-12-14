// OBSERVATION_COGNITION_OPTIONAL_V1 - una empresa o un despliegue puede no tener Cognition V2:
// entonces sus tablas no existen y la observacion debe seguir funcionando (secciones vacias),
// sin crear esquema. Se comprueba una vez por proceso y store.
import type { Store } from "../../db.ts";

const cache = new WeakMap<Store, Promise<boolean>>();
export function cognitionInstalled(db: Store): Promise<boolean> {
  let p = cache.get(db);
  if (!p) {
    p = db.rawQuery<{ ok: boolean }>(`SELECT to_regclass('cognition_v2_events') IS NOT NULL AND to_regclass('cognition_v2_chat_runs') IS NOT NULL AS ok`)
      .then((r) => r[0]?.ok === true).catch(() => false);
    // Si aun no esta instalado se vuelve a mirar la proxima vez (puede instalarse despues).
    void p.then((ok) => { if (!ok) cache.delete(db); });
    cache.set(db, p);
  }
  return p;
}
