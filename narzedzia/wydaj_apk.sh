#!/bin/bash
# Podpisuje zbudowaną aplikację i przygotowuje aktualizację dla telefonów (folder aktualizacja/).
# Telefony zobaczą ją, gdy folder trafi na gałąź main (publikuje ją strona Appteki).
# Użycie (z głównego folderu): narzedzia/wydaj_apk.sh folder_z_kluczem "co nowego"
# folder_z_kluczem: appteka.jks i haslo.txt (poza repozytorium!). Potrzebne: apksigner (apt install apksigner).
set -euo pipefail
KLUCZ=$1 OPIS=$2 G=aplikacja/android/app/build.gradle
KOD=$(grep -oP 'versionCode.*?"\K\d+(?=")' $G); WERSJA=$(grep -oP 'versionName "\K[^"]+' $G)
mkdir -p aktualizacja
apksigner sign --ks "$KLUCZ/appteka.jks" --ks-pass "file:$KLUCZ/haslo.txt" --v1-signing-enabled false \
  --out aktualizacja/Appteka.apk aplikacja/android/app/build/outputs/apk/release/app-release-unsigned.apk
rm -f aktualizacja/*.idsig
apksigner verify --print-certs aktualizacja/Appteka.apk | grep -q e6a07d6d94b87e4e0df6dde4f3efa117754c6eb03fcfa4da6b6ebfc0bf542535 || { echo "ZŁY KLUCZ: telefon nie przyjmie tej aktualizacji"; exit 1; }
KOD=$KOD WERSJA=$WERSJA OPIS=$OPIS python3 - <<'PY'
import hashlib,json,os
s=hashlib.sha256(open('aktualizacja/Appteka.apk','rb').read()).hexdigest()
json.dump({'kod':int(os.environ['KOD']),'wersja':os.environ['WERSJA'],'opis':os.environ['OPIS'],'sha256':s},open('aktualizacja/wersja.json','w'),ensure_ascii=False,indent=1)
PY
cat aktualizacja/wersja.json
