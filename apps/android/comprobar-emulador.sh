#!/usr/bin/env bash
# Abre la app en el emulador y exige que se lea la entrada de AgntiaPro, no solo que arranque Chrome.
set -euo pipefail
apk=$1 foto=$2
trap 'adb exec-out screencap -p > "$foto" || true' EXIT

# Chrome recién instalado enseña su bienvenida y tapa la web.
adb shell am set-debug-app --persistent com.android.chrome
adb shell "echo '_ --disable-fre --no-first-run --no-default-browser-check' > /data/local/tmp/chrome-command-line"
adb shell am force-stop com.android.chrome

adb install "$apk"
adb logcat -c
adb shell am start -W -n com.agntiapro.android/com.google.androidbrowserhelper.trusted.LauncherActivity

leida=no
for _ in $(seq 1 30); do
  adb shell uiautomator dump /sdcard/pantalla.xml > /dev/null 2>&1 || true
  pantalla=$(adb shell cat /sdcard/pantalla.xml 2> /dev/null || true)
  # La web sale en el idioma del móvil (el emulador va en inglés): vale la entrada general o la de El Mundo.
  if grep -qE 'Usa tu cuenta|hablar con tu empresa|Solo se entra con cuenta|Juegos, manga|talk with your company|You need an account to get in|Games, manga' <<< "$pantalla"; then leida=si; break; fi
  # Si la web se está actualizando sale un error pasajero: se vuelve a abrir.
  if grep -qE 'Bad gateway|ERR_[A-Z_]+' <<< "$pantalla"; then
    sleep 10
    adb shell am force-stop com.android.chrome
    adb shell am start -W -n com.agntiapro.android/com.google.androidbrowserhelper.trusted.LauncherActivity || true
  fi
  sleep 2
done
if adb logcat -d -b crash | grep -F 'Process: com.agntiapro.android,'; then echo "La app se ha cerrado sola."; exit 1; fi
if [[ $leida != si ]]; then
  echo "No se ve la entrada de AgntiaPro. En pantalla:"
  adb shell dumpsys activity activities | grep topResumedActivity || true
  grep -oE 'text="[^"]+"' <<< "$pantalla" | sort -u | head -30 || true
  exit 1
fi
echo "Se ve la entrada de AgntiaPro."
