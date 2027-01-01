// El curso de DJ en el idioma de la persona. Las clases, sus id y las órdenes de la mesa son las mismas; cambia lo que se lee y se oye.
import { datosDe } from "../i18n";
import { CURSO_DJ as curso, type Clase, type Parte } from "../../../../packages/domain/src/dj/curso";

export type { Clase } from "../../../../packages/domain/src/dj/curso";
export const CURSO_DJ: readonly Parte[] = datosDe(curso as Parte[]);
export const CLASES: readonly Clase[] = CURSO_DJ.flatMap((p) => p.clases);
export const sigueClase = (hechas: readonly string[]): Clase | undefined => CLASES.find((x) => !hechas.includes(x.id));
