# Appteka na Androida

Ta sama apka co na stronie (`../index.html`) w opakowaniu Capacitor. Różnica: przypomnienia ustawia telefon
(`android/app/src/main/java/.../Przypomnienia.java`), więc przychodzą około 9:00 bez otwierania apki i bez internetu.

- `npm ci && npm run sync` kopiuje apkę i bazę leków do projektu Androida (Node 24).
- Budowanie i sprawdzian na emulatorze: GitHub Actions, „Aplikacja na Androida”. Wynik: `appteka-niepodpisana`.
- Ikony: `python3 narzedzia/ikony_android.py` (z głównego folderu).
- Nowa wersja: podbij `versionCode` i `versionName` w `android/app/build.gradle`.

## Podpis
Każda wersja musi mieć ten sam podpis, inaczej telefon jej nie zaktualizuje. Klucz trzymamy poza repozytorium.

    curl -sLo apksig.jar https://maven.google.com/com/android/tools/build/apksig/8.13.0/apksig-8.13.0.jar
    java -cp apksig.jar narzedzia/PodpiszApk.java appteka.jks haslo.txt app-release-unsigned.apk Appteka.apk
