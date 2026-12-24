/* Zrzuty ekranu Appteki do sklepu Google Play (telefon, pion).
   Użycie (z folderu appteka/): node narzedzia/zrzuty_google_play.js
   Wymaga: Node + Playwright z Chromium (npm i playwright && npx playwright install chromium) i internetu (czcionka Manrope).
   Wynik: sklep/zrzuty/*.png – 1080x1920 px (9:16), PNG bez przezroczystości.

   Ekrany to prawdziwa aplikacja (index.html) z przykładowymi danymi z tego pliku.
   Jedyny element rysowany: obraz z aparatu na ekranie skanera (zmyślone pudełko, funkcja kamera). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const APKA = path.join(__dirname, '..'), WYNIK = path.join(APKA, 'sklep', 'zrzuty');
const W = 1080, H = 1920;                          // rozmiar grafiki
const EKRAN = { width: 416, height: 680 }, SKALA = 2.25; // ekran apki: 936x1530 px w grafice
const PALETA = { tlo: '#1f8a5b', tekst: '#ffffff' };
const TERAZ = '2027-01-12T09:00:00';               // stały zegar = zawsze ten sam wynik
const DZIS = TERAZ.slice(0, 10);

// ---------- dane przykładowe (nazwy substancji, bez marek) ----------
const lek = (id, nazwa, moc, op, stan, [r, p, w], x = {}) => ({
  id, typ: 'l', nazwa, moc, jedn: 'tabl.', op: String(op), stan: String(stan), stanData: DZIS, kod: '',
  plan: { r, p, w, tryb: 'd', co: 2, dni: [1, 2, 3, 4, 5, 6, 0], start: DZIS }, uwagi: '',
  rx: true, rxStan: 'mam', pk: { on: true, dni: 7 }, pw: { on: false, dni: 14, data: '' }, ...x });
const DANE = {
  meds: [
    lek('ram', 'Ramipryl', '5 mg', 28, 5, ['1', '0', '0'], { rxStan: 'brak', pk: { on: true, dni: 4 } }),
    lek('met', 'Metformina', '500 mg', 60, 46, ['1', '0', '1'], { uwagi: 'w trakcie posiłku', pw: { on: true, dni: 14, data: '2027-01-28' } }),
    lek('ato', 'Atorwastatyna', '20 mg', 30, 12, ['0', '0', '1']),
    lek('d3', 'Witamina D3', '2000 j.m.', 60, 41, ['1', '0', '0'], { typ: 's', jedn: 'kaps.', rx: false, uwagi: 'po śniadaniu' }),
    lek('mag', 'Magnez', '100 mg', 50, 33, ['0', '1', '0'], { typ: 's', rx: false, uwagi: 'po obiedzie' }),
  ],
  recepty: [
    { id: 'r1', nazwa: 'Kardiolog', wyst: '2026-12-10', do: '2027-03-10', poz: [{ med: 'ram', ile: 3, wyk: 1 }, { med: 'ato', ile: 3, wyk: 2 }] },
    { id: 'r2', nazwa: 'Diabetolog', wyst: '2026-12-15', do: '2027-06-15', poz: [{ med: 'met', ile: 6, wyk: 2 }] },
  ],
};

// ---------- ekrany: plik, podpis, zakładka, czynność ----------
const EKRANY = [
  { plik: '1-plan', podpis: 'Plan leków<br>na każdy dzień', tab: 'dzis' },
  { plik: '2-zapas', podpis: 'Zobacz, do kiedy<br>starczy zapasu', tab: 'leki' },
  { plik: '3-skaner', podpis: 'Dodaj lek<br>skanem z pudełka', tab: 'leki',
    akcja: async p => { await p.click('[data-a=scan]'); await p.waitForSelector('.scan video'); await p.waitForTimeout(800); } },
  { plik: '4-recepty', podpis: 'Recepty: co jeszcze<br>do wykupienia', tab: 'recepta' },
  { plik: '5-przypomnienia', podpis: 'Przypomnienia<br>o lekach i wizytach', tab: 'ustaw' },
];

// obraz z aparatu: zmyślone pudełko witaminy na blacie (kod kreskowy jest celowo nieprawdziwy)
function kamera() {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1330;
  const x = c.getContext('2d');
  const wiel = (pkt, kolor) => { x.fillStyle = kolor; x.beginPath(); pkt.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  const rysuj = () => {
    const g = x.createLinearGradient(0, 0, 900, 1330); g.addColorStop(0, '#cdb89d'); g.addColorStop(1, '#a88d6c');
    x.fillStyle = g; x.fillRect(0, 0, 900, 1330);
    x.save(); x.translate(450, 640); x.rotate(-0.05);
    x.shadowColor = '#0007'; x.shadowBlur = 50; x.shadowOffsetY = 30; x.fillStyle = '#fff'; x.fillRect(-330, -450, 660, 760); x.shadowColor = 'transparent';
    wiel([[-330, -450], [330, -450], [290, -530], [-290, -530]], '#dfe7ea');             // górna klapka
    x.fillStyle = '#fbfcfc'; x.fillRect(-330, -450, 660, 760);
    x.fillStyle = '#f0a030'; x.fillRect(-330, -450, 660, 26); x.fillRect(-330, 284, 660, 26);
    x.fillStyle = '#0b2a3a'; x.font = '800 58px Manrope'; x.fillText('Witamina D3', -285, -335);
    x.fillStyle = '#5a7180'; x.font = '600 32px Manrope'; x.fillText('2000 j.m. · 60 kapsułek', -285, -280);
    let s = 7, a = -210; x.fillStyle = '#111';                                            // paski kodu
    while (a < 200) { s = s * 73 % 101; const b = 4 + s % 3 * 4; x.fillRect(a, -100, b, 250); a += b + 4 + (s >> 3) % 3 * 4; }
    x.font = '600 34px monospace'; x.textAlign = 'center'; x.fillText('0 000000 000000', 0, 200); x.textAlign = 'left';
    x.restore();
  };
  rysuj(); setInterval(rysuj, 100);
  navigator.mediaDevices.getUserMedia = async () => c.captureStream(10);
}

const TYPY = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const serwer = http.createServer((q, o) => {
  const f = path.join(APKA, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { o.writeHead(e ? 404 : 200, { 'Content-Type': TYPY[path.extname(f)] || 'application/octet-stream' }); o.end(e ? '' : d); });
});

(async () => {
  await new Promise(r => serwer.listen(0, '127.0.0.1', r));
  const adres = `http://127.0.0.1:${serwer.address().port}/`;
  fs.mkdirSync(WYNIK, { recursive: true });
  const b = await chromium.launch();
  try {
    const apka = await b.newContext({ viewport: EKRAN, deviceScaleFactor: SKALA, isMobile: true, hasTouch: true, locale: 'pl-PL', timezoneId: 'Europe/Warsaw', colorScheme: 'light', serviceWorkers: 'block', permissions: ['notifications'] });
    await apka.addInitScript(d => localStorage.setItem('appteka.v1', d), JSON.stringify(DANE));
    await apka.addInitScript(kamera);
    const rama = await b.newPage({ viewport: { width: W, height: H } });
    for (const e of EKRANY) {
      const p = await apka.newPage();
      p.on('pageerror', x => { throw x; });
      await p.clock.setFixedTime(new Date(TERAZ + '+01:00'));
      await p.goto(adres + '#' + e.tab, { waitUntil: 'networkidle' });
      if (!await p.evaluate(async () => (await Promise.all([400, 600, 800].map(w => document.fonts.load(w + ' 16px Manrope', 'aż')))).every(f => f.length))) throw new Error('Brak czcionki Manrope (internet?)');
      if (e.akcja) await e.akcja(p);
      const png = (await p.screenshot()).toString('base64');
      await p.close();
      await rama.setContent(`<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@800&display=block" rel="stylesheet">
        <style>*{margin:0}body{width:${W}px;height:${H}px;background:${PALETA.tlo};overflow:hidden}
        h1{height:330px;display:grid;place-items:center;text-align:center;color:${PALETA.tekst};font:800 84px/1.15 Manrope;letter-spacing:-.02em}
        img{display:block;margin:0 auto;width:936px;height:1530px;border-radius:44px;box-shadow:0 20px 60px #0005}</style>
        <h1><span>${e.podpis}</span></h1><img src="data:image/png;base64,${png}">`, { waitUntil: 'networkidle' });
      await rama.evaluate(() => document.fonts.ready);
      await rama.screenshot({ path: path.join(WYNIK, e.plik + '.png') });
      console.log('gotowe:', e.plik + '.png');
    }
  } finally { await b.close(); serwer.close(); }
})().catch(e => { console.error(e); process.exit(1); });
