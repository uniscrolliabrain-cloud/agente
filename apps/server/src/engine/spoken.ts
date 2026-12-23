/** CALLS_V1 - en una llamada la respuesta se escucha: cambia la forma, no lo que se puede hacer. */
const SPOKEN = "\nEsto es una llamada: tu respuesta se va a escuchar, no a leer. Habla como por teléfono, en una a tres frases cortas. " +
  "Sin listas, títulos, tablas, código, direcciones web ni símbolos. Si hay mucho que contar, di lo principal y ofrece seguir.\n";
export const spokenStyle = (state: unknown): string => (state as { call?: unknown } | undefined)?.call === true ? SPOKEN : "";
