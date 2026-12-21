"""Trzy propozycje logo Appteki + podglad na ekranie telefonu.
Uzycie (z folderu appteka/): python3 narzedzia/logo_propozycje.py
Wynik: logo-propozycje/logo-1-kapsulka.png, logo-2-litera-a.png, logo-3-blister.png, podglad-telefon.png
Dane zrodlowe (paleta z apki): granat #0b2a3a, czerwony #e8453c, zielony #1f8a5b, bialy.
Rozmiar logo 512x512, rysowane 4x wieksze i zmniejszane (gladkie krawedzie).
"""
from PIL import Image, ImageDraw, ImageFont
import math, os

GRANAT = (11, 42, 58); GRANAT2 = (20, 66, 88)
CZERW = (232, 69, 60); ZIEL = (31, 138, 91); ZIEL_J = (52, 178, 120)
BIALY = (255, 255, 255)
S = 4; R = 512; N = R * S
OUT = 'logo-propozycje'
os.makedirs(OUT, exist_ok=True)


def tlo(kolor=GRANAT, gora=GRANAT2, zaokr=True):
    """Zaokraglony kwadrat z lekkim gradientem od gory."""
    grad = Image.new('RGB', (N, N))
    gd = ImageDraw.Draw(grad)
    for y in range(N):
        t = y / N
        gd.line([(0, y), (N, y)], fill=tuple(int(gora[i] * (1 - t) + kolor[i] * t) for i in range(3)))
    maska = Image.new('L', (N, N), 0)
    ImageDraw.Draw(maska).rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.22) if zaokr else 0, fill=255)
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    im.paste(grad, (0, 0), maska)
    return im


def kapsulka(rozm, dl, gr, kat, lewy, prawy, blysk=True):
    """Kapsulka dwukolorowa na osobnej warstwie, obrocona o kat (stopnie)."""
    w = Image.new('RGBA', (rozm, rozm), (0, 0, 0, 0))
    d = ImageDraw.Draw(w)
    cx = cy = rozm / 2
    x0, x1, y0, y1 = cx - dl / 2, cx + dl / 2, cy - gr / 2, cy + gr / 2
    d.rounded_rectangle([x0, y0, cx, y1], radius=gr / 2, fill=lewy)
    d.rectangle([cx - gr / 2, y0, cx, y1], fill=lewy)
    d.rounded_rectangle([cx, y0, x1, y1], radius=gr / 2, fill=prawy)
    d.rectangle([cx, y0, cx + gr / 2, y1], fill=prawy)
    d.line([(cx, y0), (cx, y1)], fill=(20, 40, 50), width=max(2, int(gr * 0.03)))
    if blysk:
        jasny = lambda c: tuple(int(v + (255 - v) * 0.35) for v in c)
        d.rounded_rectangle([x0 + gr * 0.35, y0 + gr * 0.18, cx - gr * 0.08, y0 + gr * 0.32], radius=gr * 0.07, fill=jasny(lewy))
        d.rounded_rectangle([cx + gr * 0.08, y0 + gr * 0.18, x1 - gr * 0.35, y0 + gr * 0.32], radius=gr * 0.07, fill=jasny(prawy))
    return w.rotate(kat, resample=Image.BICUBIC)


def cien(warstwa, przes=0.012, rozmycie=0.02):
    from PIL import ImageFilter
    a = warstwa.split()[3]
    c = Image.new('RGBA', warstwa.size, (0, 0, 0, 0))
    c.putalpha(a.point(lambda v: v * 0.45))
    c = c.filter(ImageFilter.GaussianBlur(N * rozmycie / S))  # rozmycie w skali, tanie
    out = Image.new('RGBA', warstwa.size, (0, 0, 0, 0))
    out.alpha_composite(c, (0, int(N * przes)))
    return out


def logo1():
    """Kapsulka czerwono-zielona po skosie + bialy krzyzyk apteczny."""
    im = tlo()
    k = kapsulka(N, N * 0.70, N * 0.28, 45, CZERW, ZIEL)
    im.alpha_composite(cien(k)); im.alpha_composite(k)
    # maly krzyz w prawym gornym rogu
    d = ImageDraw.Draw(im)
    cx, cy, a, b = N * 0.74, N * 0.26, N * 0.075, N * 0.026
    d.rounded_rectangle([cx - b, cy - a, cx + b, cy + a], radius=b * 0.5, fill=BIALY)
    d.rounded_rectangle([cx - a, cy - b, cx + a, cy + b], radius=b * 0.5, fill=BIALY)
    return im


def logo2():
    """Biala litera A, poprzeczka to kapsulka."""
    im = tlo()
    w = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(w)
    gr = N * 0.10
    szczyt = (N * 0.5, N * 0.24)
    lewa, prawa = (N * 0.29, N * 0.78), (N * 0.71, N * 0.78)
    d.line([lewa, szczyt, prawa], fill=BIALY, width=int(gr), joint='curve')
    for p in (lewa, prawa, szczyt):
        d.ellipse([p[0] - gr / 2, p[1] - gr / 2, p[0] + gr / 2, p[1] + gr / 2], fill=BIALY)
    im.alpha_composite(cien(w)); im.alpha_composite(w)
    k = kapsulka(N, N * 0.50, N * 0.14, 0, CZERW, ZIEL)
    k2 = Image.new('RGBA', (N, N), (0, 0, 0, 0)); k2.alpha_composite(k, (0, int(N * 0.10)))
    im.alpha_composite(cien(k2)); im.alpha_composite(k2)
    return im


def logo3():
    """Listek (blister) 2x3: zielone tabletki sa, jedna czerwona - brakuje / kup."""
    im = tlo()
    w = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(w)
    x0, y0, x1, y1 = N * 0.22, N * 0.16, N * 0.78, N * 0.84
    d.rounded_rectangle([x0, y0, x1, y1], radius=N * 0.07, fill=(232, 238, 242))
    r = N * 0.085
    kol = [ZIEL_J, ZIEL_J, ZIEL_J, ZIEL_J, ZIEL_J, None]
    i = 0
    for rz in range(3):
        for k in range(2):
            cx = x0 + (x1 - x0) * (0.29 + 0.42 * k)
            cy = y0 + (y1 - y0) * (0.19 + 0.31 * rz)
            if kol[i]:
                d.ellipse([cx - r * 1.12, cy - r * 1.12, cx + r * 1.12, cy + r * 1.12], fill=(205, 214, 220))
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=kol[i])
                d.ellipse([cx - r * 0.55, cy - r * 0.7, cx - r * 0.05, cy - r * 0.35], fill=(140, 215, 180))
            else:  # puste miejsce + czerwony znak "dokup"
                d.ellipse([cx - r * 1.12, cy - r * 1.12, cx + r * 1.12, cy + r * 1.12], fill=CZERW)
                a, b = r * 0.62, r * 0.2
                d.rounded_rectangle([cx - b, cy - a, cx + b, cy + a], radius=b * 0.5, fill=BIALY)
                d.rounded_rectangle([cx - a, cy - b, cx + a, cy + b], radius=b * 0.5, fill=BIALY)
            i += 1
    w = w.rotate(-12, resample=Image.BICUBIC, center=(N / 2, N / 2))
    im.alpha_composite(cien(w)); im.alpha_composite(w)
    return im


def czcionka(px, bold=False):
    for f in (['DejaVuSans-Bold.ttf'] if bold else ['DejaVuSans.ttf']):
        for kat in ('/usr/share/fonts/truetype/dejavu/', ''):
            try:
                return ImageFont.truetype(kat + f, px)
            except OSError:
                pass
    return ImageFont.load_default()


def podglad(loga):
    """Ekran telefonu z siatka ikon; nasze 3 propozycje w dolnym rzedzie, duze wersje na gorze."""
    W, H = 1080, 2160
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):  # tapeta
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(40 + 20 * t), int(30 + 40 * t), int(70 + 30 * t)))
    d.text((60, 40), '16:30', font=czcionka(40, True), fill=BIALY)
    nazwy = ['1. Kapsułka', '2. Litera A', '3. Blister']
    duzy = 280
    for i, (lg, nz) in enumerate(zip(loga, nazwy)):
        x = 60 + i * (duzy + 60)
        im.paste(lg.resize((duzy, duzy), Image.LANCZOS), (x, 180), lg.resize((duzy, duzy), Image.LANCZOS))
        tw = d.textlength(nz, font=czcionka(44, True))
        d.text((x + (duzy - tw) / 2, 490), nz, font=czcionka(44, True), fill=BIALY)
    # siatka ikon jak na Androidzie (4 kolumny) - zwykle szare "inne apki" + nasze
    ik = 150; kol = 4; odst = (W - kol * ik) / (kol + 1)
    inne = [(66, 133, 244), (251, 188, 5), (52, 168, 83), (234, 67, 53), (120, 120, 130), (0, 150, 136), (156, 39, 176), (255, 112, 67)]
    etyk = ['Poczta', 'Zdjęcia', 'Mapy', 'Kalendarz', 'Ustawienia', 'Pogoda', 'Muzyka', 'Notatki']
    y0 = 760; i = 0
    for rz in range(3):
        for k in range(kol):
            x = int(odst + k * (ik + odst)); y = y0 + rz * 290
            if rz < 2:
                d.ellipse([x, y, x + ik, y + ik], fill=inne[i % 8]); lab = etyk[i % 8]
            elif k < 3:
                # Android przycina ikone do kola/zaokraglonego kwadratu - pokazujemy kolo (najczestsze)
                m = Image.new('L', (ik * 4, ik * 4), 0)
                ImageDraw.Draw(m).ellipse([0, 0, ik * 4, ik * 4], fill=255)
                m = m.resize((ik, ik), Image.LANCZOS)
                src = loga[k].resize((int(ik * 1.15), int(ik * 1.15)), Image.LANCZOS)
                o = (src.width - ik) // 2
                src = src.crop((o, o, o + ik, o + ik))
                im.paste(src, (x, y), m)
                lab = 'Appteka ' + str(k + 1)
            else:
                d.ellipse([x, y, x + ik, y + ik], fill=(90, 90, 100)); lab = 'Aparat'
            f = czcionka(32)
            tw = d.textlength(lab, font=f)
            d.text((x + (ik - tw) / 2, y + ik + 14), lab, font=f, fill=BIALY)
            i += 1
    d.text((60, 1700), 'Dolny rząd: tak wyglądają w prawdziwym rozmiarze', font=czcionka(34), fill=(220, 220, 235))
    d.text((60, 1750), '(Android przycina ikonę np. do koła).', font=czcionka(34), fill=(220, 220, 235))
    d.rounded_rectangle([60, 1960, W - 60, 2060], radius=50, fill=(255, 255, 255, 60), outline=(200, 200, 220), width=2)
    d.text((110, 1988), 'Szukaj', font=czcionka(40), fill=(200, 200, 220))
    return im


if __name__ == '__main__':
  loga = [f().resize((R, R), Image.LANCZOS) for f in (logo1, logo2, logo3)]
  for lg, nz in zip(loga, ['logo-1-kapsulka', 'logo-2-litera-a', 'logo-3-blister']):
    lg.save(f'{OUT}/{nz}.png')
  podglad(loga).save(f'{OUT}/podglad-telefon.png')
  print('gotowe:', OUT)
