"""Dictado propio de Agntia (Parakeet TDT 0.6B v3, español). Solo escucha en 127.0.0.1 y pide llave.

POST /oir  audio WAV entero -> {text}.
WS /directo  el mismo protocolo que Scribe en tiempo real: session_started, partial_transcript, committed_transcript.
El modelo lee frases enteras y muy deprisa: en directo se vuelve a leer lo que va de frase cada poco.
El audio no se guarda ni se escribe en el registro.
"""
import asyncio, base64, hmac, json, os, struct, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import sherpa_onnx
from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect

M = Path(__file__).resolve().parent / "modelos" / "parakeet-v3"
LLAVE = f"Bearer {os.environ['AGNTIA_OIDO_KEY']}".encode()
A_LA_VEZ = int(os.environ.get("AGNTIA_OIDO_A_LA_VEZ", "2"))
SALAS = int(os.environ.get("AGNTIA_OIDO_LLAMADAS", "4"))
HZ = {8000, 16000, 22050, 24000, 44100, 48000}
MAX_WAV = 6 * 1024 * 1024
FRASE_MAX = 120  # segundos de una sola frase
CALLADA = 200  # segundos sin recibir nada: se cierra
NUEVO = 0.35  # segundos de voz nueva para volver a leer
LARGA = 14  # segundos: a partir de aquí lo leído se da por bueno en la última pausa
motor = sherpa_onnx.OfflineRecognizer.from_transducer(
    tokens=str(M / "tokens.txt"), encoder=str(M / "encoder.int8.onnx"), decoder=str(M / "decoder.int8.onnx"), joiner=str(M / "joiner.int8.onnx"),
    num_threads=int(os.environ.get("AGNTIA_OIDO_HILOS", "3")), model_type="nemo_transducer")
trabajo = ThreadPoolExecutor(A_LA_VEZ)
abiertas = 0


class Frase:
    def __init__(self):
        self.trozos, self.firme, self.dicho, self.segundos, self.hz = [], "", "", 0.0, 0
        self.sin_leer, self.tarda = 0.0, 0.0

    def oye(self, audio, hz) -> str:
        """Guarda lo que llega y, si hay bastante nuevo, lo lee. Nunca gasta más de la mitad del tiempo en leer."""
        if len(audio):
            if hz != (self.hz or hz):
                raise ValueError
            self.hz = hz
            self.trozos.append(audio)
            self.segundos += len(audio) / hz
            self.sin_leer += len(audio) / hz
        if self.sin_leer >= max(NUEVO, self.tarda * 2):
            self.dicho = self.lee()
        return self.dicho

    def _texto(self, audio) -> str:
        s, hz = motor.create_stream(), self.hz or 16000
        # Un poco de silencio a cada lado: sin él se pierden los «sí» y los «no» sueltos.
        s.accept_waveform(hz, np.concatenate([np.zeros(int(hz * 0.3), "float32"), audio, np.zeros(int(hz * 0.4), "float32")]))
        motor.decode_stream(s)
        return " ".join(s.result.text.split())

    def _corta(self, audio) -> int:
        """El punto más callado de la segunda mitad."""
        paso = int(self.hz * 0.2)
        desde = len(audio) // 2 // paso
        nivel = [float(np.abs(audio[i * paso:(i + 1) * paso]).mean()) for i in range(desde, len(audio) // paso)]
        return (desde + int(np.argmin(nivel))) * paso + paso // 2

    def lee(self) -> str:
        if not self.trozos:
            return self.firme
        desde, audio = time.monotonic(), np.concatenate(self.trozos)
        self.sin_leer = 0.0
        while len(audio) > LARGA * self.hz:
            corte = self._corta(audio[:LARGA * self.hz])
            self.firme = f"{self.firme} {self._texto(audio[:corte])}".strip()
            audio = audio[corte:]
        self.trozos = [audio]
        texto = f"{self.firme} {self._texto(audio)}".strip()
        self.tarda = time.monotonic() - desde
        return texto

    def cierra(self) -> str:
        return self.lee()


def corre(f, *a):
    return asyncio.get_running_loop().run_in_executor(trabajo, f, *a)


def wav(b: bytes):
    """PCM de 16 bits o coma flotante, un canal o más."""
    if b[:4] != b"RIFF" or b[8:12] != b"WAVE":
        raise ValueError
    i, fmt = 12, None
    while i + 8 <= len(b):
        clase, n = b[i:i + 4], struct.unpack("<I", b[i + 4:i + 8])[0]
        if clase == b"fmt ":
            fmt = struct.unpack("<HHIIHH", b[i + 8:i + 24])
        elif clase == b"data" and fmt:
            datos, bits, canales = b[i + 8:i + 8 + n], fmt[5], fmt[1]
            if bits not in (16, 32) or not 1 <= canales <= 2 or not 8000 <= fmt[2] <= 96000:
                raise ValueError
            x = np.frombuffer(datos[:len(datos) // (bits // 8) * (bits // 8)], "<i2" if bits == 16 else "<f4").astype("float32") / (32768 if bits == 16 else 1)
            return (x[:len(x) // canales * canales].reshape(-1, canales).mean(1) if canales > 1 else x), fmt[2]
        i += 8 + n + (n & 1)
    raise ValueError


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def permiso(h) -> bool:
    return hmac.compare_digest(h.get("authorization", "").encode(), LLAVE)


@app.get("/salud")
def salud():
    return {"ok": True, "llamadas": abiertas}


@app.post("/oir")
async def oir(r: Request):
    if not permiso(r.headers):
        raise HTTPException(401, "sin permiso")
    datos = bytearray()
    async for trozo in r.stream():
        datos += trozo
        if len(datos) > MAX_WAV:
            raise HTTPException(413, "demasiado largo")
    try:
        audio, hz = wav(bytes(datos))
    except (ValueError, struct.error):
        raise HTTPException(422, "ese audio no se entiende")
    if not len(audio):
        return {"text": ""}
    f = Frase()
    f.trozos, f.hz = [audio], hz
    return {"text": await corre(f.cierra)}


@app.websocket("/directo")
async def directo(ws: WebSocket):
    global abiertas
    if not permiso(ws.headers) or abiertas >= SALAS:
        await ws.close(1008)
        return
    abiertas += 1
    f, dicho = Frase(), ""
    try:
        await ws.accept()
        await ws.send_json({"message_type": "session_started"})
        while True:
            lote = [await asyncio.wait_for(ws.receive_text(), CALLADA)]
            m = json.loads(lote[0])
            hz = m.get("sample_rate", 16000)
            crudo = base64.b64decode(m.get("audio_base_64", ""), validate=True)
            if m.get("message_type") != "input_audio_chunk" or hz not in HZ or f.segundos > FRASE_MAX:
                raise ValueError
            audio = np.frombuffer(crudo[:len(crudo) // 2 * 2], "<i2").astype("float32") / 32768
            if m.get("commit"):
                if len(audio):
                    f.trozos.append(audio)
                    f.hz = f.hz or hz
                await ws.send_json({"message_type": "committed_transcript", "text": await corre(f.cierra)})
                f, dicho = Frase(), ""
                continue
            ahora = await corre(f.oye, audio, hz)
            if ahora and ahora != dicho:
                dicho = ahora
                await ws.send_json({"message_type": "partial_transcript", "text": ahora})
    except (WebSocketDisconnect, asyncio.TimeoutError, RuntimeError):
        pass
    except (ValueError, KeyError, TypeError, AttributeError):
        try:
            await ws.send_json({"message_type": "input_error", "error": "audio no válido"})
        except RuntimeError:
            pass
    finally:
        abiertas -= 1
        try:
            await ws.close()
        except RuntimeError:
            pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("AGNTIA_OIDO_PUERTO", "8822")), access_log=False, log_level="warning", ws_max_size=2 * 1024 * 1024)
