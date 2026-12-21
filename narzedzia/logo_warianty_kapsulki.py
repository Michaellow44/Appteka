"""5 wariantow logo "Kapsulka" (propozycja 1) + podglad na telefonie.
Uzycie (z folderu appteka/): python3 narzedzia/logo_warianty_kapsulki.py
Korzysta z funkcji w narzedzia/logo_propozycje.py (tlo, kapsulka, cien).
Wynik: logo-propozycje/kapsulka-a..e.png i podglad-kapsulki.png (512x512, rysowane 4x).
Paleta: granat #0b2a3a, czerwony #e8453c, zielony #1f8a5b, bialy.
"""
from PIL import Image, ImageDraw
from logo_propozycje import tlo, kapsulka, cien, czcionka, N, R, OUT, GRANAT, GRANAT2, CZERW, ZIEL, BIALY

JASNE = (244, 248, 250)


def krzyz(d, cx, cy, a, b, kol=BIALY):
    d.rounded_rectangle([cx - b, cy - a, cx + b, cy + a], radius=b * 0.5, fill=kol)
    d.rounded_rectangle([cx - a, cy - b, cx + a, cy + b], radius=b * 0.5, fill=kol)


def nalep(im, k):
    im.alpha_composite(cien(k)); im.alpha_composite(k)
    return im


def a_czysta():
    """Sama duza kapsulka, bez krzyzyka - najprostsza."""
    return nalep(tlo(), kapsulka(N, N * 0.76, N * 0.30, 45, CZERW, ZIEL))


def b_zielone_tlo(zaokr=True, margines=0.0):
    """Zielone tlo, kapsulka bialo-czerwona, bialy krzyzyk. WYBRANE jako logo Appteki (2026-12-21).
    zaokr=False + margines - wersja "maskable" dla Androida (tlo do krawedzi, rysunek mniejszy)."""
    im = tlo(ZIEL, (52, 168, 110), zaokr)
    w = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    nalep(w, kapsulka(N, N * 0.70, N * 0.28, 45, CZERW, BIALY))
    krzyz(ImageDraw.Draw(w), N * 0.70, N * 0.70, N * 0.075, N * 0.027)
    if margines:
        m = int(N * (1 - 2 * margines))
        w2 = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        w2.alpha_composite(w.resize((m, m), Image.LANCZOS), ((N - m) // 2, (N - m) // 2))
        w = w2
    im.alpha_composite(w)
    return im


def c_ptaszek():
    """Kapsulka + zielone kolko z ptaszkiem (lek jest / plan ok)."""
    im = nalep(tlo(), kapsulka(N, N * 0.66, N * 0.26, 45, CZERW, ZIEL))
    d = ImageDraw.Draw(im)
    cx, cy, r = N * 0.72, N * 0.72, N * 0.15
    d.ellipse([cx - r * 1.12, cy - r * 1.12, cx + r * 1.12, cy + r * 1.12], fill=GRANAT)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=BIALY)
    d.line([(cx - r * 0.5, cy + r * 0.02), (cx - r * 0.12, cy + r * 0.4), (cx + r * 0.52, cy - r * 0.38)],
           fill=ZIEL, width=int(r * 0.26), joint='curve')
    return im


def d_zegar():
    """Kapsulka w pierscieniu - tarcza zegara (plan dawkowania), 3 kropki pory dnia."""
    im = tlo()
    d = ImageDraw.Draw(im)
    c, r, g = N / 2, N * 0.36, N * 0.035
    d.arc([c - r, c - r, c + r, c + r], start=-60, end=240, fill=(120, 170, 190), width=int(g))
    for ang, kol in ((-90, BIALY), (30, BIALY), (150, BIALY)):
        import math
        x, y = c + r * math.cos(math.radians(ang)), c + r * math.sin(math.radians(ang))
        rr = g * 1.3
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=kol)
    return nalep(im, kapsulka(N, N * 0.52, N * 0.21, 45, CZERW, ZIEL))


def e_jasne():
    """Jasne tlo, kapsulka czerwono-zielona, czerwony krzyz."""
    im = tlo(JASNE, BIALY)
    nalep(im, kapsulka(N, N * 0.70, N * 0.28, 45, CZERW, ZIEL))
    krzyz(ImageDraw.Draw(im), N * 0.70, N * 0.70, N * 0.075, N * 0.027, CZERW)
    return im


WARIANTY = [('a', 'Bez krzyżyka', a_czysta), ('b', 'Zielone tło', b_zielone_tlo), ('c', 'Z ptaszkiem', c_ptaszek),
            ('d', 'Z zegarem', d_zegar), ('e', 'Jasne tło', e_jasne)]


def podglad(loga):
    W, H = 1080, 2160
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(40 + 20 * t), int(30 + 40 * t), int(70 + 30 * t)))
    d.text((60, 40), '16:35', font=czcionka(40, True), fill=BIALY)
    duzy = 280
    for i, (lg, (lit, nz, _)) in enumerate(zip(loga, WARIANTY)):
        x = 60 + (i % 3) * (duzy + 60) + (170 if i >= 3 else 0)
        y = 160 + (i // 3) * 420
        mal = lg.resize((duzy, duzy), Image.LANCZOS)
        im.paste(mal, (x, y), mal)
        txt = f'{lit.upper()}. {nz}'
        f = czcionka(38, True); tw = d.textlength(txt, font=f)
        d.text((x + (duzy - tw) / 2, y + duzy + 20), txt, font=f, fill=BIALY)
    ik, kol = 150, 5
    odst = (W - kol * ik) / (kol + 1)
    m = Image.new('L', (ik * 4, ik * 4), 0)
    ImageDraw.Draw(m).ellipse([0, 0, ik * 4, ik * 4], fill=255)
    m = m.resize((ik, ik), Image.LANCZOS)
    for k, (lg, (lit, _, _)) in enumerate(zip(loga, WARIANTY)):
        x, y = int(odst + k * (ik + odst)), 1240
        src = lg.resize((int(ik * 1.15), int(ik * 1.15)), Image.LANCZOS)
        o = (src.width - ik) // 2
        im.paste(src.crop((o, o, o + ik, o + ik)), (x, y), m)
        f = czcionka(36, True); tw = d.textlength(lit.upper(), font=f)
        d.text((x + (ik - tw) / 2, y + ik + 14), lit.upper(), font=f, fill=BIALY)
    d.text((60, 1520), 'Dolny rząd: prawdziwy rozmiar ikony', font=czcionka(34), fill=(220, 220, 235))
    d.text((60, 1570), '(Android przycina ją np. do koła).', font=czcionka(34), fill=(220, 220, 235))
    return im


if __name__ == '__main__':
    loga = []
    for lit, nz, f in WARIANTY:
        lg = f().resize((R, R), Image.LANCZOS)
        lg.save(f'{OUT}/kapsulka-{lit}.png'); loga.append(lg)
    podglad(loga).save(f'{OUT}/podglad-kapsulki.png')
    print('gotowe:', OUT)
