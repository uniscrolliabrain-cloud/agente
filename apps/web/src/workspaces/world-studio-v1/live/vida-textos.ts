// Lo que se lee de la vida del juego, en el idioma de la app. Las reglas y lo guardado siguen en packages/domain/src/vida.ts, en español.
import * as es from "../../../../../../packages/domain/src/vida";
import { datosDe, txtForma } from "../../../i18n";

export const ACTIVIDADES = datosDe(es.ACTIVIDADES), CLUBS = datosDe(es.CLUBS), COSAS = datosDe(es.COSAS), DIAS_SEMANA = datosDe(es.DIAS_SEMANA), NOMBRE_NECESIDAD = datosDe(es.NOMBRE_NECESIDAD), PARADAS = datosDe(es.PARADAS), SITIOS_VIDA = datosDe(es.SITIOS_VIDA), SUENOS = datosDe(es.SUENOS), VECINOS_CIUDAD = datosDe(es.VECINOS_CIUDAD);
export const consejos: typeof es.consejos = (v) => datosDe(es.consejos(v));
export const impide: typeof es.impide = (...x) => { const t = es.impide(...x); return t && txtForma(t); };
