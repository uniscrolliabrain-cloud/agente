#!/bin/bash
# Instala o actualiza la voz y el dictado propios. Como root, desde esta carpeta. No toca la aplicación.
set -euo pipefail
cd "$(dirname "$0")"
FUENTE=$PWD
HF=https://huggingface.co
POCKET=$HF/kyutai/pocket-tts-without-voice-cloning/resolve/0fc18535ef60b43603130f82832a2b6dbbe6b04b/languages/spanish
OIDO=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2
VOCES="lola estelle alba anna azelma caro_davy eponine eve fantine jane mary vera giovanni bill_boerst charles george javert marius michael paul peter_yearsley stuart_bell"

prepara() { # nombre
  id "agntia-$1" >/dev/null 2>&1 || useradd --system --home-dir "/opt/agntia-$1" --shell /usr/sbin/nologin "agntia-$1"
  install -d "/opt/agntia-$1/modelos"
  if [ ! -x "/opt/agntia-$1/venv/bin/pip" ]; then
    python3 -m venv --without-pip "/opt/agntia-$1/venv"
    curl -fsSL https://bootstrap.pypa.io/get-pip.py | "/opt/agntia-$1/venv/bin/python" -I - -q --no-cache-dir
  fi
  "/opt/agntia-$1/venv/bin/pip" install -q --no-cache-dir -r "$FUENTE/requisitos-$1.txt" --extra-index-url https://download.pytorch.org/whl/cpu
  [ -f "/etc/agntia/$1.env" ] || (umask 077; echo "AGNTIA_${1^^}_KEY=$(openssl rand -hex 32)" > "/etc/agntia/$1.env")
}
prepara voz
install -d /opt/agntia-voz/modelos/pocket/languages/spanish/embeddings
baja() { [ -s "$2" ] || { curl -fsSL "$1" -o "$2.parte" && mv "$2.parte" "$2"; }; }
M=/opt/agntia-voz/modelos/pocket/languages/spanish
baja "$POCKET/model.safetensors" "$M/model.safetensors"
echo "c4988ff376692f2a  model" | grep -q "^$(sha256sum "$M/model.safetensors" | cut -c1-16) " || { echo "El modelo de voz no es el esperado"; exit 1; }
baja "$POCKET/tokenizer.json" "$M/tokenizer.json"
for v in $VOCES; do baja "$POCKET/embeddings/$v.safetensors" "$M/embeddings/$v.safetensors"; done
prepara oido
D=/opt/agntia-oido/modelos/parakeet-v3
[ -s "$D/encoder.int8.onnx" ] || { install -d "$D"; curl -fsSL "$OIDO" | tar xj -C "$D" --strip-components=1 --no-same-owner; }
for x in "d3b34b1c10a55f13 onnx" "20ae5418d9d0a91e weights"; do set -- $x; [ "$(sha256sum "$D/encoder.int8.$2" | cut -c1-16)" = "$1" ] || { echo "El modelo de dictado no es el esperado"; exit 1; }; done
install -m 640 voz.py decir.py pocket-es.yaml /opt/agntia-voz/
install -m 640 oido.py /opt/agntia-oido/
for n in voz oido; do
  chown -R "root:agntia-$n" "/opt/agntia-$n"; chmod -R u=rwX,g=rX,o= "/opt/agntia-$n"
  install -m 644 "agntia-$n.service" /etc/systemd/system/
done
systemctl daemon-reload
systemctl enable agntia-voz agntia-oido
systemctl restart agntia-voz agntia-oido
