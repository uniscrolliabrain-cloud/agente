"""Prueba el router real contra proveedores simulados. No usa red ni claves reales.

Uso: python test_router.py   (con requirements.txt instalado)
"""
import json, os, subprocess, tempfile, threading, time, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import yaml

HERE = Path(__file__).parent
PORT, MOCK = 4077, 4078
NVIDIA = "nvidia/nemotron-3-ultra-550b-a55b"
FREE, PAID = "z-ai/glm-5.3:free", "z-ai/glm-5.3-flash"
failing, calls = {}, []


class Mock(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        model = body["model"]
        calls.append(model)
        status = failing.get(model, 200)
        out = {"error": {"message": "simulado", "code": status}} if status != 200 else {
            "id": "x", "object": "chat.completion", "created": 1, "model": model,
            "choices": [{"index": 0, "finish_reason": "stop",
                         "message": {"role": "assistant", "content": model}}],
            "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2}}
        data = json.dumps(out).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def ask(model, key="sk-test"):
    """Devuelve (estado, modelo que contesto, modelos intentados)."""
    calls.clear()
    req = urllib.request.Request(
        f"http://127.0.0.1:{PORT}/v1/chat/completions",
        json.dumps({"model": model, "messages": [{"role": "user", "content": "hola"}]}).encode(),
        {"content-type": "application/json", "authorization": f"Bearer {key}"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.load(r)["choices"][0]["message"]["content"], list(calls)
    except urllib.error.HTTPError as e:
        return e.code, None, list(calls)


def run(scenarios, rpm=None):
    """Un proceso nuevo por grupo: asi los enfriamientos no se mezclan."""
    config = yaml.safe_load((HERE / "litellm.yaml").read_text())
    for m in config["model_list"]:
        m["litellm_params"] = {**m["litellm_params"], "api_base": f"http://127.0.0.1:{MOCK}/v1"}
        if rpm and NVIDIA in m["litellm_params"]["model"]:
            m["litellm_params"]["rpm"] = rpm
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "c.yaml"
        path.write_text(yaml.safe_dump(config))
        env = {**os.environ, "ROUTER_CONFIG": str(path), "ROUTER_PORT": str(PORT),
               "ROUTER_NVIDIA_KEY": "a", "ROUTER_OPENROUTER_KEY": "b",
               "ROUTER_MASTER_KEY": "sk-test", "LITELLM_LOCAL_MODEL_COST_MAP": "True",
               "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1"}
        with open(Path(tmp) / "log", "w+") as log:
            p = subprocess.Popen([str(HERE / "start.sh")], env=env, stdout=log, stderr=log)
            try:
                for _ in range(120):
                    try:
                        urllib.request.urlopen(f"http://127.0.0.1:{PORT}/health/liveliness", timeout=1)
                        break
                    except OSError:
                        time.sleep(0.5)
                else:
                    log.seek(0)
                    raise SystemExit("El router no arranca:\n" + log.read()[-3000:])
                scenarios()
            finally:
                p.terminate()
                p.wait(20)


def check(name, got, want):
    assert got == want, f"FAIL {name}: {got} != {want}"
    print("PASS", name)


def normal():
    failing.clear()
    check("primero Nvidia", ask("gratis"), (200, NVIDIA, [NVIDIA]))
    check("sin clave no entra", ask("gratis", "sk-mala")[0] in (400, 401, 403), True)


def nvidia_down():
    failing.update({NVIDIA: 429})
    check("429 de Nvidia salta a :free", ask("gratis"), (200, FREE, [NVIDIA, FREE]))


def free_down():
    failing.update({NVIDIA: 429, FREE: 429})
    status, _, tried = ask("gratis")
    check("gratis falla sin pagar", (status >= 400, PAID in tried), (True, False))


def paid():
    failing.update({NVIDIA: 503, FREE: 429})
    check("economico acaba en el de pago", ask("economico"), (200, PAID, [NVIDIA, FREE, PAID]))


def local_limit():
    failing.clear()
    ask("gratis"), ask("gratis")
    check("el limite por minuto salta a :free", ask("gratis"), (200, FREE, [FREE]))


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", MOCK), Mock)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    for group in (normal, nvidia_down, free_down, paid):
        run(group)
    run(local_limit, rpm=2)
    print("OK")
