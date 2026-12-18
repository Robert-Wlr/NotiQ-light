"use strict";
/* ================== Konfiguration ==================
   Liest config.js (self.NOTIQ_CONFIG) und ergänzt fehlende Angaben. Hier nichts anpassen – dafür ist config.js da. */
const CFG=(()=>{
  const c=self.NOTIQ_CONFIG||{};
  const d={zusatz:"base",kennung:"notiq-base",dateiname:"",logo:"voll",ueberSeite:"",speicher:"verschluesselt",offline:true,
    bereiche:{muendlich:true,korrektur:true,export:true,timer:true},oberflaeche:{leiste:true,panel:true,schublade:true,liste:true,einzeln:true,spalte:true,schnell:true},vorlagePflege:true,
    start:{schuljahr:"",kuerzel:"",klassen:[],demo:false},
    klassenvorgabe:{system:"Noten",ausgabe:"Jahresschnitt",gew:75,nKA:2,nM:2,nKA1:2,nKA2:2,nM1:2,nM2:2,tests:false,gfs:false,arten:{t:{n1:2,n2:2,mode:"s",f:1,p:20,rule:"alle",min:2,drop:0}}},
    fachkuerzel:{"Deutsch":"D","Englisch":"E","Mathematik":"M","Gemeinschaftskunde":"GK","Kunst":"Ku","Musik":"Mu","Pflege":""}};
  const o={...d,...c};
  for(const k of ["bereiche","start","klassenvorgabe","oberflaeche"])o[k]={...d[k],...(c[k]||{})};
  if(o.speicher==="keiner")o.bereiche.korrektur=true;
  return o})();
const NAME="NotiQ"+(CFG.zusatz?" "+CFG.zusatz:"");             // sichtbarer Name
const KENNUNG=CFG.kennung;                                     // Vorsilbe für alles, was im Browser gespeichert wird
const DATEI=CFG.dateiname||NAME.replace(/[^\wäöüÄÖÜß]+/g,"-");  // Vorsilbe für Exporte und Sicherungen
const BEREICH=CFG.bereiche;
const bereichAn=m=>({mdl:BEREICH.muendlich,erst:BEREICH.korrektur,exp:BEREICH.export})[m]!==false;
/* Schuljahr aus dem Datum, Wechsel am 1. August; n=-1 → voriges */
function schuljahrHeute(n=0){const d=new Date(),j=d.getFullYear()-(d.getMonth()<7?1:0)+n;return `${j}/${String(j+1).slice(2)}`}
document.title=NAME;
for(const k of ["muendlich","korrektur","export","timer"])if(BEREICH[k]===false)document.body.classList.add("ohne-"+k);
if(!CFG.ueberSeite)document.body.classList.add("ohne-ueber");
