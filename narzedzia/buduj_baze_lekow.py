"""Buduje leki.json (kod kreskowy -> lek) z publicznego Rejestru Produktow Leczniczych.
Uzycie: python3 buduj_baze_lekow.py rpl.xml ../leki.json
rpl.xml pobierz z:
https://rejestrymedyczne.ezdrowie.gov.pl/api/rpl/medicinal-products/public-pl-report/6.0.0/overall.xml
"""
import sys, json, xml.etree.ElementTree as ET
NS = '{http://rejestry.ezdrowie.gov.pl/rpl/eksport-danych-v6.0.0}'
src, out = sys.argv[1], sys.argv[2]
prods, packs, date = [], [], ''
for ev, el in ET.iterparse(src, events=('start', 'end')):
    if ev == 'start' and el.tag == NS + 'produktyLecznicze':
        date = el.get('stanNaDzien', '')
    if ev != 'end' or el.tag != NS + 'produktLeczniczy':
        continue
    if el.get('rodzajPreparatu') == 'ludzki':
        rows = []
        for op in el.iter(NS + 'opakowanie'):
            g = (op.get('kodGTIN') or '').lstrip('0')
            if not g or op.get('skasowane') == 'TAK':
                continue
            j = op.find(f'{NS}jednostkiOpakowania/{NS}jednostkaOpakowania')
            n = u = ''
            if j is not None:
                # np. "28 tabl." albo "1 butelka 100 ml"
                n, u = j.get('liczbaOpakowan', ''), j.get('rodzajOpakowania', '')
                if j.get('pojemnosc'):
                    u = f"{u} {j.get('pojemnosc')} {j.get('jednostkaPojemnosci','')}".strip()
            rows.append([g, n, u, op.get('kategoriaDostepnosci', '')])
        if rows:
            i = len(prods)
            prods.append([el.get('nazwaProduktu', ''), el.get('moc', ''),
                          el.get('nazwaPostaciFarmaceutycznej', ''),
                          el.get('nazwaPowszechnieStosowana', '')])
            packs += [[r[0], i] + r[1:] for r in rows]
    el.clear()
with open(out, 'w', encoding='utf-8') as f:
    json.dump({'stan': date, 'p': prods, 'o': packs}, f, ensure_ascii=False, separators=(',', ':'))
print(len(prods), 'produktow,', len(packs), 'opakowan, stan na', date)
