// Sprawdzian na emulatorze Androida: czy przypomnienie przychodzi przy zamkniętej apce, bez internetu i po restarcie telefonu.
// Użycie: node aplikacja/test/emulator.js app-debug.apk nowsza-wersja.apk   (zrzuty ekranu trafiają do ./zrzuty)
const {execFileSync}=require('child_process'),fs=require('fs');
const PKG='io.github.michaellow44.appteka',apk=process.argv[2],nowa=process.argv[3];
const adb=(...a)=>execFileSync('adb',a,{encoding:'utf8',maxBuffer:64e6}),sh=c=>adb('shell',c);
const spij=ms=>new Promise(r=>setTimeout(r,ms)),pad=n=>String(n).padStart(2,'0');
fs.mkdirSync('zrzuty',{recursive:true});
const zrzut=n=>fs.writeFileSync(`zrzuty/${n}.png`,execFileSync('adb',['exec-out','screencap','-p'],{maxBuffer:64e6}));
let bledy=0;const ok=(w,t)=>{console.log((w?'OK    ':'BŁĄD  ')+t);if(!w)bledy++};
const czekaj=async(f,s,co=1000)=>{const k=Date.now()+s*1000;for(;;){try{const v=await f();if(v)return v}catch{}if(Date.now()>k)return null;await spij(co)}};
const powiad=()=>sh('dumpsys notification --noredact');
const widac=t=>powiad().split('NotificationRecord(').slice(1).some(r=>r.includes('pkg='+PKG)&&r.includes(t));
let ws,nr=0;const cz=new Map();
async function polacz(){
  const pid=await czekaj(()=>sh(`pidof ${PKG}`).trim(),30);
  await czekaj(()=>sh('cat /proc/net/unix').includes('webview_devtools_remote_'+pid),30);
  adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
  const s=await czekaj(async()=>(await(await fetch('http://127.0.0.1:9222/json')).json()).find(x=>x.url.startsWith('https://localhost')),30);
  ws=new WebSocket(s.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});
  ws.onmessage=e=>{const m=JSON.parse(e.data);cz.get(m.id)?.(m)};
  await czekaj(()=>js('!!document.querySelector("#main")?.innerHTML'),30);
}
const js=async w=>{const id=++nr,p=new Promise(r=>cz.set(id,r));ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:w,awaitPromise:true,returnByValue:true,userGesture:true}}));
  const m=await p;if(m.result.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails));return m.result.result.value};
const start=async()=>{sh(`am start -W -n ${PKG}/.MainActivity`);await polacz()};
const tel=()=>sh("date '+%Y-%m-%d'").trim();
const plus=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const zegar=(d,g)=>{const[y,m,dd]=d.split('-');sh(`date ${m}${dd}${g.replace(':','')}${y}.30`)};
const budzik=()=>{const m=sh('dumpsys alarm').split('\n');return m.filter(l=>l.includes('BUDZIK')).length};
const lek=(n,data)=>({id:'t'+n,typ:'l',nazwa:n,moc:'5 mg',jedn:'tabl.',op:'30',stan:'300',stanData:tel(),kod:'',plan:{r:'1',p:'0',w:'0',tryb:'d',co:2,dni:[],start:tel()},uwagi:'',rx:true,rxStan:'mam',pk:{on:false,dni:7},pw:{on:true,dni:14,data}});
const wczytaj=async(leki,recepty=[])=>{const k=JSON.stringify({S:{meds:leki,recepty},myCodes:{}});
  await js(`document.querySelector('nav [data-v=ustaw]').click();document.querySelector('details').open=true;document.querySelector('[data-a=imp]').click();document.getElementById('impt').value=${JSON.stringify(k)};document.querySelector('[data-f=impok]').click()`);await spij(1500)};
const zamknij=async()=>{ws.close();sh('input keyevent HOME');await spij(2000);sh(`am kill ${PKG}`);await spij(1000);
  try{sh(`kill -9 $(pidof ${PKG})`)}catch{} // system tak samo ubija apkę w tle, gdy brakuje pamięci
  await spij(1000);return!(()=>{try{return sh(`pidof ${PKG}`).trim()}catch{return''}})()};
// co widać na ekranie; komunikat „… isn't responding” o innym programie emulatora zasłania resztę, więc go zamykamy
const ekran=()=>{sh('uiautomator dump /sdcard/u.xml');const x=sh('cat /sdcard/u.xml'),m=x.match(/aerr_(?:wait|close)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
  if(m){console.log('zamykam:',x.match(/text="([^"]*responding)/)?.[1]);if(/Appteka/.test(x))ok(false,'Appteka przestała odpowiadać');sh(`input tap ${Math.round((+m[1]+ +m[3])/2)} ${Math.round((+m[2]+ +m[4])/2)}`);return''}return x};
// gdy otwarta jest klawiatura, pierwsze Wstecz chowa tylko ją (tak działa Android), dopiero drugie trafia do apki
const klaw=()=>/mInputShown=true/.test(sh('dumpsys input_method'));
const wstecz=async()=>{await spij(1000);if(klaw()){sh('input keyevent BACK');await czekaj(()=>!klaw(),10)}sh('input keyevent BACK');await spij(1500)};
(async()=>{
  adb('root');await spij(3000);adb('wait-for-device');
  sh('settings put global hide_error_dialogs 1'); // np. „Pixel Launcher isn't responding” zasłaniało okno zgody
  sh('settings put global auto_time 0');sh('settings put global stay_on_while_plugged_in 3');
  adb('install','-r',apk);
  await start();await spij(3000);zrzut('1-start');
  ok(await js('Capacitor.Plugins.Przypomnienia.stan().then(s=>s.stan)')==='pytaj','nowa apka nie ma jeszcze zgody na powiadomienia');
  const D=tel();
  await wczytaj([lek('Alfa',plus(D,1)),lek('Beta',plus(D,2)),lek('Gamma',plus(D,3)),lek('Delta',plus(D,4))]);zrzut('2-prosba-o-zgode');
  ok(/GrantPermissions|permissioncontroller/.test(sh('dumpsys activity activities | grep -i resumed')),'po wczytaniu kopii telefon pyta o zgodę');
const b=await czekaj(()=>{return ekran().match(/permission_allow_button"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]/)},20);
  if(b)sh(`input tap ${Math.round((+b[1]+ +b[3])/2)} ${Math.round((+b[2]+ +b[4])/2)}`);else console.log('nie widać przycisku zgody:',sh('cat /sdcard/u.xml').slice(0,3000));
  await czekaj(()=>js('Capacitor.Plugins.Przypomnienia.stan().then(s=>s.stan==="tak")'),15);  ok(await js('Capacitor.Plugins.Przypomnienia.stan().then(s=>s.stan)')==='tak','zgoda przyjęta');
  if(bledy){zrzut('blad');process.exit(1)} // bez zgody dalsze próby nie mają sensu
  await js('document.getElementById("toast").style.display="none"');zrzut('3-przypomnienia');
  ok(budzik()>0,'telefon ma ustawiony budzik');
  ok(!widac('Alfa'),'nic nie przychodzi przed czasem');
  // skaner na żywo
  sh(`pm grant ${PKG} android.permission.CAMERA`);
  await js(`document.querySelector('nav [data-v=leki]').click();document.querySelector('[data-a=scan]').click()`);
  ok(await czekaj(()=>js('document.querySelector(".scan video")?.videoWidth>0'),30),'skaner: obraz z aparatu i czytnik kodów działają');await spij(1500);zrzut('4-skaner');
  await wstecz();ok(await js('!document.querySelector(".scan")&&!document.hidden'),'Wstecz zamyka skaner');
  // numer z pudełka -> nazwa z rejestru
  await js(`document.querySelector('[data-a=add]').click();const n=document.getElementById('f_nazwa');n.value='Bisocard';n.dispatchEvent(new Event('input',{bubbles:true}))`);
  ok(await czekaj(()=>js('document.querySelectorAll("#hits .hit").length>0'),20),'baza leków podpowiada nazwy');zrzut('5-formularz');
  await wstecz();ok(await js('!document.getElementById("dlg").open&&!document.hidden'),'Wstecz zamyka okienko');
  ok(await czekaj(()=>js('caches.open("appteka-baza").then(c=>c.match("https://michaellow44.github.io/Appteka/leki.json")).then(r=>!!r)'),60),'świeża baza leków pobiera się ze strony');
  // próbne powiadomienie
  await js('Capacitor.Plugins.Przypomnienia.proba()');ok(await zamknij(),'apka zamknięta');
  const t0=Date.now();ok(await czekaj(()=>widac('To jest próba'),150),`próbne powiadomienie przy zamkniętej apce (po ${Math.round((Date.now()-t0)/1000)} s)`);
  // bez internetu, apka zamknięta, następnego dnia o 9:00
  sh('svc wifi disable');sh('svc data disable');
  zegar(plus(D,1),'08:59');await spij(8000);ok(!widac('Alfa'),'o 8:59 jeszcze nic');
  ok(await czekaj(()=>widac('Alfa'),240),'o 9:00 przychodzi przypomnienie: apka zamknięta, brak internetu');ok(!widac('Beta'),'tylko to, które przypada tego dnia');
  sh('cmd statusbar expand-notifications');await spij(2500);zrzut('6-powiadomienie');sh('cmd statusbar collapse');
  // aktualizacja z apki: serwer na tym komputerze udaje stronę z nową wersją
  sh('svc wifi enable');sh('svc data enable');await spij(6000);
  const plik=fs.readFileSync(nowa),opis={kod:99,wersja:'9.9',opis:'Próba',sha256:require('crypto').createHash('sha256').update(plik).digest('hex')};
  const srv=require('http').createServer((q,r)=>q.url==='/wersja.json'?r.end(JSON.stringify(opis)):q.url==='/Appteka.apk'?r.end(plik):(r.statusCode=404,r.end())).listen(8099);
  const kod=()=>+sh(`dumpsys package ${PKG}`).match(/versionCode=(\d+)/)[1],gora=()=>sh('dumpsys activity activities | grep -i resumed');
  const dotknij=async re=>{const m=await czekaj(()=>{return ekran().match(new RegExp('text="('+re+')"[^>]*?bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]'))},30);
    if(m)sh(`input tap ${Math.round((+m[2]+ +m[4])/2)} ${Math.round((+m[3]+ +m[5])/2)}`);return m};
  await start();ok(await czekaj(()=>js('!!document.querySelector("[data-a=aktual]")'),40),'apka pokazuje „Jest aktualizacja”');zrzut('9-aktualizacja');
  const przed=kod();await js('document.querySelector("[data-a=aktual]").click()');
  ok(await czekaj(()=>/ManageExternalSources|ManageAppExternalSources|settings/i.test(gora()),20),'pierwszy raz: telefon pyta o zgodę na instalowanie');
  sh(`appops set ${PKG} REQUEST_INSTALL_PACKAGES allow`);sh('input keyevent BACK');
  ok(await dotknij('Update|UPDATE|Install|Zaktualizuj'),'telefon pyta, czy zainstalować');
  ok(await czekaj(()=>kod()===99,60),`aktualizacja zainstalowana (wersja ${przed} -> 99)`);
  srv.closeAllConnections?.();srv.close();await start();ok(await js('document.querySelector("#hsub").textContent.startsWith("4 na liście")'),'po aktualizacji leki zostały');
  ok(await js('Capacitor.Plugins.Przypomnienia.stan().then(s=>s.stan)')==='tak'&&budzik()>0,'po aktualizacji powiadomienia nadal włączone');
  await zamknij();sh('svc wifi disable');sh('svc data disable');
  // restart telefonu, apki nikt nie otwiera
  adb('reboot');await spij(15000);adb('wait-for-device');await czekaj(()=>sh('getprop sys.boot_completed').trim()==='1',240,3000);await spij(20000);
  adb('root');await spij(3000);adb('wait-for-device');
  ok(await czekaj(()=>budzik()>0,90),'po restarcie telefonu budzik wraca bez otwierania apki');
  zegar(plus(D,2),'08:59');ok(await czekaj(()=>widac('Beta'),240),'po restarcie przypomnienie przychodzi o 9:00');
  // telefon wyłączony o 9:00 (przeskok zegara o ponad dobę)
  zegar(plus(D,3),'15:00');ok(await czekaj(()=>widac('Gamma'),60),'przegapiona godzina: przypomnienie przychodzi zaraz potem');ok(!widac('Delta'),'jutrzejsze czeka');
  // start bez internetu, dane na miejscu; lek usunięty = powiadomienie znika
  await start();ok(await js('document.querySelector("#hsub").textContent.startsWith("4 na liście")'),'apka uruchamia się bez internetu, dane są');zrzut('7-bez-internetu');
  await wczytaj([lek('Delta',plus(D,4))]);ok(!widac('Gamma'),'załatwione przypomnienie znika z paska');
  // lek z dwoma terminami "Wykupić": naraz na pasku tylko jedno powiadomienie
  const ile=t=>powiad().split('NotificationRecord(').slice(1).filter(r=>r.includes('pkg='+PKG)&&new RegExp('android.text=\\S+ \\([^)]*'+t).test(r)).length;
  const dwa=(n,stan)=>({...lek(n,''),stan:String(stan),pk:{on:true,dni:7},pw:{on:true,dni:14,data:''}}),rec=n=>({id:'r'+n,nazwa:'Recepta '+n,wyst:tel(),do:plus(tel(),60),poz:[{med:'t'+n,ile:1,wyk:0}]});
  await wczytaj([dwa('Epsilon',3),dwa('Zeta',14)],[rec('Epsilon'),rec('Zeta')]);
  console.log('Epsilon:',ile('Epsilon'),'Zeta:',ile('Zeta'));
  ok(ile('Epsilon')===1,'oba terminy minęły: jedno powiadomienie');ok(ile('Zeta')===1,'pierwszy termin minął: jedno powiadomienie');
  const dzis=tel();
  await zamknij();zegar(plus(dzis,8),'15:00');await spij(8000);
  console.log('Zeta po drugim terminie:',ile('Zeta'));ok(ile('Zeta')===1,'drugi termin zastępuje pierwszy zamiast się dokładać');
  await start();
  sh('cmd uimode night yes');await spij(2500);await js(`document.querySelector('nav [data-v=leki]').click()`);await spij(500);zrzut('8-ciemny');
  console.log(bledy?`\nNie przeszło: ${bledy}`:'\nWszystko działa');process.exit(bledy?1:0);
})().catch(e=>{console.error(e);try{zrzut('blad')}catch{}process.exit(1)});
