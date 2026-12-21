# Appteka – narzędzia
Baza leków (kod kreskowy -> nazwa, moc, opakowanie) z Rejestru Produktów Leczniczych.
Odświeżenie bazy (jedna komenda, z folderu appteka/):
curl -sL -o /tmp/rpl.xml https://rejestrymedyczne.ezdrowie.gov.pl/api/rpl/medicinal-products/public-pl-report/6.0.0/overall.xml && python3 narzedzia/buduj_baze_lekow.py /tmp/rpl.xml leki.json
Aplikacja: index.html + leki.json (artefakt "Appteka").

Czytnik kodów: lib/zxing-reader.js + lib/zxing_reader.wasm = zxing-wasm 2.2.4 (MIT), skopiowane z npm:
npm i zxing-wasm@2.2.4 && cp node_modules/zxing-wasm/dist/iife/reader/index.js lib/zxing-reader.js && cp node_modules/zxing-wasm/dist/reader/zxing_reader.wasm lib/
