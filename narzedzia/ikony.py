"""Generuje ikony Appteki z wybranego logo: kapsulka, wariant B (zielone tlo, kapsulka bialo-czerwona, bialy krzyzyk).
Uzycie (z folderu appteka/): python3 narzedzia/ikony.py
Zrodlo rysunku i paleta: narzedzia/logo_warianty_kapsulki.py (funkcja b_zielone_tlo) i narzedzia/logo_propozycje.py.
Rozmiary: 192, 512 (zaokraglone) i 512 maskable (tlo do krawedzi, rysunek w 80% srodka).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from logo_warianty_kapsulki import b_zielone_tlo

# Android odswieza ikone zainstalowanej apki dopiero, gdy zmieni sie adres pliku.
# Przy kazdej zmianie rysunku podbij WERSJA i nazwy w manifest.webmanifest, index.html i sw.js.
WERSJA = 'v2'

os.makedirs('ikony', exist_ok=True)
zwykla = b_zielone_tlo()
zwykla.resize((192, 192), Image.LANCZOS).save(f'ikony/ikona-{WERSJA}-192.png')
zwykla.resize((512, 512), Image.LANCZOS).save(f'ikony/ikona-{WERSJA}-512.png')
b_zielone_tlo(zaokr=False, margines=0.10).resize((512, 512), Image.LANCZOS).save(f'ikony/ikona-{WERSJA}-maskable-512.png')
print('ikony gotowe')
