// INTERRUPTOR_ANTESALA_V1 - escribe «apagada» solo si la app lo dice sin dudas. Si no contesta, cuenta como encendida.
const from = process.env.ANTESALA_ESTADO_URL || "https://app.agntiapro.com/api/antesala";
const state = await fetch(from, { signal: AbortSignal.timeout(10_000), redirect: "error" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
console.log(state?.hay === true && state.encendida === false ? "apagada" : "encendida");
