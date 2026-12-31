// PROYECTOS_V1 - quién puede ver un proyecto: solo yo, toda la empresa o un departamento.
import { useEffect, useState } from "react";
import { hacer, type Ambito, type Departamento } from "../../api/sala";

const VE: readonly (readonly [string, Ambito])[] = [["Solo yo", { tipo: "personal" }], ["Toda la empresa", { tipo: "empresa" }]];
export const ambitos = (deps: readonly Departamento[]) => [...VE, ...deps.map((d) => [d.nombre, { tipo: "departamento", departamento: d.id }] as const)];
export function useDepartamentos() { const [deps, setDeps] = useState<Departamento[]>([]); useEffect(() => { const c = new AbortController(); hacer<{ departamentos: Departamento[] }>("departamentos", {}, c.signal).then((r) => setDeps(r.departamentos), () => {}); return () => c.abort(); }, []); return deps; }
