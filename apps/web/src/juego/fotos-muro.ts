// Las fotos de las materias del muro, por «materia/nombre».
const FOTOS = import.meta.glob<{ default: string }>("./img/muro/*/*.webp", { eager: true, query: "?url" });
export const fotoMuro = (foto: string) => FOTOS[`./img/muro/${foto}.webp`]?.default;
