# Appteka na Androida

Ta sama apka co na stronie (`../index.html`) w opakowaniu Capacitor. Różnica: przypomnienia ustawia telefon
(`android/app/src/main/java/.../Przypomnienia.java`), więc przychodzą około 9:00 bez otwierania apki i bez internetu.

- `npm ci && npm run sync` kopiuje apkę i bazę leków do projektu Androida (Node 24).
- Budowanie i sprawdzian na emulatorze: GitHub Actions, „Aplikacja na Androida”.
- Ikony: `python3 narzedzia/ikony_android.py` (z głównego folderu).
- Nowa wersja: podbij numer w `versionCode` i `versionName` w `android/app/build.gradle`.

## Podpis
Każda wersja musi mieć ten sam podpis, inaczej telefon jej nie zaktualizuje. Klucz trzymamy poza repozytorium.

    narzedzia/wydaj_apk.sh folder_z_kluczem "co nowego"

## Aktualizacje
Apka sprawdza `aktualizacja/wersja.json` na stronie Appteki. Gdy `kod` jest większy niż jej `versionCode`, pokazuje
„Jest aktualizacja”, pobiera `aktualizacja/Appteka.apk`, a instalację potwierdza użytkownik.
Wydanie: podbij wersję, zbuduj `./gradlew assembleRelease`, uruchom skrypt powyżej, scal na `main`.
