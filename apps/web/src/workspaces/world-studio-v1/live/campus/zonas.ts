// CAMPUS_V1 - qué función levanta cada zona. Las que no están en el plano son los paseos con sus árboles.
import type { Obra } from "./taller";
import { anfiteatro, caballos, calistenia, deporte, granja, huerto, jardines, mirador, paseo, picnic } from "./zonas-aire";
import { aves, dinosaurios, dragones, safari } from "./zonas-criaturas";
import { entrada, patioEstanque, patioFuente, plaza, principal, torre } from "./zonas-centro";
import { auditorio, biblioteca, comedor, facultades, ferias } from "./zonas-estudio";
export const OBRAS: Record<string, (o: Obra) => void> = {
  entrada, plaza, torre, principal, estanque: patioEstanque, fuente: patioFuente, biblioteca, auditorio, ferias, comedor, ...facultades,
  jardines, mirador, anfiteatro, deporte, calistenia, picnic, huerto, granja, caballos, dinosaurios, dragones, safari, aves, "paseo-norte": (o) => paseo(o, -1), "paseo-sur": (o) => paseo(o, 1),
};
