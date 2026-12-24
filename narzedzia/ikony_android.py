"""Generuje ikony aplikacji na Androida z logo Appteki (kapsulka, wariant B).
Uzycie (z folderu appteka/): python3 narzedzia/ikony_android.py
Zrodlo rysunku i paleta: narzedzia/logo_warianty_kapsulki.py (b_zielone_tlo).
Wynik w aplikacja/android/app/src/main/res/:
 - mipmap-*/ic_launcher_foreground.png - ikona adaptacyjna 108dp (widoczne srodkowe 72dp), 5 gestosci,
 - drawable/ic_powiadomienie.xml - biala kapsulka 24dp na pasku powiadomien (Android bierze z niej tylko ksztalt).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from logo_warianty_kapsulki import b_zielone_tlo

RES = 'aplikacja/android/app/src/main/res'
GESTOSCI = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
MARGINES = 0.18  # rysunek na 64% plotna, miesci sie w kole, do ktorego telefon przycina ikone

rys = b_zielone_tlo(zaokr=False, margines=MARGINES).convert('RGB')
for g, px in GESTOSCI.items():
    os.makedirs(f'{RES}/mipmap-{g}', exist_ok=True)
    rys.resize((px, px), Image.LANCZOS).save(f'{RES}/mipmap-{g}/ic_launcher_foreground.png')

# kapsulka 18x7.6 obrocona o -45 stopni: lewa polowa pelna, prawa sam obrys
POWIADOMIENIE = '''<?xml version="1.0" encoding="utf-8"?>
<!-- wygenerowane przez narzedzia/ikony_android.py -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <group android:pivotX="12" android:pivotY="12" android:rotation="-45">
        <path android:fillColor="#FFFFFFFF" android:pathData="M12,8.2 H6.8 a3.8,3.8 0 0 0 0,7.6 H12 Z" />
        <path android:strokeColor="#FFFFFFFF" android:strokeWidth="1.6"
            android:pathData="M12,9 H17.2 a3,3 0 0 1 0,6 H12 Z" />
    </group>
</vector>
'''
os.makedirs(f'{RES}/drawable', exist_ok=True)
open(f'{RES}/drawable/ic_powiadomienie.xml', 'w').write(POWIADOMIENIE)
print('ikony androida gotowe')
