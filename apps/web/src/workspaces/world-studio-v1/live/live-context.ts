// MUNDO_3D_V1 - lo que el motor y el estudio se dicen. Aparte del motor, que se descarga después.
import { createContext } from "react";
import type { WorldStore } from "./doc";
import type { Engine } from "./engine";
export interface Live { store: WorldStore; onReady(engine: Engine | null): void; onProblem(text: string): void; onFail(): void; onDrive(on: boolean): void }
export const LiveContext = createContext<Live | null>(null);
