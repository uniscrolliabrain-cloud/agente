// Clon inicial de Agntia. No activar procedimientos comerciales hasta adaptación y pruebas.
import { agencySops } from "../agntia/sops.ts";
import type { SOP } from "../../packages/domain/src/sop.ts";
export const sops: SOP[] = agencySops.map(sop => ({ ...sop, active: false }));
