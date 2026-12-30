// AGENCY_SOPS_V1 - recetas de la empresa (tenant `agntia`).
//
// Son recetas del runtime: las ejecuta el motor de tareas con pasos
// deterministas, pasos de modelo y pasos `calculate`/`capability`. El modelo
// redacta, clasifica y propone; nunca calcula dinero, no autoriza y no afirma
// que algo se envió, publicó o cobró. Todo lo que sale fuera queda como
// propuesta (`prepare_email`, `prepare_event`) para que lo apruebe el fundador.
//
// Las recetas se reparten por áreas en `clientes/agntia/sops/<area>.ts` y se
// reexportan aquí, que conserva los nombres exportados `agencySops` y `sops`.

import type { SOP } from "../../packages/domain/src/sop.ts";
import { captarSops } from "./sops/captar.ts";
import { venderSops } from "./sops/vender.ts";
import { legalSops } from "./sops/legal.ts";
import { entregarSops } from "./sops/entregar.ts";
import { dineroSops } from "./sops/dinero.ts";
import { dirigirSops } from "./sops/dirigir.ts";
import { jugarSops } from "./sops/jugar.ts";
import { gestoriaSops } from "./sops/gestoria.ts";
import { formacionSops } from "./sops/formacion.ts";
import { patrimonioSops } from "./sops/patrimonio.ts";

export const agencySops: SOP[] = [
  ...captarSops,
  ...venderSops,
  ...legalSops,
  ...entregarSops,
  ...dineroSops,
  ...dirigirSops,
  ...jugarSops,
  ...gestoriaSops,
  ...formacionSops,
  ...patrimonioSops,
];

export const sops = agencySops;
