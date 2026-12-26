"""Voz propia de Agntia (Pocket TTS, español). Solo escucha en 127.0.0.1 y pide llave.

POST /habla {voz, texto, hz} -> PCM de 16 bits mono, según se genera.   GET /voces   GET /salud
"""
import asyncio, hmac, os, threading, time
from pathlib import Path
import numpy as np
import torch
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from scipy.signal import firwin, lfilter
from pocket_tts import TTSModel
from decir import decir

CASA = Path(__file__).resolve().parent
MODELO = CASA / "modelos" / "pocket"
LLAVE = os.environ["AGNTIA_VOZ_KEY"]
A_LA_VEZ = int(os.environ.get("AGNTIA_VOZ_A_LA_VEZ", "2"))
# Solo voces cuya licencia permite el uso comercial (CC0 o CC BY 4.0). Quedan fuera cosette y jean
# (no comerciales) y rafael, juergen y daan (sin licencia clara). Ver LICENCIAS.md.
VOCES = {
    "lola": ("Lola", "mujer"), "estelle": ("Estelle", "mujer"), "alba": ("Alba", "mujer"), "anna": ("Anna", "mujer"),
    "azelma": ("Azelma", "mujer"), "caro_davy": ("Caro", "mujer"), "eponine": ("Eponine", "mujer"), "eve": ("Eve", "mujer"),
    "fantine": ("Fantine", "mujer"), "jane": ("Jane", "mujer"), "mary": ("Mary", "mujer"), "vera": ("Vera", "mujer"),
    "giovanni": ("Giovanni", "hombre"), "bill_boerst": ("Bill", "hombre"), "charles": ("Charles", "hombre"), "george": ("George", "hombre"),
    "javert": ("Javert", "hombre"), "marius": ("Marius", "hombre"), "michael": ("Michael", "hombre"), "paul": ("Paul", "hombre"),
    "peter_yearsley": ("Peter", "hombre"), "stuart_bell": ("Stuart", "hombre"),
}
torch.set_num_threads(int(os.environ.get("AGNTIA_VOZ_HILOS", "2")))


class Motor:
    """Una copia del modelo: genera una frase cada vez."""
    def __init__(self):
        self.modelo = TTSModel.load_model(config=str(CASA / "pocket-es.yaml"), quantize=True)
        self.voces = {v: self.modelo.get_state_for_audio_prompt(str(MODELO / f"languages/spanish/embeddings/{v}.safetensors")) for v in VOCES}
        for _ in self.modelo.generate_audio_stream(self.voces["lola"], "Hola."):
            pass


motores: asyncio.Queue = asyncio.Queue()
for _ in range(A_LA_VEZ):
    motores.put_nowait(Motor())


class A16000:
    """De 24 kHz a 16 kHz sin saltos entre trozos."""
    def __init__(self):
        self.h, self.fase = firwin(97, 7600, fs=48000) * 2, 0
        self.resto = np.zeros(len(self.h) - 1)

    def __call__(self, x):
        doble = np.zeros(len(x) * 2); doble[::2] = x
        y, self.resto = lfilter(self.h, 1.0, doble, zi=self.resto)
        sale = y[self.fase::3]
        self.fase = (self.fase - len(y)) % 3
        return sale


def pcm(x) -> bytes:
    return (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()


def con_llave(authorization: str = Header(default="")):
    if not hmac.compare_digest(authorization.encode(), f"Bearer {LLAVE}".encode()):
        raise HTTPException(401, "sin permiso")


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


class Frase(BaseModel):
    voz: str = Field(pattern=r"^[a-z_]{1,40}$")
    texto: str = Field(min_length=1, max_length=1500)
    hz: int = 24000


@app.get("/salud")
def salud():
    return {"ok": True, "libres": motores.qsize()}


@app.get("/voces", dependencies=[Depends(con_llave)])
def voces():
    return {"voces": [{"id": k, "nombre": n, "tipo": t} for k, (n, t) in VOCES.items()]}


@app.post("/habla", dependencies=[Depends(con_llave)])
async def habla(f: Frase):
    if f.voz not in VOCES or f.hz not in (16000, 24000):
        raise HTTPException(422, "voz o frecuencia desconocida")
    texto = decir(f.texto)
    if not any(c.isalnum() for c in texto):
        raise HTTPException(422, "nada que decir")
    try:
        motor = await asyncio.wait_for(motores.get(), 1.0)
    except asyncio.TimeoutError:
        raise HTTPException(503, "ocupado")
    cola: asyncio.Queue = asyncio.Queue()
    bucle, parar = asyncio.get_running_loop(), threading.Event()
    # Una frase no puede durar mucho más de lo que se tarda en leerla: corta si el modelo se pierde.
    tope = (len(texto) * 0.14 + 4) * 24000

    def genera():
        cambia, hecho, error = A16000() if f.hz == 16000 else (lambda x: x), 0, None
        try:
            for trozo in motor.modelo.generate_audio_stream(motor.voces[f.voz], texto, stop=parar):
                x = trozo.detach().cpu().numpy().reshape(-1)
                hecho += len(x)
                bucle.call_soon_threadsafe(cola.put_nowait, pcm(cambia(x)))
                if hecho > tope:
                    print("corte: frase demasiado larga", flush=True)
                    parar.set()
        except Exception as e:  # noqa: BLE001 - el fallo se cuenta a quien pidió la voz
            error = e
            print("fallo al generar:", type(e).__name__, flush=True)
        finally:
            bucle.call_soon_threadsafe(motores.put_nowait, motor)
            bucle.call_soon_threadsafe(cola.put_nowait, error)

    threading.Thread(target=genera, daemon=True).start()
    desde = time.perf_counter()
    # El primer trozo se espera aquí: si falla, la app recibe un error y usa su repuesto.
    primero = await cola.get()
    if not isinstance(primero, bytes):
        raise HTTPException(500, "no se pudo generar")

    async def sale():
        trozo = primero
        try:
            while isinstance(trozo, bytes):
                yield trozo
                trozo = await cola.get()
        finally:
            parar.set()

    return StreamingResponse(sale(), media_type="application/octet-stream", headers={"X-Primer-Sonido-Ms": f"{(time.perf_counter() - desde) * 1000:.0f}"})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("AGNTIA_VOZ_PUERTO", "8821")), access_log=False, log_level="warning")
