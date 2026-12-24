# Appteka na Androida

Ta sama apka co na stronie (`../index.html`) w opakowaniu Capacitor. Różnica: przypomnienia ustawia telefon
(`android/app/src/main/java/.../Przypomnienia.java`), więc przychodzą około 9:00 bez otwierania apki i bez internetu.

- `npm ci && npm run sync` kopiuje apkę i bazę leków do projektu Androida (Node 24).
- Budowanie i sprawdzian na emulatorze: GitHub Actions, „Aplikacja na Androida”. Wynik: szkic wydania `robocze-…` z niepodpisanym APK i zrzutami.
- Ikony: `python3 narzedzia/ikony_android.py` (z głównego folderu).
- Nowa wersja: podbij `versionCode` i `versionName` w `android/app/build.gradle`.

## Podpis
Każda wersja musi mieć ten sam podpis, inaczej telefon jej nie zaktualizuje. Klucz trzymamy poza repozytorium.

    apt install apksigner
    apksigner sign --ks appteka.jks --ks-pass file:haslo.txt --v1-signing-enabled false --out Appteka.apk app-release-unsigned.apk
    apksigner verify --print-certs Appteka.apk
