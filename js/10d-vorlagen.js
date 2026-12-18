"use strict";
/* ================== Vorlagen für Klassen („k“) und Korrekturen („a“) ==================
   Liegen verschlüsselt bei den Daten (DB.vorl). Beim ersten Mal sind ein paar Beispiele da, alle frei änder- und löschbar. */
function VL(art){if(!DB.vorl){const m=(system,ausgabe,gew,ka,md,arten={})=>({system,ausgabe,gew,nKA:ka,nKA1:ka,nKA2:ka,nM:md,nM1:md,nM2:md,tests:!!arten.t,gfs:!!arten.gfs,arten}),test=(mode,f,p)=>({on:true,n1:3,n2:3,mode,f,p,rule:"alle",min:2,drop:0});
    const a=(art,max,nA,x={})=>({art,artN:"",sa:"BG: Eingangsklasse",saG:"BG: Eingangsklasse",max,maxG:max,nA,st:.5,mdl:false,abz:false,abzN:"Abzug Sprache",nK:0,einzel:true,...x});
    if(typeof CFG.vorlagen==="function"){DB.vorl=CFG.vorlagen({m,test,a,uid});return DB.vorl[art]}
    DB.vorl={k:[{id:uid(),name:"Hauptfach mit Tests",set:m("Noten","Jahresschnitt",60,2,2,{t:test("p",1,20)})},{id:uid(),name:"Nebenfach",set:m("Noten","Jahresschnitt",50,1,2)},{id:uid(),name:"Kursstufe",set:m("NP","Halbjahre",50,1,2)},{id:uid(),name:"Praxisfach",set:m("Noten","Jahresschnitt",20,1,1,{pk:{on:true,n1:2,n2:2,mode:"p",f:1,p:60}})}],
     a:[{id:uid(),name:"Kurztest",cfg:a("t",20,1)},{id:uid(),name:"Aufsatz mit Abzug",cfg:a("ka",100,4,{abz:true})},...(CFG.vorlagePflege?[{id:uid(),name:"Pflege",cfg:a("ka",45,6,{sa:"Pflege: 3BFP",saG:"Pflege: 3BFP"})}]:[])]}}
  return DB.vorl[art]}
const vFrei=(art,nm)=>{let n=nm,i=2;while(VL(art).some(v=>v.name===n))n=`${nm} ${i++}`;return n};
const vText=(art,v)=>{if(art==="k"){const s=v.set;return [{Noten:"Viertelnoten",Dezimal:"Dezimalnoten",NP:"Notenpunkte"}[s.system],`${nKAh(s,1)+nKAh(s,2)} KA`,`${nMh(s,1)+nMh(s,2)} mdl.`,gewText(s)].join(" · ")}
  const c=v.cfg;return [c.artN||KARTEN[c.art],c.nK?`${kf(c.maxG)} Punkte gesamt, mit ${c.nK} KuK`:`${kf(c.max)} Punkte`,`${c.nA} Aufgabe${c.nA>1?"n":""}`,c.nK?c.saG:c.sa,c.mdl?"mdl. Note":"",c.abz?c.abzN:"",hilfenText(c.hilfen)].filter(Boolean).join(" · ")};
/* Schnellauswahl: „Ohne“ und alle Vorlagen als Knöpfe, dahinter die Verwaltung */
const vPills=(art,id,lab,kurz)=>`<div class="vpl"><span class="vpt">${lab}</span><span class="vpb"><button type="button" class="pill2 ${id?"":"on"}" data-vl="">${lab==="Vorlage"?"Ohne":"Aktuelle Werte"}</button>${VL(art).map(v=>`<button type="button" class="pill2 ${v.id===id?"on":""}" data-vl="${v.id}" title="${esc(vText(art,v))}">${esc(v.name)}</button>`).join("")}</span>${kurz?"":`<button type="button" class="vpv" data-vv>Verwalten</button>`}</div>`;
function vBind(d,art,wahl,neu){d.querySelectorAll("[data-vl]").forEach(b=>b.onclick=()=>wahl(VL(art).find(v=>v.id===b.dataset.vl)||null));
  const v=d.querySelector("[data-vv]");if(v)v.onclick=()=>openVorlagen(art,()=>{const box=d.querySelector(".vpl");if(neu)neu();else if(box){const on=box.querySelector(".on"),t=document.createElement("div");t.innerHTML=vPills(art,on&&on.dataset.vl,box.querySelector(".vpt").textContent);box.replaceWith(t.firstChild);vBind(d,art,wahl,neu)}})}
function openVorlagen(art="k",zu){const d=dialog(`<div id="vob"></div>`,()=>{});d.classList.add("vdlg");
  const bearb=v=>{const fertig=()=>draw();if(art==="k")openSettings(null,{vorl:v,set:v.set||null,fertig});else openNewKorr({vorl:v,fertig})};
  const draw=()=>{const l=VL(art);d.querySelector("#vob").innerHTML=`<div class="dlg"><div class="ohead"><h2 style="flex:1">Vorlagen</h2><button class="ib" id="vx" aria-label="Schließen">✕</button></div>
    <div class="row" style="justify-content:space-between"><span class="seg"><button class="${art==="k"?"on":""}" data-va="k">Klassen</button><button class="${art==="a"?"on":""}" data-va="a">Korrekturen</button></span><span class="row" style="gap:6px"><button class="btn" id="vexp" title="Alle Vorlagen als Datei sichern">${I.exp}Exportieren</button><label class="btn" style="flex-direction:row;color:var(--ink)" title="Vorlagen aus einer Datei hinzufügen">Importieren …<input type="file" id="vimp" hidden></label><button class="btn pri" id="vn">${I.plus}Neue Vorlage</button></span></div>
    <p class="note" style="margin:0">${art==="k"?"Anzahl der Leistungen, Notensystem und Gewichtung. Beim Anlegen einer Klasse mit einem Klick gewählt.":"Art der Arbeit, Punkte, Notenschlüssel und Zusätze. Beim Anlegen einer Korrektur mit einem Klick gewählt."} Änderungen wirken nicht auf schon Angelegtes.</p>
    <div class="vli">${l.map(v=>`<div class="vze" data-v="${v.id}"><button class="vna" data-a="b"><b>${esc(v.name)}</b><span>${esc(vText(art,v))}</span></button><button class="ib" data-a="d" title="Duplizieren" aria-label="${esc(v.name)} duplizieren">⧉</button><button class="ib" data-a="l" title="Löschen" aria-label="${esc(v.name)} löschen">✕</button></div>`).join("")||`<div class="empty"><b>Noch keine Vorlage.</b><span class="note">Lege eine neue an oder speichere eine fertige ${art==="k"?"Klasse":"Korrektur"} als Vorlage.</span></div>`}</div></div>`;
    d.querySelector("#vx").onclick=()=>d.close();d.querySelectorAll("[data-va]").forEach(b=>b.onclick=()=>{art=b.dataset.va;draw()});d.querySelector("#vn").onclick=()=>bearb({});
    d.querySelector("#vexp").onclick=()=>vExport();
    d.querySelector("#vimp").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;await vImport(await f.text(),f.name);draw()};
    d.querySelectorAll("[data-v] [data-a]").forEach(b=>b.onclick=async()=>{const v=l.find(x=>x.id===b.closest("[data-v]").dataset.v),a=b.dataset.a;
      if(a==="b")return bearb(v);if(a==="d"){l.splice(l.indexOf(v)+1,0,{...JSON.parse(JSON.stringify(v)),id:uid(),name:vFrei(art,v.name+" – Kopie")})}
      if(a==="l"){if(!(await askYesNo(`Vorlage „${v.name}“ löschen?`,`Klassen und Korrekturen, die damit angelegt wurden, bleiben unverändert.`,"Ja, löschen")))return;l.splice(l.indexOf(v),1)}save();draw()})};
  d.addEventListener("close",()=>{if(zu)zu()});draw()}

/* Vorlagen als Datei: sichern und wiederherstellen (Klassen- und Korrektur-Vorlagen, ohne Schülerdaten) */
function vExport(){const o={app:"NotiQ-Vorlagen",v:1,at:new Date().toISOString(),k:VL("k").map(({id,...x})=>x),a:VL("a").map(({id,...x})=>x)};
  download(new Blob([JSON.stringify(o,null,1)],{type:"application/json"}),`${DATEI}-Vorlagen.json`)}
async function vImport(txt,fname){let o;try{o=JSON.parse(txt)}catch(e){o=null}
  if(!o||!(Array.isArray(o.k)||Array.isArray(o.a))){toast(`„${fname}“ ist keine Vorlagen-Datei`);return}
  const neu={k:(o.k||[]).filter(v=>v&&v.name&&v.set),a:(o.a||[]).filter(v=>v&&v.name&&v.cfg)},n=neu.k.length+neu.a.length;
  const gleich=[...neu.k.filter(v=>VL("k").some(x=>x.name===v.name)),...neu.a.filter(v=>VL("a").some(x=>x.name===v.name))].length;
  if(!n){toast("Die Datei enthält keine Vorlagen");return}
  let ersetzen=true;if(gleich)ersetzen=await askYesNo("Vorlagen importieren",`Die Datei enthält ${n} Vorlage${n>1?"n":""}. ${gleich} davon ${gleich>1?"heißen":"heißt"} genauso wie vorhandene. Ersetzen oder als Kopie dazulegen?`,"Gleichnamige ersetzen",false,"Als Kopie dazulegen");
  for(const art of ["k","a"])for(const v of neu[art]){const l=VL(art),i=l.findIndex(x=>x.name===v.name),x={...JSON.parse(JSON.stringify(v)),id:uid()};
    if(i>=0&&ersetzen)l[i]=x;else{if(i>=0)x.name=vFrei(art,v.name);l.push(x)}}
  save();toast(`${n} Vorlage${n>1?"n":""} importiert`)}
