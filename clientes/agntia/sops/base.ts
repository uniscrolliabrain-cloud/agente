// SOP_RECETA_BASE_V1 - piezas comunes de las recetas de la empresa (tenant `agntia`).
//
// Cada receta declara para qué sirve, cuándo se usa, datos de entrada, relevo,
// pasos y herramientas. `allowedTools` se deduce de los pasos para que nunca
// falte una herramienta declarada. Los textos viven aquí, no en el motor.
import { sopSchema, type SOP } from "../../../packages/domain/src/sop.ts";

export type RecetaEntrada = { name: string; description: string; required?: boolean };

export type RecetaSpec = {
  id: string;
  name: string;
  para: string;
  cuando: string;
  category: string;
  assignedTo: string;
  recibeDe?: string[];
  alimentaA: string[];
  trigger?: SOP["trigger"];
  inputs?: RecetaEntrada[];
  steps: Array<Record<string, unknown>>;
  version?: number;
};

/** Reglas comunes a toda instrucción de modelo. */
export const REGLAS =
  "Reglas: escribe en castellano sencillo y con tildes. No inventes precios, plazos, nombres, cifras ni datos que no estén en los pasos anteriores; si falta un dato, escribe una línea que empiece por FALTA_DATO: con el dato que falta y a quién hay que preguntar. No afirmes que se envió, publicó o cobró nada. No uses jerga técnica sin explicarla.";

/** Instrucción completa de un paso de modelo: papel, tarea, criterios, formato, límites y qué hacer si faltan datos. */
export function instruccion(partes: {
  papel: string;
  tarea: string;
  criterios: string;
  formato: string;
  limites: string;
  datos?: string;
}): string {
  return [
    `Papel: ${partes.papel}`,
    `Tarea: ${partes.tarea}`,
    `Criterios de calidad: ${partes.criterios}`,
    `Formato de salida: ${partes.formato}`,
    `Lo que no puedes hacer: ${partes.limites}`,
    `Si no hay datos suficientes: no rellenes huecos; escribe FALTA_DATO: con el dato exacto y la pregunta para el fundador.`,
    ...(partes.datos ? [`Datos de los pasos anteriores: ${partes.datos}`] : []),
    REGLAS,
  ].join("\n");
}

/** Paso de revisión: contrasta un borrador con los datos y los criterios, y corrige. */
export function revision(id: string, title: string, borrador: string, criterios: string, datos = ""): Record<string, unknown> {
  return {
    id,
    title,
    tool: "llm_generate",
    params: {
      instruction: instruccion({
        papel: "Eres el revisor de calidad de la empresa.",
        tarea: `Revisa el borrador que está en {{${borrador}}} y devuelve la versión final corregida.`,
        criterios: `${criterios} Comprueba cada cifra, nombre, precio y fecha contra los datos; si algo no se sostiene, quítalo o márcalo como hipótesis.`,
        formato: "Texto final completo, listo para leer, con los mismos apartados que el borrador.",
        limites: "No añadas datos nuevos ni promesas. No cambies el sentido sin motivo.",
        datos: `${datos}\nBorrador: {{${borrador}}}`.trim(),
      }),
    },
  };
}

/** Paso estándar de entrega: guarda el artefacto con resumen, lo que falta y la decisión. */
export function guardar(id: string, titulo: string, resumen: string, data: Record<string, unknown>): Record<string, unknown> {
  return {
    id,
    title: "Guardar el resultado",
    tool: "save_artifact",
    params: { kind: "report", title: titulo, summary: resumen, data },
  };
}

const entradasText = (inputs?: RecetaEntrada[]) =>
  inputs?.length
    ? inputs
        .map((input) => `${input.name}${input.required === false ? " (opcional)" : ""}: ${input.description}`)
        .join("; ")
    : "ninguno obligatorio; usa los datos de la empresa y pregunta si falta algo";

export function receta(spec: RecetaSpec): SOP {
  const description = [
    `Para qué sirve: ${spec.para}`,
    `Cuándo se usa: ${spec.cuando}`,
    `Datos de entrada: ${entradasText(spec.inputs)}.`,
    `Relevo: recibe de ${spec.recibeDe?.length ? spec.recibeDe.join(", ") : "nadie"} y alimenta a ${spec.alimentaA.length ? spec.alimentaA.join(", ") : "ninguna"}.`,
    "Lo que sale hacia fuera (correos, citas, publicaciones, cobros) queda como propuesta para que lo apruebe el fundador: esta receta no envía, no publica y no cobra.",
  ].join("\n");
  const allowedTools = [...new Set(spec.steps.map((step) => String(step.tool)))];
  return sopSchema.parse({
    id: spec.id,
    name: spec.name,
    description,
    category: spec.category,
    trigger: spec.trigger ?? { type: "api", value: "" },
    allowedTools,
    assignedTo: spec.assignedTo,
    inputs: spec.inputs ?? [],
    steps: spec.steps,
    ...(spec.version ? { version: spec.version } : {}),
  });
}
