// Las herramientas y los modelos del Estudio con su nombre en el idioma de la persona. Los id y los precios no se tocan.
import { local, txt, txtDato } from "../../../i18n";
import { ARREGLOS_IA as arreglos, CINE_IA as cine, MUNECOS_IA as munecos } from "../../../../../../packages/domain/src/estudio/nano";
import { HERRAMIENTAS as herramientas } from "../../../../../../packages/domain/src/estudio/tipos";

const dice = <T extends { nombre: string; que: string }>(lista: readonly T[]): readonly T[] => lista.map((x) => ({ ...x, nombre: txtDato(x.nombre), que: txtDato(x.que) }));
export const HERRAMIENTAS = dice(herramientas), MUNECOS_IA = dice(munecos), ARREGLOS_IA = dice(arreglos), CINE_IA = dice(cine);
export const centimos = (usd: number) => txt("{n} cént. de dólar", { n: (usd * 100).toLocaleString(local(), { maximumFractionDigits: 1 }) });
