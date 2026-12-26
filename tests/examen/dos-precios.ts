// EXAMEN_MEMORIA_V1 - el caso de Sol: 1.480 en un chat y 1.650 en otro.
import { mundo } from "./mundo.ts";

export const precio = () => mundo((input) => {
  const said = input.context!.map((c) => c.body).join(" ");
  if (/1\.650/.test(said) && !/1\.480/.test(said)) return { title: "Presupuesto de Sol", body: "El presupuesto de Sol es ahora de 1.650 euros.",
    changes: (input.known ?? []).filter((k) => /1\.480/.test(k.body)).map((k) => ({ note: k.n, relation: "sustituye" })) };
  return /1\.480/.test(said) ? { title: "Presupuesto de Sol", body: "El presupuesto de Sol es de 1.480 euros.", family: "decision" } : null;
});
export const dos = async () => {
  const m = await precio();
  await m.di("El presupuesto de Sol es de 1.480 euros", "lunes"); await m.reposo();
  await m.di("Al final el presupuesto de Sol lo dejamos en 1.650", "jueves"); await m.reposo();
  return m;
};
