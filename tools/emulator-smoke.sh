#!/usr/bin/env bash
# Startet die APK im Android-Emulator und prüft, ob die Oberfläche lädt.
# Erfolg = Log-Zeile AT_READY aus der App. Bildschirmfoto und Log landen mit der APK im Branch "apk".
set -u
APK="$1"
# Dem frisch gebooteten Emulator etwas Zeit geben, bis die Google-Dienste stehen
sleep 45
adb install -r "$APK"
adb logcat -c
adb shell am start -n de.schrewe.reiseplaner/.MainActivity
for i in $(seq 1 60); do
  sleep 2
  adb logcat -d > logcat-full.txt
  if grep -q "AT_READY" logcat-full.txt; then break; fi
done
sleep 3
adb exec-out screencap -p > emulator-start.png || true
adb logcat -d > logcat-full.txt
grep -E "AT_|Capacitor|chromium|AndroidRuntime|reiseplaner" logcat-full.txt | tail -300 > logcat.txt || true
if grep -q "AT_READY" logcat.txt && ! grep -q "AT_ERROR\|FATAL EXCEPTION" logcat.txt; then
  echo "App startet im Emulator korrekt: $(grep -o 'AT_READY.*' logcat.txt | head -1)"
  exit 0
fi
msg=$(tail -40 logcat.txt | sed ':a;N;$!ba;s/%/%25/g;s/\r/%0D/g;s/\n/%0A/g')
echo "::error title=Emulator-Starttest fehlgeschlagen::$msg"
exit 1
