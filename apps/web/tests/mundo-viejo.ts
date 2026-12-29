// Un mundo antiguo (v1) vacío, para probar que se trae bien al gran mundo.
import { GROUND_N, type WorldDoc } from "../../../packages/domain/src/world-doc";
import { SETTINGS } from "../src/workspaces/world-studio-v1/defaults";
import { PERSON, person } from "../src/workspaces/world-studio-v1/live/doc";

export const emptyWorld = (name: string): WorldDoc => ({ v: 1, name, settings: { ...SETTINGS }, ground: { cells: "h".repeat(GROUND_N ** 2), heights: "a".repeat((GROUND_N + 1) ** 2) },
  pieces: [{ id: "yo", asset: PERSON, name: "Leo", kind: "personaje", x: 0, z: 0, ry: 180, s: 1, who: person({ id: "yo", name: "Leo" }) }] });
