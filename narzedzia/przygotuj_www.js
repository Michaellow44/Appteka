// Kopiuje pliki apki (index.html, baza leków, czytnik kodów, ikona) do aplikacja/www,
// skąd Capacitor wkłada je do aplikacji na Androida. Jedno źródło dla strony i aplikacji.
// Użycie: node narzedzia/przygotuj_www.js
const fs=require('fs'),path=require('path');
const G=path.join(__dirname,'..'),W=path.join(G,'aplikacja','www');
fs.rmSync(W,{recursive:true,force:true});
for(const p of ['index.html','leki.json','lib','ikony/ikona-v2-192.png'])fs.cpSync(path.join(G,p),path.join(W,p),{recursive:true});
console.log('www gotowe');
