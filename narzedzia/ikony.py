"""Generuje ikony Appteki (czerwony kwadrat z białym krzyżem, jak w nagłówku apki).
Uzycie (z folderu appteka/): python3 narzedzia/ikony.py
Dane zrodlowe: kolor tla #e8453c, krzyz bialy; rozmiary 192, 512 i 512 maskable (wiecej marginesu).
"""
from PIL import Image, ImageDraw
import os
TLO, KRZYZ = (232, 69, 60), (255, 255, 255)
os.makedirs('ikony', exist_ok=True)

def ikona(n, margines, zaokr):
    s = 4  # rysujemy 4x wieksza i zmniejszamy (gladkie krawedzie)
    N = n * s
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if zaokr:
        d.rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.22), fill=TLO)
    else:
        d.rectangle([0, 0, N, N], fill=TLO)
    # krzyz o proporcjach 6/34 jak w SVG naglowka, wpisany w obszar bez marginesu
    w = N * (1 - 2 * margines)
    o = N * margines
    a, b = o + w * 7 / 34, o + w * 27 / 34
    c, e = o + w * 14 / 34, o + w * 20 / 34
    d.rectangle([c, a, e, b], fill=KRZYZ)
    d.rectangle([a, c, b, e], fill=KRZYZ)
    return im.resize((n, n), Image.LANCZOS)

ikona(192, 0, True).save('ikony/ikona-192.png')
ikona(512, 0, True).save('ikony/ikona-512.png')
ikona(512, 0.12, False).save('ikony/ikona-maskable-512.png')
print('ikony gotowe')
