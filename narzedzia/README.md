# Appteka – narzędzia
Baza leków (kod kreskowy -> nazwa, moc, opakowanie) z Rejestru Produktów Leczniczych.
Odświeżenie bazy (jedna komenda, z folderu appteka/):
curl -sL -o /tmp/rpl.xml https://rejestrymedyczne.ezdrowie.gov.pl/api/rpl/medicinal-products/public-pl-report/6.0.0/overall.xml && python3 narzedzia/buduj_baze_lekow.py /tmp/rpl.xml leki.json
Aplikacja: index.html + leki.json (artefakt "Appteka").

Czytnik kodów: lib/zxing-reader.js + lib/zxing_reader.wasm = zxing-wasm 2.2.4 (MIT), skopiowane z npm:
npm i zxing-wasm@2.2.4 && cp node_modules/zxing-wasm/dist/iife/reader/index.js lib/zxing-reader.js && cp node_modules/zxing-wasm/dist/reader/zxing_reader.wasm lib/

Logo i ikony (wybrane: kapsułka, wariant B – zielone tło):
python3 narzedzia/ikony.py                    # ikony apki w ikony/
# przy zmianie rysunku podbij WERSJA w ikony.py i nazwy plików w manifest.webmanifest, index.html, sw.js (inaczej Android trzyma starą ikonę)
python3 narzedzia/logo_warianty_kapsulki.py   # 5 wariantów kapsułki + podgląd (logo-propozycje/)
python3 narzedzia/logo_propozycje.py          # 3 pierwsze propozycje + podgląd (logo-propozycje/)

Aplikacja na Androida (szczegóły: aplikacja/README.md):
python3 narzedzia/ikony_android.py            # ikony i znaczek powiadomienia
node narzedzia/przygotuj_www.js               # pliki apki -> aplikacja/www
