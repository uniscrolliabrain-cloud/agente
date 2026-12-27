// Tipos de sello.mjs para las pruebas.
export function nombreDelSello(arbol: string): string;
export function tieneSello(arbol: string, estados: readonly unknown[] | null | undefined): boolean;
export function candidatos(datos: { evento: string; cabeza: string | undefined; propio: string; padres: string[] }): string[];
