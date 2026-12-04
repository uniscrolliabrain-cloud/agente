#!/usr/bin/env python3
"""CODE_PMV_BRIDGE_PROBE_V1 - prueba real del bridge privado.

Dos instrucciones por motor: la segunda ("sigue") debe continuar la primera
conversacion nativa. Imprime solo resultados; nunca la clave del bridge.
"""
import argparse
import base64
import json
import sys
import time
import urllib.error
import urllib.request

ALPHA = "ALFA"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:8789")
    credentials = parser.add_mutually_exclusive_group(required=True)
    credentials.add_argument("--token-file")
    credentials.add_argument("--token", help="legacy; avoid process arguments for credentials")
    parser.add_argument("--model", required=True)
    parser.add_argument("--checkout", default="agente")
    parser.add_argument("--engines", default="opencode,pi")
    parser.add_argument("--provider", choices=["openrouter", "muse"], default="openrouter")
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--terminal", action=argparse.BooleanOptionalAction, default=True)
    args = parser.parse_args()
    if args.token_file:
        with open(args.token_file) as file:
            args.token = file.read().strip()
    if not args.token or len(args.token) < 32:
        raise SystemExit("probe_failed=invalid_token")

    def call(path, body=None, method=None):
        data = None if body is None else json.dumps(body).encode()
        verb = method or ("GET" if body is None else "POST")
        request = urllib.request.Request(
            args.base + path, method=verb, data=data,
            headers={"Authorization": "Bearer " + args.token, "Content-Type": "application/json"})
        with urllib.request.urlopen(request, timeout=60) as response:
            return json.load(response)

    def idle():
        for _ in range(args.timeout):
            health = call("/health")
            if not health.get("activeSession"):
                return health.get("lastExit") or {}
            time.sleep(1)
        raise SystemExit("probe_failed=timeout")

    def output(session):
        events = call("/sessions/" + session + "/events")
        runs = [e["eventId"].rsplit(":", 1)[0] for e in events if e["eventId"].endswith(":start")]
        if not runs:
            raise RuntimeError("no_run_events")
        page = call("/sessions/" + session + "/output/" + runs[-1] + "?after=0")
        return "".join(base64.b64decode(row["data"]).decode("utf-8", "replace") for row in page["records"])

    failed = 0
    stamp = str(int(time.time()))
    for engine in [e.strip() for e in args.engines.split(",") if e.strip()]:
        session = "probe-" + engine + "-" + stamp
        options = {"provider": args.provider, "trustedHeadless": True, "contributorConsent": args.provider == "muse"} if engine == "openhands" else {}
        try:
            call("/runs", {"sessionId": session, "checkout": args.checkout, "engine": engine,
                           "model": args.model, **options,
                           "prompt": "Responde solo con la palabra " + ALPHA + ", sin nada mas."})
            first = idle()
            before = call("/sessions/" + session + "/native")["native"]
            call("/runs", {"sessionId": session, "checkout": args.checkout, "engine": engine,
                           "model": args.model, **options,
                           "prompt": "sigue: repite exactamente la palabra que te pedi en mi instruccion anterior, sin nada mas."})
            second = idle()
            after = call("/sessions/" + session + "/native")["native"]
            continued = ALPHA in output(session).upper()
            stable = bool(before and after and before["nativeId"] == after["nativeId"])
            print("bridge_engine=" + engine +
                  " native=" + ("present" if before else "missing") +
                  " stable=" + str(stable).lower() +
                  " continued=" + str(continued).lower() +
                  " exit=" + str(first.get("code")) + "/" + str(second.get("code")))
            if not (before and stable and continued and first.get("code") == 0 and second.get("code") == 0):
                print("bridge_continuity_failed=" + engine)
                failed = 1
        except Exception as error:  # noqa: BLE001 - el informe debe seguir con el otro motor
            detail = getattr(error, "read", None)
            body = ""
            if callable(detail):
                try:
                    body = error.read().decode("utf-8", "replace")[:160]
                except Exception:  # noqa: BLE001
                    body = ""
            state = ""
            try:
                state = " last_exit=" + json.dumps(call("/health").get("lastExit"))
            except Exception:  # noqa: BLE001
                state = ""
            print("bridge_engine=" + engine + " error=" + type(error).__name__ +
                  (" detail=" + body.replace("\n", " ") if body else "") + state)
            failed = 1
    # Terminal tmux real y exclusion mutua con los motores.
    if args.terminal:
        try:
            opened = bool(call("/terminal/open", {"checkout": args.checkout}).get("open"))
            blocked = False
            try:
                call("/runs", {"sessionId": "probe-terminal", "checkout": args.checkout,
                               "engine": "opencode", "model": args.model, "prompt": "noop"})
            except urllib.error.HTTPError as error:
                blocked = error.code == 409
            call("/terminal/close", method="POST")
            print("bridge_terminal=open:" + str(opened).lower() + " runs_blocked:" + str(blocked).lower())
            if not (opened and blocked):
                failed = 1
        except Exception as error:  # noqa: BLE001
            print("bridge_terminal=error:" + type(error).__name__)
            failed = 1
    return failed


if __name__ == "__main__":
    sys.exit(main())
