# Appteka

Aplikacja na telefon (PWA) do leków i suplementów: plan dawkowania rano–południe–wieczór, wyliczanie zapasu, recepty (ile wykupione / ile zostało), przypomnienia, skan kodów z pudełek (EAN, DataMatrix, QR).

Dane użytkownika są tylko w telefonie (localStorage). W repozytorium nie ma żadnych danych osobowych.

- Baza leków `leki.json`: publiczny Rejestr Produktów Leczniczych. Odświeżenie: patrz `narzedzia/README.md`.
- Czytnik kodów: [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) 2.2.4 (MIT), pliki w `lib/`.
- Ikony: `python3 narzedzia/ikony.py`.
- Aplikacja na Androida: folder `aplikacja/`.
