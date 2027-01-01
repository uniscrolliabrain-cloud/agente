// La cuenta de la huella va aparte para no parar la pantalla.
import * as ort from "onnxruntime-web/wasm";
// Su paquete no deja pedirlos por su nombre, así que se piden por su sitio.
import glue from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url";
import wasm from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url";
import { features, unit } from "./huella";

import { txt } from "../i18n";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { mjs: new URL(glue, self.location.origin).href, wasm: new URL(wasm, self.location.origin).href };
let session: Promise<ort.InferenceSession> | undefined;
self.onmessage = async ({ data: { id, url, sound } }: MessageEvent<{ id: number; url: string; sound: Float32Array }>) => {
  try {
    session ??= ort.InferenceSession.create(url).catch((error: unknown) => { session = undefined; throw error; });
    const model = await session, { data, frames } = features(sound);
    const result = await model.run({ [model.inputNames[0]!]: new ort.Tensor("float32", data, [1, frames, 80]) });
    self.postMessage({ id, mark: unit(result[model.outputNames[0]!]!.data as Float32Array) });
  } catch (error) { self.postMessage({ id, error: error instanceof Error ? error.message : txt("No se pudo") }); }
};
