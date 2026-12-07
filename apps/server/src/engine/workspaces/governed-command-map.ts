// WORKSPACE_GOVERNED_COMMAND_MAP_V1 - correspondencia CERRADA entre un comando
// de workspace y la operacion gobernada que lo ejecuta. Empieza vacia a
// proposito: ningun comando se considera gobernado por estar declarado en un
// manifest. Cada entrada nueva debe nombrar una capability con ejecutor real,
// su version y su riesgo, y llega con la compilacion de la empresa (aspecto 12).
// Campaign core-20, aspecto 01, PS-06.

export interface GovernedCommandBinding {
  workspaceId: string;
  commandId: string;
  version: number;
  capabilityId: string;
  risk: "read" | "write" | "external";
}

const BINDINGS: readonly GovernedCommandBinding[] = Object.freeze([]);

export function governedCommandBinding(
  workspaceId: string,
  commandId: string,
  version: number,
  bindings: readonly GovernedCommandBinding[] = BINDINGS,
): GovernedCommandBinding | undefined {
  return bindings.find((b) => b.workspaceId === workspaceId && b.commandId === commandId && b.version === version);
}
