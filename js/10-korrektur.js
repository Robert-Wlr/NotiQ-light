"use strict";
/* ================== Korrektur (Notenrechner) ================== */
/* Rechenkern unverändert aus dem Notenrechner übernommen (gegen die persönliche Excel mit 3240 Fällen geprüft) */
const NR=(function(){

  const SCALES = {"2BFS":[[1,0.975],[1.25,0.945],[1.5,0.895],[1.75,0.845],[2,0.795],[2.25,0.745],[2.5,0.695],[2.75,0.645],[3,0.595],[3.25,0.545],[3.5,0.495],[3.75,0.445],[4,0.395],[4.25,0.345],[4.5,0.295],[4.75,0.245],[5,0.195],[5.25,0.145],[5.5,0.095],[5.75,0.045],[6,0.0]],"BK: Viertelnoten":[[1,0.966666666666667],[1.25,0.922222222222222],[1.5,0.877777777777778],[1.75,0.833333333333333],[2,0.788888888888889],[2.25,0.744444444444445],[2.5,0.7],[2.75,0.655555555555556],[3,0.611111111111111],[3.25,0.566666666666667],[3.5,0.511111111111111],[3.75,0.466666666666667],[4,0.411111111111111],[4.25,0.366666666666667],[4.5,0.311111111111111],[4.75,0.266666666666667],[5,0.211111111111111],[5.25,0.166666666666667],[5.5,0.111111111111111],[5.75,0.0666666666666667],[6,0.0]],"BK: Zehntelnoten":[[1,1.0],[1.1,0.983333333333333],[1.2,0.966666666666667],[1.3,0.933333333333333],[1.4,0.916666666666667],[1.5,0.9],[1.6,0.883333333333333],[1.7,0.866666666666667],[1.8,0.833333333333333],[1.9,0.816666666666667],[2,0.8],[2.1,0.783333333333333],[2.2,0.766666666666667],[2.3,0.733333333333333],[2.4,0.716666666666667],[2.5,0.7],[2.6,0.683333333333333],[2.7,0.666666666666667],[2.8,0.633333333333333],[2.9,0.616666666666667],[3,0.6],[3.1,0.583333333333333],[3.2,0.566666666666667],[3.3,0.533333333333333],[3.4,0.516666666666667],[3.5,0.5],[3.6,0.483333333333333],[3.7,0.466666666666667],[3.8,0.433333333333333],[3.9,0.416666666666667],[4,0.4],[4.1,0.383333333333333],[4.2,0.366666666666667],[4.3,0.333333333333333],[4.4,0.316666666666667],[4.5,0.3],[4.6,0.283333333333333],[4.7,0.266666666666667],[4.8,0.233333333333333],[4.9,0.216666666666667],[5,0.2],[5.1,0.183333333333333],[5.2,0.166666666666667],[5.3,0.133333333333333],[5.4,0.116666666666667],[5.5,0.1],[5.6,0.0833333333333333],[5.7,0.0666666666666667],[5.8,0.0333333333333333],[5.9,0.0166666666666667],[6,0.0]],"BG: Eingangsklasse":[[1,0.9],[1.25,0.86],[1.5,0.83],[1.75,0.79],[2,0.75],[2.25,0.71],[2.5,0.68],[2.75,0.64],[3,0.6],[3.25,0.56],[3.5,0.53],[3.75,0.49],[4,0.45],[4.25,0.41],[4.5,0.38],[4.75,0.34],[5,0.3],[5.25,0.26],[5.5,0.23],[5.75,0.2],[6,0.0]],"BG: Kursstufe":[[15,0.95],[14,0.9],[13,0.85],[12,0.8],[11,0.75],[10,0.7],[9,0.65],[8,0.6],[7,0.55],[6,0.5],[5,0.45],[4,0.4],[3,0.33],[2,0.27],[1,0.2],[0,0.0]],"Pflege: 3BFP":[[1,0.933],[1.1,0.918],[1.2,0.902],[1.3,0.887],[1.4,0.871],[1.5,0.856],[1.6,0.84],[1.7,0.824],[1.8,0.809],[1.9,0.793],[2,0.778],[2.1,0.761],[2.2,0.744],[2.3,0.728],[2.4,0.711],[2.5,0.694],[2.6,0.678],[2.7,0.661],[2.8,0.644],[2.9,0.628],[3,0.611],[3.1,0.596],[3.2,0.58],[3.3,0.564],[3.4,0.549],[3.5,0.533],[3.6,0.518],[3.7,0.502],[3.8,0.487],[3.9,0.471],[4,0.456],[4.1,0.428],[4.2,0.4],[4.3,0.372],[4.4,0.344],[4.5,0.317],[4.6,0.289],[4.7,0.261],[4.8,0.233],[4.9,0.206],[5,0.178],[5.1,0.16],[5.2,0.142],[5.3,0.124],[5.4,0.107],[5.5,0.089],[5.6,0.071],[5.7,0.053],[5.8,0.036],[5.9,0.018],[6,0.0]]};
  const TYPES = Object.keys(SCALES);
  /* Formate für eigene Schlüssel. Ein eigener Schlüssel hat als Basis ein Format („F:…“) oder einen Standard-Schlüssel (dessen Format gilt dann) */
  const stufen = (n, st) => Array.from({ length: Math.round(5 / st) + 1 }, (_, i) => Math.round((1 + i * st) * 100) / 100);
  const FORMATE = {
    "F:ganze": { n: "Ganze Noten", b: "1 · 2 · 3 · 4 · 5 · 6", g: stufen(6, 1), d: 0 },
    "F:halbe": { n: "Halbe Noten", b: "1 · 1,5 · 2 · 2,5 …", g: stufen(6, .5), d: 1 },
    "F:drittel": { n: "Drittelnoten", b: "1 · 1- · 2+ · 2 · 2- · 3+ …", g: [1, 1.3, 1.7, 2, 2.3, 2.7, 3, 3.3, 3.7, 4, 4.3, 4.7, 5, 5.3, 6], d: 0 },
    "F:viertel": { n: "Viertelnoten", b: "1 · 1,25 · 1,5 · 1,75 …", g: stufen(6, .25), d: 2 },
    "F:zehntel": { n: "Dezimalnoten", b: "1,0 · 1,1 · 1,2 · 1,3 …", g: stufen(6, .1), d: 1 },
    "F:punkte": { n: "Notenpunkte", b: "15 · 14 · 13 … 0", g: Array.from({ length: 16 }, (_, i) => 15 - i), d: 0 } };
  const STDFORMAT = { "BG: Kursstufe": "F:punkte", "Pflege: 3BFP": "F:zehntel", "BK: Zehntelnoten": "F:zehntel" };
  const formatOf = t => FORMATE[t] ? t : STDFORMAT[t] || "F:viertel";
  const isNP = t => formatOf(t) === "F:punkte";
  /* gleichmäßige Grenzen: beste Note ab p1, ausreichend (4 bzw. 5 NP) ab p4, schlechteste ab 0 (Angaben als Anteil 0–1) */
  function linear(fmt, p1, p4) {
    const np = fmt === "F:punkte";
    return FORMATE[fmt].g.map(g => { const x = np ? (15 - g) / 10 : (g - 1) / 3, rest = np ? (g / 5) : (6 - g) / 2;
      return [g, Math.round(Math.max(0, x <= 1 ? p1 - x * (p1 - p4) : p4 * rest) * 1e4) / 1e4]; });
  }
  const rowsOf = t => SCALES[t] || (FORMATE[t] ? linear(t, .95, .5) : null);

  const round = (x, d) => { const f = Math.pow(10, d); return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f; };
  // Excel MROUND(ROUND(x,6),step)
  function mround(x, step) { const v = round(x, 6); return Math.floor(v / step + 0.5 + 1e-9) * step; }

  function limits(type, max, step, custom) {
    const rows = custom || rowsOf(type); if (!rows || !(max > 0)) return [];
    const kurs = isNP(type);
    return rows.map(([g, pct]) => {
      const worst = kurs ? g === 0 : g === 6;
      return { g, pct, lim: worst ? 0 : mround(pct * max, step) };
    });
  }
  // Excel: INDEX(Note, MATCH(MAXIFS(Lim, Lim, "<="&P), Lim, 0))
  function gradeFor(lims, P) {
    if (typeof P !== "number" || isNaN(P) || !lims.length) return null;
    let best = null;
    for (const r of lims) if (r.lim <= P && (best === null || r.lim > best)) best = r.lim;
    if (best === null) return null;
    return lims.find(r => r.lim === best).g;
  }
  const num = v => (typeof v === "number" && isFinite(v)) ? v : null;
  function sum(arr) { const v = arr.filter(x => num(x) !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; }

  // Notenstufe 1-6 für die Verteilung
  function stufe(v, type, tie) {
    if (num(v) === null) return null;
    let k;
    if (isNP(type)) {
      const r = Math.round(v);
      k = r >= 13 ? 1 : r >= 10 ? 2 : r >= 7 ? 3 : r >= 4 ? 4 : r >= 1 ? 5 : 6;
    } else {
      const w = round(v, 2);
      k = tie === "schlechter" ? Math.round(w + 1e-9) : Math.ceil(w - 0.5 - 1e-9);
    }
    return Math.max(1, Math.min(6, k));
  }
  function finalGrade(note, abz, type) {
    if (num(note) === null || num(abz) === null) return null;
    const a = Math.abs(abz);
    return round(isNP(type) ? Math.max(0, note - a) : Math.min(6, note + a), 2);
  }
  function fmtGrade(g, type) {
    if (num(g) === null) return "";
    if (isNP(type)) return String(Math.round(g));
    const f = formatOf(type);
    if (f === "F:drittel" && FORMATE[f].g.includes(g)) { const b = Math.round(g); return b + (g < b ? "+" : g > b ? "-" : ""); }
    if (f === "F:ganze" || f === "F:halbe") return String(round(g, 2)).replace(".", ",");
    if (f === "F:zehntel" && Math.abs(g * 10 - Math.round(g * 10)) < 1e-9) return g.toFixed(1).replace(".", ",");
    let s = round(g, 2).toFixed(2); if (s.endsWith("0")) s = s.slice(0, -1);
    return s.replace(".", ",");
  }
  function fmtNum(v, dec) {
    if (num(v) === null) return "";
    let s = round(v, dec).toString(); return s.replace(".", ",");
  }
  function parseNum(s) {
    if (s === null || s === undefined) return null;
    s = String(s).trim().replace(/\s/g, "").replace(",", ".");
    if (s === "" || s === "-" || s === ".") return null;
    const v = Number(s); return isFinite(v) ? v : null;
  }
  const api = { FORMATE, formatOf, isNP, linear, rowsOf, SCALES, TYPES, limits, gradeFor, stufe, finalGrade, fmtGrade, fmtNum, parseNum, sum, round, mround, num };
  
return api;})();
/* Eine Auswertung ist ein Raster aus Bausteinen: Punkte je Aufgabe → Note, dazu wahlweise
   mdl (mündliche Note), abz (Notenabzug, z. B. für Sprache) und nK (weitere Kolleg:innen → Note Einzel und Note gesamt, z. B. Pflege).
   L.fach = Fach, L.art = Art der Arbeit (Schlüssel wie im Notenbuch), L.artN = eigener Name */
const KARTEN={ka:"Klassenarbeit",t:"Test",gfs:"GFS",pj:"Projekt",pk:"Praktische Arbeit",x:"Andere Leistung"};
const kFach=L=>L.fach||L.clsFach||"";
const kArt=L=>L.artN||KARTEN[L.art]||"Auswertung";
const kTitel=L=>[kArt(L),kFach(L)].filter(Boolean).join(" · ");
const kAbz=L=>!!L.abz&&!kG(L);
const kAbzN=L=>L.abzN||"Abzug";
const STEPN={1:"ganze Punkte",0.5:"halbe Punkte"};
const KL=()=>{const y=Y();if(!y.korr)y.korr=[];return y.korr};
const KK=["k1","k2","k3","k4"];
const MAXA=20; // höchste Zahl an Aufgaben
const kRow=(k="",v="",sid=null)=>({k,v,sid,a:Array(MAXA).fill(null),abz:null,mdl:null,k1:null,k2:null,k3:null,k4:null});
const kUsed=r=>!!(r.k||r.v||r.a.some(x=>x!==null)||r.abz!==null||r.mdl!==null||KK.some(k=>r[k]!=null));
/* Zahl der weiteren Kolleg:innen (0 = allein → nur eine Note) */
const kNK=L=>num(L.nK)?L.nK:0;
const kG=L=>kNK(L)>0; // gibt es eine Gesamtwertung?
/* mit Kolleg:innen: zusätzlich eine Note für den eigenen Teil? */
const kEinz=L=>kG(L)&&L.einzel!==false;
const kMainKey=L=>kG(L)?"noteG":"eff";
function newKorr(name,rows,cls,schulart){
  const sa=schulart||"BG: Eingangsklasse";
  return {id:uid(),name,type:"frei",created:Date.now(),cls:cls||null,fach:"",art:"ka",schulart:sa,max:100,step:.5,schulartG:sa,maxG:100,stepG:.5,
    mdl:false,abz:false,abzN:"",nK:0,einzel:true,tasks:[6],tie:"besser",nA:6,rows,sent:null};
}
const schulartFromClass=c=>c.set.system==="NP"?"BG: Kursstufe":c.set.system==="Dezimal"?"Pflege: 3BFP":"BG: Eingangsklasse";
function kCompute(L){
  const lim=kLim(L),limG=kG(L)?kLim(L,1):[];
  const rows=L.rows.map(r=>{
    if(r.miss)return {sum:null,note:null,fin:null,eff:null,st:null,own:null,tot:null,noteG:null,stG:null,miss:true};
    const sum=NR.sum(r.a.slice(0,L.nA)),note=sum===null?null:NR.gradeFor(lim,sum),c={sum,note};
    if(kAbz(L)){c.fin=NR.finalGrade(note,r.abz,L.schulart);c.eff=c.fin!==null?c.fin:note;c.st=NR.stufe(c.eff,L.schulart,L.tie)}
    else{c.fin=null;c.eff=note;c.st=NR.stufe(note,L.schulart,L.tie)}
    if(kG(L)){c.own=sum;const ks=KK.slice(0,kNK(L)),has=ks.some(k=>NR.num(r[k])!==null);
      c.tot=(sum!==null&&has)?sum+ks.reduce((a,k)=>a+(r[k]||0),0):null;c.noteG=c.tot===null?null:NR.gradeFor(limG,c.tot);c.stG=NR.stufe(c.noteG,L.schulartG,L.tie)}
    return c;
  });
  const cnt=t=>L.rows.filter(r=>!r.miss&&NR.num(r.a[t-1])!==null).length;
  const dist=k=>{const d=[0,0,0,0,0,0];rows.forEach(r=>{if(r[k]!=null)d[r[k]-1]++});return d};
  return {lim,limG,rows,cnt,dist};
}
const kAvg=a=>{const v=a.filter(x=>NR.num(x)!==null);return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
const kf=(v,d)=>NR.fmtNum(v,d==null?2:d);
const kFail=(g,t,tie)=>g!=null&&NR.stufe(g,t,tie||"besser")>=5;
function kCols(L){
  const c=[];for(let i=0;i<L.nA;i++)c.push({k:"a"+i,h:"A"+(i+1),in:true,grp:i===0?"Aufgaben":""});
  c.push({k:"sum",h:kG(L)?"mein Teil":"Punkte",sep:true});if(!kG(L)||kEinz(L))c.push({k:"note",h:kG(L)?"Note Einzel":NR.isNP(L.schulart)?"NP":"Note",note:true});
  if(kAbz(L))c.push({k:"abz",h:esc(kAbzN(L)),in:true,abz:true},{k:"fin",h:"Note final",note:true});
  if(L.mdl)c.push({k:"mdl",h:"mdl. Note",in:true,lil:true});
  if(kG(L))c.push(...KK.slice(0,kNK(L)).map((k,i)=>({k,h:"Pkt. KuK "+(i+1),in:true,sep:i===0,grp:i===0?"Gesamtwertung":""})),{k:"tot",h:"Pkt. gesamt",sep:true},{k:"noteG",h:"Note gesamt",note:true});
  const gd=t=>NR.FORMATE[NR.formatOf(t)].d,pd=L.step<1?1:0;
  c.forEach(x=>x.dec=x.k==="note"||x.k==="fin"?gd(L.schulart):x.k==="noteG"?gd(L.schulartG):x.k==="mdl"?2:x.k==="abz"?2:x.k==="tot"||KK.includes(x.k)?Math.max(pd,L.stepG<1?1:0):pd);
  return c;
}
const kGet=(r,f)=>f[0]==="a"&&f!=="abz"?r.a[+f.slice(1)]:r[f];
function kSet(r,f,v){if(f[0]==="a"&&f!=="abz")r.a[+f.slice(1)]=v;else r[f]=v}

/* ---------- Übersicht ---------- */
function renderErst(){
  setTimeout(kDrawSync,0);
  if(view.ksub==="key")return renderKeyView();
  const L=view.kid&&KL().find(k=>k.id===view.kid);
  if(L)return renderKEditor(L);
  view.kid=null;
  const list=KL();
  $("#content").innerHTML=`<div class="head"><div><div class="rubric">Korrektur${LIGHT?"":" · Schuljahr "+esc(Y().name)}</div><h1>Arbeiten auswerten</h1>
    <p class="note" style="margin:0">${LIGHT?"Namen eintippen oder aus Excel einfügen, Punkte pro Aufgabe eintragen – Note und Notenverteilung rechnen sich sofort. Am Ende als CSV oder Excel exportieren – oder gleich drucken.":"Punkte pro Aufgabe eintragen, Note und Notenverteilung rechnen sich sofort. Fertige Noten übernimmst du mit einem Klick ins Notenbuch."}</p></div>
    <div class="tools"><button class="btn" id="ktm0">${I.clock}Timer</button>${list.length?`<button class="btn" id="kall">${I.print}Alle drucken / PDF</button>`:""}<button class="btn" id="kkey">${I.key}Notenschlüssel</button><button class="btn" id="kvor">${I.paste}Vorlagen</button>${LIGHT?"":`<button class="btn" id="klight">${I.paste}Aus NotiQ light importieren</button>`}<button class="btn pri" id="knew">${I.plus}Neue Auswertung</button></div></div>
  ${list.length?`<div class="klist">${list.map(L=>{const C=kCompute(L),t=L.tasks[0],d=C.cnt(t),n=kSus(L),cl=L.cls&&Y().classes.find(c=>c.id===L.cls);
    const nk=kMainKey(L),av=kAvg(C.rows.map(r=>r[nk]));
    const SS=kSends(L),sent=SS.length&&Y().classes.find(c=>c.id===SS[0].cid);
    return `<button class="kitem" data-k="${L.id}"><span class="kt"><b>${esc(L.name)}</b><span class="note">${esc(kTitel(L))} · ${esc(kSc(L).name)} · ${kf(L.max)} P.${cl?` · ${esc(cl.name)} ${esc(short(cl.fach))}`:""}</span></span>
      <span class="kprog"><span class="note">${d} von ${n} korrigiert</span><span class="kbar"><i style="width:${n?d/n*100:0}%"></i></span></span>
      <span class="kav"><span class="note">Ø ${kG(L)?"gesamt":"Note"}</span><b>${av==null?"–":NR.fmtNum(av,2)}</b></span>
      <span class="kst ${sent?"on":""}">${LIGHT?(L.exportedAt?`exportiert ${hm(new Date(L.exportedAt))}`:"noch nicht exportiert"):L.cls&&!cl?`<span style="color:var(--warn);font-weight:600">Klasse im Notenbuch gelöscht – Daten hier erhalten</span>`:sent?`im Notenbuch · ${esc(SS[0].name)}${SS.length>1?` + ${SS.length-1} weitere`:""}`:"noch nicht übernommen"}</span></button>`}).join("")}</div>`
  :LIGHT?`<div class="empty"><b>Noch keine Auswertung.</b><span style="color:var(--mut);line-height:1.55">Lege eine Auswertung an – für jedes Fach und jede Art von Leistung. Ein paar kurze Fragen helfen dir zum passenden Raster. Die Namen tippst du ein oder fügst sie aus Excel ein.</span>
    <div class="tools"><button class="btn pri" id="knew2">${I.plus}Neue Auswertung</button><button class="btn" id="kkey2">${I.key}Notenschlüssel ansehen</button></div></div>`
  :`<div class="empty"><b>Noch keine Auswertung in ${esc(Y().name)}.</b><span style="color:var(--mut);line-height:1.55">Lege eine Auswertung an – für jedes Fach und jede Art von Leistung. Ein paar kurze Fragen helfen dir zum passenden Raster. Wählst du dabei eine Klasse aus dem Notenbuch, stehen die Namen schon drin und die Noten lassen sich später direkt übernehmen.</span>
    <div class="tools"><button class="btn pri" id="knew2">${I.plus}Neue Auswertung</button><button class="btn" id="kkey2">${I.key}Notenschlüssel ansehen</button></div></div>`}`;
  const nw=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openNewKorr()};
  $("#kvor").onclick=()=>openVorlagen("a");$("#knew").onclick=nw;if($("#klight"))$("#klight").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openLightImport()};$("#ktm0").onclick=()=>{openTimer();render()};const ka=$("#kall");if(ka)ka.onclick=()=>openKPrint(KL());if($("#knew2"))$("#knew2").onclick=nw;
  const ky=()=>{view.ksub="key";renderErst()};$("#kkey").onclick=ky;if($("#kkey2"))$("#kkey2").onclick=ky;
  document.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{view.kid=b.dataset.k;renderErst()});uiListe();
}
function kTargetsFor(c,hj){ // Notenbuch-Spalten einer Klasse für ein Halbjahr, verständlich benannt
  const out=[];for(const k of KEYS(c.set,hj)){if(k.t==="vok")continue;
    const i=k.k.replace(/\D/g,""),l=k.t==="ka"?"Klassenarbeit "+i:k.t==="test"?"Test "+i:k.t==="m"?"mündliche Note "+i:k.l;
    out.push({key:hj+k.k,l,short:k.l,t:k.t,c:k.c})}return out;
}
const kKeyLabel=(c,key)=>{if(!c||!key)return "";const t=kTargetsFor(c,+key[0]).find(x=>x.key===key);return t?`${t.short} · ${key[0]}. HJ`:key};
const kMissN=L=>L.rows.filter(r=>r.miss).length;
const kSus=L=>Math.max(0,(L.sus>0?L.sus:L.rows.length)-kMissN(L));
const kSrcMain=L=>kG(L)?"noteG":kAbz(L)?"eff":"note";
/* Werte, die ins Notenbuch gehen können: [Quelle, Bezeichnung, ist Note der Arbeit] */
const kSrcs=L=>[...(kG(L)?[["noteG","Note gesamt",1],...(kEinz(L)?[["note","Note Einzel (mein Teil)",1]]:[])]:kAbz(L)?[["eff","Note final",1],["note","Note ohne Abzug",1]]:[["note","Note",1]]),...(L.mdl?[["mdl","mdl. Note",0]]:[])];
/* Abzug an/aus: Ziel und Übernahme wandern mit der Hauptnote */
function kAbzSwap(L,on){const [a,b]=on?["note","eff"]:["eff","note"];for(const o of [L.tg&&L.tg.keys,L.sents])if(o&&o[a]&&(!o[b]||!on)){o[b]=o[a];delete o[a]}if(L.sents&&L.sents[b])L.sents[b].src=b}
const kSrcLabel=(L,src)=>(kSrcs(L).find(x=>x[0]===src)||[0,src==="noteG"?"Note gesamt":src==="mdl"?"mdl. Note":"Note"])[1];
const kSends=L=>Object.values(L.sents||{}).filter(Boolean);
/* frühere Daten: ein Ziel (L.target) und eine Übernahme (L.sent) */
function kMigrate(L){
  /* Auswertungen aus NotiQ (Vorlagen Deutsch, Englisch, Pflege) in das freie Raster überführen */
  if(L.type!=="frei"){const de=L.type==="deutsch",pf=L.type==="pflege",main=pf&&(num(L.nK)?L.nK:2)>0?"noteG":de?"eff":"note";
    if(L.sent&&!L.sents)L.sents={[L.sent.src||main]:{...L.sent,src:L.sent.src||main}};
    if(L.target&&!L.tg)L.tg={cid:L.target.cid,keys:{[main]:L.target.key}};
    L.hilfen=L.type==="deutsch"?{fps:true,add:true}:L.type==="englisch"?{eng:true}:{};L.fach=L.clsFach||{deutsch:"Deutsch",englisch:"Englisch",pflege:"Pflege"}[L.type];L.art="ka";L.mdl=true;L.nK=pf?(num(L.nK)?L.nK:2):0;
    const abz=de&&L.abz!==false;if(de&&!abz)kAbzSwap(L,false);L.abz=abz;L.abzN=abz?"Abzug Sprache":"";L.type="frei"}
  delete L.sent;delete L.target;
  L.rows.forEach(r=>{if(r.k3===undefined){r.k3=null;r.k4=null}while(r.a.length<MAXA)r.a.push(null)});
}
const kTgCls=L=>L.tg&&Y().classes.find(c=>c.id===L.tg.cid);
const kTgText=(L,c)=>{c=c||kTgCls(L);if(!c||!L.tg)return "";const ks=Object.entries(L.tg.keys||{}).filter(([,k])=>k);
  return ks.map(([src,k],i)=>`${i?"":esc(c.name)+" · "}${ks.length>1?esc(kSrcLabel(L,src).replace(/ \(mein Teil\)| ohne Abzug/,""))+" → ":""}${esc(kKeyLabel(c,k))}`).join(" · ")};
const kClassRows=c=>[...c.students].sort((a,b)=>(a.n+" "+a.v).localeCompare(b.n+" "+b.v,"de")).map(s=>kRow(s.n,s.v,s.id));
function kSyncStudents(L){ // neue Schüler:innen der Klasse ergänzen, Namen aktuell halten
  const c=L.cls&&Y().classes.find(x=>x.id===L.cls);if(!c||RO())return 0;let n=0;
  for(const s of c.students){const r=L.rows.find(r=>r.sid===s.id);if(r){r.k=s.n;r.v=s.v}else{L.rows.push(kRow(s.n,s.v,s.id));n++}}
  if(n)save();return n;
}

/* ---------- Änderungen nach der Übernahme: Rückfrage statt automatischem Überschreiben (je übertragener Note) ---------- */
const KS={pend:new Map(),L:null,synced:new Set()};
function kTargetCheck(L,S){ // prüft, dass Klasse, Spalte und Notensystem noch zur Übernahme passen
  if(!S)return null;const c=Y().classes.find(x=>x.id===S.cid);if(!c)return null;
  if(!targets(c).some(x=>x[0]===S.key))return null;return c;
}
function kRaw(L,i,C,src){const r=L.rows[i];if(r.miss)return null;return src==="mdl"?r.mdl:C.rows[i][src]}
function kValFor(L,i,C,c,S){const src=S.src;const raw=kRaw(L,i,C,src);if(!num(raw))return null;
  const typ=src==="noteG"?L.schulartG:L.schulart;
  const cv=src==="mdl"?(()=>{const p=parseGrade(String(raw),c.set.system);return p.ok?{v:p.v}:{err:1}})():kConvert(raw,typ,c.set.system);
  return cv.err?null:cv.v;
}
function kCheckRows(L,idx){
  if(RO())return;const C=kCompute(L);
  for(const S of kSends(L)){const c=kTargetCheck(L,S);if(!c)continue;
    if(!S.vals)S.vals={};if(!S.skip)S.skip={};
    for(const i of idx){const r=L.rows[i];if(!r||!r.sid)continue;const s=c.students.find(x=>x.id===r.sid);if(!s)continue;
      const v=kValFor(L,i,C,c,S),old=S.vals[r.sid],pk=S.src+"|"+r.sid;
      if(v==null||(num(old)&&Math.abs(old-v)<1e-9)||(num(S.skip[r.sid])&&Math.abs(S.skip[r.sid]-v)<1e-9)||(num(s.g[S.key])&&Math.abs(s.g[S.key]-v)<1e-9&&!num(old))){KS.pend.delete(pk);continue}
      KS.pend.set(pk,{i,src:S.src,sid:r.sid})}}
  KS.L=L;kDrawSync();
}
function kSyncApply(L,p){const S=L.sents&&L.sents[p.src];const c2=kTargetCheck(L,S);if(!c2)return false;const s2=c2.students.find(x=>x.id===p.sid);const r2=L.rows[p.i];
  if(!s2||!r2||r2.sid!==p.sid)return false;const v2=kValFor(L,p.i,kCompute(L),c2,S);if(v2==null)return false;
  s2.g[S.key]=v2;if(s2.miss&&s2.miss[S.key])delete s2.miss[S.key];S.vals[p.sid]=v2;delete S.skip[p.sid];return {s:s2,v:v2,c:c2,S}}
function kDrawSync(){
  let el=document.getElementById("ksync");const L=KS.L;
  if(!L||!KS.pend.size||view.mode!=="erst"||view.kid!==L.id){if(el)el.remove();return}
  const [pk,p]=[...KS.pend.entries()][0],S=L.sents&&L.sents[p.src],c=kTargetCheck(L,S);
  if(!c){KS.pend.delete(pk);return kDrawSync()}
  const C=kCompute(L),r=L.rows[p.i],s=c.students.find(x=>x.id===p.sid);
  if(!s||!r){KS.pend.delete(pk);return kDrawSync()}
  const v=kValFor(L,p.i,C,c,S),old=S.vals[p.sid],nb=s.g[S.key];
  if(v==null){KS.pend.delete(pk);return kDrawSync()}
  const hand=num(nb)&&num(old)&&Math.abs(nb-old)>1e-9;
  if(!el){el=document.createElement("div");el.id="ksync";el.className="ksync";el.setAttribute("role","alertdialog");document.body.appendChild(el)}
  const more=KS.pend.size-1,multi=kSends(L).length>1;
  el.innerHTML=`<div class="rubric">Ins Notenbuch übernehmen?</div>
   <div><b>${esc(s.n)}, ${esc(s.v)}</b> · neue ${multi?esc(kSrcLabel(L,S.src)):"Note"} <b class="ksv">${fmtG(v)}</b>${num(old)?` <span class="note">(übernommen war ${fmtG(old)})</span>`:num(nb)?"":` <span class="note">(bisher keine Note)</span>`}</div>
   <div class="note">Ziel: <b style="color:var(--ink)">${esc(c.name)} ${esc(c.fach)} · ${esc(kKeyLabel(c,S.key))}</b>${num(nb)?` · dort steht jetzt ${fmtG(nb)}`:""}</div>
   ${hand?`<div class="kswarn">Achtung: Die Note wurde im Notenbuch von Hand geändert (${fmtG(old)} → ${fmtG(nb)}).</div>`:""}
   <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">${more?`<button class="btn" id="ksa">Alle ${KS.pend.size} übernehmen</button>`:""}<button class="btn" id="ksn">Nein</button><button class="btn pri" id="ksy">Ja, übernehmen</button></div>
   ${more?`<div class="note" style="text-align:right">noch ${more} weitere Änderung${more>1?"en":""}</div>`:""}`;
  el.querySelector("#ksy").onclick=()=>{const a=kSyncApply(L,p);KS.pend.delete(pk);save();
    if(a)toast(`${a.s.n}: ${fmtG(a.v)} in ${a.c.name} · ${kKeyLabel(a.c,S.key)} eingetragen`);kDrawSync()};
  el.querySelector("#ksn").onclick=()=>{S.skip[p.sid]=v;KS.pend.delete(pk);save();kDrawSync()};
  const all=el.querySelector("#ksa");if(all)all.onclick=()=>{let n=0;for(const [k2,pp] of [...KS.pend.entries()]){if(kSyncApply(L,pp))n++;KS.pend.delete(k2)}save();toast(`${n} Noten in ${c.name} aktualisiert`);kDrawSync()};
}

/* ---------- Editor ---------- */
function renderKEditor(L){
  if(!KS.synced.has(L.id)){KS.synced.add(L.id);const n=kSyncStudents(L);if(n)toast(`${n} neue Schüler:innen aus dem Notenbuch ergänzt`)}
  const ro=RO(),cols=kCols(L),pf=kG(L);
  const cl=L.cls&&Y().classes.find(c=>c.id===L.cls);
  const chip=(t,a)=>`<button class="chip" data-kset ${a||""}>${t}</button>`;
  let h=`<div class="head"><div><button class="btn ghost" id="kback" style="padding:2px 0;margin-bottom:6px;color:var(--mut)">← Alle Auswertungen</button>
    <div class="rubric">Korrektur · ${esc(kArt(L))}${cl?` · ${esc(cl.name)} ${esc(cl.fach)}`:kFach(L)?` · ${esc(kFach(L))}`:""}</div><h1>${esc(L.name)}</h1>
    <button class="msum" id="msum"><span><b>${esc(kScLabel(L))}</b> · ${kf(L.max)} P.${pf?` · ${kG(L)?kNK(L)+" KuK":"allein"}`:""}${kTgCls(L)?" · → "+esc(kTgCls(L).name):""}</span></button>
    <div class="chips mfold">${(()=>{const tc=kTgCls(L);return tc?`<span class="chip" style="border-color:var(--pet);color:var(--pet);font-weight:600;cursor:default">→ Notenbuch: ${kTgText(L,tc)}</span>`:""})()}${chip(esc(kScLabel(L)))}${chip(`${L.nA} Aufgabe${L.nA>1?"n":""}`)}${chip(`${kf(L.max)} Punkte · ${STEPN[L.step]}`)}${pf?chip(kG(L)?`${kNK(L)} Kolleg:in${kNK(L)>1?"nen":""} · Gesamt: ${esc(kSc(L,1).name)} · ${kf(L.maxG)} P.`:"allein korrigiert · eine Note"):""}${chip(`x,5 zählt zur ${L.tie==="besser"?"besseren":"schlechteren"} Note`)}${chip(I.cog+" Einstellungen")}</div></div>
    <div class="tools mfold"><button class="btn" id="ktm">${I.clock}Timer</button><button class="btn" id="kone">${I.person}Einzelansicht</button><button class="btn" id="kpaste">${I.paste}Aus Excel einfügen</button><button class="btn" id="kpr">${I.print}Drucken / PDF</button>${LIGHT?`<button class="btn" id="kmore" aria-label="Weitere Aktionen">⋯</button><button class="btn pri" id="kxl">${I.exp}CSV exportieren</button>`:`<button class="btn" id="kxl">${I.exp}Excel</button><button class="btn" id="kmore" aria-label="Weitere Aktionen">⋯</button><button class="btn pri" id="ktr">${I.next}${kSends(L).length?"Mit Notenbuch abgleichen":"Ins Notenbuch übernehmen"}</button>`}</div></div>
  ${ro?`<div style="background:var(--hon-l);border-left:3px solid var(--hon-b);padding:10px 14px;font-size:13px"><b>Archiv ${esc(Y().name)}</b> · nur lesen.</div>`:""}
  ${L.cls&&!cl?`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--warn-l);border-left:3px solid var(--warn);padding:10px 14px;font-size:13px"><span><b>${esc(L.clsName||"Die Klasse")} gibt es im Notenbuch nicht mehr.</b> Alle Einzelleistungen dieser Arbeit sind hier vollständig erhalten.</span>${ro?"":`<button class="btn" id="krest">Klasse daraus neu anlegen</button>`}</div>`:""}
  <div class="kstrip" id="kstrip"></div>
  <div class="gridwrap"><table class="g kg"><thead><tr class="cols"><th class="name" style="padding-left:38px;text-align:left">Name</th>`;
  cols.forEach(c=>{h+=`<th class="${c.sep?"sep ":""}${c.lil?"lil ":""}${c.note?"nt ":""}${c.in?"":"cl"}">${c.h}${c.grp?`<div style="font-size:9px;color:var(--mut);letter-spacing:.08em">${c.grp}</div>`:""}${!ro&&c.k==="a"+(L.nA-1)?`<span class="kaw"><button class="kab" id="kaplus" title="Aufgabe hinzufügen" aria-label="Aufgabe hinzufügen" ${L.nA>=MAXA?"disabled":""}>+</button><button class="kab" id="kaminus" title="Letzte Aufgabe entfernen" aria-label="Letzte Aufgabe entfernen" ${L.nA<=1?"disabled":""}>−</button></span>`:""}</th>`});
  h+=`</tr></thead><tbody>`;
  const SN=shortNames(L.rows.map((r,i)=>({id:i,n:r.k,v:r.v})));
  L.rows.forEach((r,i)=>{
    h+=`<tr data-i="${i}" class="${r.miss?"kmrow":""}"><td class="name"${r.sid&&L.cls?` title="${esc(r.k)}, ${esc(r.v)} – Einzelansicht"`:""}><span style="display:flex;align-items:center"><span class="nr knum" style="display:inline-block;width:30px;text-align:right;padding-right:8px;color:var(--faint)">${i+1}</span>${r.sid&&L.cls?`<span class="nfull" style="overflow:hidden;text-overflow:ellipsis"><span class="nm">${esc(r.k)}</span><span style="color:var(--mut);margin-left:6px">${esc(firstGiven(r.v))}${String(r.v||"").trim().includes(" ")?"…":""}</span></span><span class="nshort nm" style="padding-left:8px">${esc(SN[i])}</span>`:`<input class="nmi" data-i="${i}" data-f="k" value="${esc(r.k)}" placeholder="Nachname" aria-label="Nachname ${i+1}" ${ro?"disabled":""}><input class="nmi v" data-i="${i}" data-f="v" value="${esc(r.v)}" placeholder="Vorname" aria-label="Vorname ${i+1}" ${ro?"disabled":""}>`}</span></td>`;
    cols.forEach(c=>{
      if(c.in){const v=kGet(r,c.k),fm=r.miss&&c.k==="a0";h+=`<td class="${c.sep?"sep ":""}${c.lil?"lil":""}" id="kt-${c.k}-${i}"><input class="c" data-i="${i}" data-f="${c.k}" ${fm?"":`data-dec="${c.dec}"`} inputmode="decimal" value="${fm?"fehlt":v==null?"":kf(v)}" aria-label="${c.h} ${i+1}" ${ro?"disabled":""}></td>`}
      else h+=`<td class="${c.sep?"sep ":""}${c.note?"tend":""}"><span class="v" id="kc-${c.k}-${i}" data-dec="${c.dec}"></span></td>`;
    });
    h+=`</tr>`;
  });
  h+=`<tr class="kavg"><td class="name"><span style="padding-left:38px;font-weight:600" class="kavl">Ø Klasse</span></td>${cols.map(c=>`<td class="${c.sep?"sep":""}"><span class="v" id="ka-${c.k}" data-dec="${c.note||c.k==="mdl"?2:1}"></span></td>`).join("")}</tr></tbody></table></div>
  ${ro?"":`<div class="tools"><button class="btn ghost" id="kadd">${I.plus}Zeile</button><button class="btn ghost" id="kdel">− letzte Zeile</button><button class="btn ghost monly" id="kaplus2" ${L.nA>=MAXA?"disabled":""}>${I.plus}Aufgabe</button><button class="btn ghost monly" id="kaminus2" ${L.nA<=1?"disabled":""}>− Aufgabe</button></div>`}
  <div class="kpanels">
    ${kHilfeAny(L)?`<section class="khs"><div class="rubric">Hilfen</div><div id="khelp"></div></section>`:""}
    <section><div class="rubric">Notenverteilung · Skala 1–6</div><div id="kdist"></div></section>
    <section><div class="rubric">Notenschlüssel · Punkte-Untergrenzen</div><div id="kns"></div></section>
  </div>`;
  $("#content").innerHTML=h;
  bindKEditor(L);kKeyTables(L);uiEditor(L);kRefresh(L);kHelpRender(L);
}
function bindKEditor(L){
  const box=$("#content");
  box.oninput=e=>{const t=e.target;if(!t.dataset||!t.dataset.f||t.closest("#ktools"))return;const r=L.rows[+t.dataset.i],f=t.dataset.f;
    if(f==="k"||f==="v")r[f]=t.value;
    else if(f[0]==="a"&&f!=="abz"&&/^\s*f(e(h(l(t)?)?)?)?\s*$/i.test(t.value)){if(!r.miss){r.miss=true;kSet(r,f,null);if(f!=="a0"){const a0=box.querySelector(`input[data-f="a0"][data-i="${t.dataset.i}"]`);if(a0)a0.value="fehlt";t.value=""}}}
    else{const v=NR.parseNum(t.value);if(r.miss&&(v!==null||(f==="a0"&&!t.value.trim()))){r.miss=false;if(f!=="a0"){const a0=box.querySelector(`input[data-f="a0"][data-i="${t.dataset.i}"]`);if(a0&&a0.value==="fehlt")a0.value=""}}kSet(r,f,v)}
    save();kRefresh(L)};
  box.onchange=e=>{const t=e.target;
    if(t.classList&&t.classList.contains("ksus")){const x=parseInt(t.value,10),mN=kMissN(L);L.sus=(x>0&&x<=99&&x+mN!==L.rows.length)?x+mN:null;save();kRefresh(L);
      if(DB.timer&&DB.timer.label===L.name&&!DB.timer.cur){DB.timer.total=kSus(L);save();mountTimer()}return}
    if(!t.dataset||!t.dataset.f||t.dataset.f==="k"||t.dataset.f==="v"||t.closest("#ktools"))return;const r0=L.rows[+t.dataset.i],v=kGet(r0,t.dataset.f);t.value=r0.miss&&t.dataset.f==="a0"?"fehlt":v===null?"":kf(v);if(r0.miss&&t.dataset.f==="a0")delete t.dataset.dec;else if(t.dataset.f[0]==="a"&&t.dataset.f!=="abz")t.dataset.dec=L.step<1?1:0;kCheckRows(L,[+t.dataset.i])};
  box.onkeydown=e=>{const t=e.target;if(e.key==="Enter"&&t.classList&&t.classList.contains("ksus")){t.blur();return}if(!t.dataset||!t.dataset.f||t.closest("#ktools"))return;{const nav=navKey(e,t);if(nav){e.preventDefault();const g=navTarget(t.closest("tr"),t,nav);if(g)focusSel(g);return}}if(e.key!=="Enter")return;e.preventDefault();
    const n=box.querySelector(`input[data-f="${t.dataset.f}"][data-i="${+t.dataset.i+(e.shiftKey?-1:1)}"]`);if(n){n.focus();n.select()}};
  $("#kback").onclick=()=>{view.kid=null;renderErst()};
  $("#msum").onclick=()=>{view.mopen=!view.mopen;$("#content").classList.toggle("mopen",view.mopen)};
  box.querySelectorAll("tr[data-i] td.name").forEach(td=>{const i=+td.closest("tr").dataset.i;if(L.rows[i].sid&&L.cls)td.style.cursor="pointer",td.onclick=()=>openKOne(L,i)});
  $("#kone").onclick=()=>{const i=L.rows.findIndex(kUsed);openKOne(L,i<0?0:i)};
  document.querySelectorAll("[data-kset]").forEach(b=>b.onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openKSettings(L)});
  if($("#ktr"))$("#ktr").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openKTransfer(L)};
  $("#kxl").onclick=()=>kExport(L,LIGHT?"csv":"xlsx");
  $("#kpr").onclick=()=>openKPrint([L]);
  $("#kpaste").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openKPaste(L)};
  $("#ktm").onclick=()=>{const fresh=!DB.timer||!DB.timer.cur;openTimer();if(fresh){const C=kCompute(L);DB.timer.label=L.name;DB.timer.total=kSus(L);DB.timer.done=Math.min(...L.tasks.map(t=>C.cnt(t)),kSus(L));save();mountTimer()}render()};
  $("#kmore").onclick=()=>openKMore(L);
  const kp=$("#kaplus");if(kp)kp.onclick=()=>{if(L.nA>=MAXA)return toast(`Höchstens ${MAXA} Aufgaben`);L.nA++;save();renderKEditor(L);toast(`Aufgabe ${L.nA} ergänzt`)};
  const kp2=$("#kaplus2");if(kp2)kp2.onclick=()=>kp&&kp.onclick();const km2=$("#kaminus2");if(km2)km2.onclick=()=>km&&km.onclick();
  const km=$("#kaminus");if(km)km.onclick=async()=>{if(L.nA<=1)return;const j=L.nA-1,n=L.rows.filter(r=>NR.num(r.a[j])!==null).length;
    if(n&&!(await askYesNo(`Aufgabe ${j+1} entfernen?`,`Bei <b>${n}</b> Schüler:in${n>1?"nen":""} sind Punkte in A${j+1} eingetragen. Die Spalte wird ausgeblendet und zählt nicht mehr zur Summe. Die Punkte bleiben gespeichert und sind wieder da, wenn du die Aufgabe erneut hinzufügst.`,"Ja, entfernen",false)))return;
    L.nA--;L.tasks=L.tasks.map(t=>Math.min(t,L.nA));save();renderKEditor(L);toast(`Aufgabe ${j+1} ausgeblendet`)};
  const kr=$("#krest");if(kr)kr.onclick=async()=>{
    const named=L.rows.filter(r=>r.k||r.v);
    if(!(await askYesNo("Klasse neu anlegen?",`${NAME} legt <b>${esc(L.clsName||L.name)}</b> mit ${named.length} Schüler:innen aus dieser Auswertung im Notenbuch an. Danach kannst du die Noten wie gewohnt übertragen. Einstellungen wie Gewichtung prüfst du anschließend im Notenbuch.`,"Ja, anlegen",false)))return;
    const c=newClass(L.clsName||L.name.split(" ·")[0],kFach(L),{});
    named.forEach(r=>{const st=newStudent(r.k,r.v);c.students.push(st);r.sid=st.id});
    Y().classes.push(c);L.cls=c.id;L.sents=null;if(L.tg)L.tg.cid=c.id;save();render();openKTransfer(L)};
  const add=$("#kadd");if(add){add.onclick=()=>{if(L.rows.length>=40)return toast("Maximal 40 Zeilen");L.rows.push(kRow());save();renderKEditor(L)};
    $("#kdel").onclick=()=>{if(L.rows.length<=1)return;if(kUsed(L.rows[L.rows.length-1])&&!confirm("Die letzte Zeile enthält Einträge. Trotzdem löschen?"))return;L.rows.pop();save();renderKEditor(L)}}
}
function kRefresh(L){
  const C=kCompute(L),cols=kCols(L),fg=(g,t)=>NR.fmtGrade(g,t);
  const set=(id,t,bad)=>{const e=document.getElementById(id);if(e){e.textContent=t;e.classList.toggle("bad",!!bad)}};
  L.rows.forEach((r,i)=>{const c=C.rows[i];{const tr=document.querySelector(`tr[data-i="${i}"]`);if(tr)tr.classList.toggle("kmrow",!!r.miss)}
    set(`kc-sum-${i}`,kf(c.sum));{const e=document.getElementById(`kc-sum-${i}`);if(e){const o=c.sum!=null&&c.sum>L.max+1e-9;e.classList.toggle("over",o);e.title=o?"Mehr Punkte als die Gesamtpunktzahl":""}}set(`kc-note-${i}`,fg(c.note,L.schulart),kFail(c.note,L.schulart,L.tie));
    if(kAbz(L)){set(`kc-fin-${i}`,fg(c.fin,L.schulart),kFail(c.fin,L.schulart,L.tie));
      const td=document.getElementById(`kt-abz-${i}`);if(td){const done=NR.num(r.a[L.tasks[0]-1])!==null,has=r.abz!==null;td.className=done?(has?"kok":"kmiss"):(has?"kwarn":"")}}
    if(kG(L)){set(`kc-own-${i}`,kf(c.own));set(`kc-tot-${i}`,kf(c.tot));set(`kc-noteG-${i}`,fg(c.noteG,L.schulartG),kFail(c.noteG,L.schulartG,L.tie))}
  });
  cols.forEach(c=>{const vals=L.rows.map((r,i)=>r.miss?null:["sum","note","fin","own","tot","noteG"].includes(c.k)?C.rows[i][c.k]:kGet(r,c.k));const a=kAvg(vals);
    set(`ka-${c.k}`,a===null?"":(c.note||c.k==="mdl")?NR.fmtNum(a,2):kf(a,1))});
  // Fortschritt
  const n=kSus(L),ro=RO();let s="";
  L.tasks.forEach((t,i)=>{const d=C.cnt(t),o=Math.max(0,n-d);
    s+=`<div class="kpbox"><span class="note">${L.tasks.length>1?`Teil ${i+1} · `:""}Aufgabe ${t} korrigiert</span><b>${d} <small>von</small> <input class="ksus" inputmode="numeric" value="${n}" title="Anzahl der Arbeiten (z. B. ohne Fehlende) – Ausgangswert ist die Klassengröße" aria-label="Anzahl der Arbeiten" ${ro?"disabled":""}></b><span class="kbar"><i style="width:${n?Math.min(100,d/n*100):0}%"></i></span><span class="note">${o===0?"alle fertig ✓":o+" offen"}${kMissN(L)?` · ${kMissN(L)} fehlt`:""}${L.sus>0&&L.sus!==L.rows.length?` · Klasse: ${L.rows.length}`:""}</span></div>`});
  const nk=kMainKey(L),av=kAvg(C.rows.map(r=>r[nk])),tp=kG(L)?L.schulartG:L.schulart;
  const fails=C.rows.filter(r=>kFail(r[nk],tp,L.tie)).length;
  s+=`<div class="kpbox"><span class="note">Ø ${kG(L)?"Note gesamt":kAbz(L)?"Note final":"Note"}</span><b>${av==null?"–":NR.fmtNum(av,2)}</b><span class="note">${fails?`<span style="color:var(--red);font-weight:600">${fails} × nicht ausreichend</span>`:"keine 5 oder 6"}</span></div>`;
  if(kAbz(L)){const t=L.tasks[0],done=C.cnt(t),ab=L.rows.filter(r=>r.abz!==null).length;
    if(done>0)s+=`<div class="kpbox ${done===ab?"ok":"warn"}"><span class="note">${esc(kAbzN(L))}</span><b>${done===ab?"vollständig ✓":ab<done?`fehlt bei ${done-ab}`:`${ab-done} ohne Aufgabe`}</b><span class="note">${ab} von ${done} eingetragen</span></div>`}
  $("#kstrip").innerHTML=s;
  // Verteilung
  const names=["sehr gut","gut","befriedigend","ausreichend","mangelhaft","ungenügend"];
  const series=kG(L)&&!kEinz(L)?[["",C.dist("stG"),"var(--pet)"]]:kG(L)?[["Einzel",C.dist("st"),"var(--pet)"],["Gesamt",C.dist("stG"),"var(--hon-b)"]]:[["",C.dist("st"),"var(--pet)"]];
  const mx=Math.max(1,...series.flatMap(x=>x[1]));
  let d=series.length>1?`<div class="note" style="display:flex;gap:14px;margin-bottom:4px">${series.map(x=>`<span><i style="display:inline-block;width:10px;height:10px;background:${x[2]};margin-right:5px;vertical-align:-1px"></i>${x[0]}</span>`).join("")}</div>`:"";
  d+=`<div class="kdist">${names.map((nm,i)=>`<span class="kdl"><b>${i+1}</b> ${nm}</span><span class="kdb">${series.map(x=>`<span><i style="width:${x[1][i]/mx*100}%;background:${i>=4?"var(--red)":x[2]}"></i><em>${x[1][i]}</em></span>`).join("")}</span>`).join("")}</div>`;
  d+=`<p class="note" style="margin:8px 0 0">${kAbz(L)?"Grundlage: Note final, sonst Note. ":""}x,5 zählt zur ${L.tie==="besser"?"besseren":"schlechteren"} Note.${NR.isNP(L.schulart)?" Kursstufe: 13–15 NP = 1, 10–12 = 2, 7–9 = 3, 4–6 = 4, 1–3 = 5, 0 = 6.":""}</p>`;
  $("#kdist").innerHTML=d;
  alignNums($("#content"));
}
function kKeyTables(L){
  const C=kCompute(L);
  const tbl=(lims,type)=>`<table class="kns"><thead><tr><th>${NR.isNP(type)?"NP":"Note"}</th><th>ab Punkte</th></tr></thead><tbody>${lims.map((r,i)=>(i&&lims[i-1].lim===r.lim)?"":`<tr class="${kFail(r.g,type)?"bad":""}"><td>${NR.fmtGrade(r.g,type)}</td><td>${kf(r.lim)}</td></tr>`).join("")}</tbody></table>`;
  $("#kns").innerHTML=kG(L)&&!kEinz(L)?`<div class="note" style="margin-bottom:4px">${esc(kSc(L,1).name)} · ${kf(L.maxG)} Punkte · ${STEPN[L.stepG]}</div>${tbl(C.limG,L.schulartG)}`:kG(L)?`<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start"><div><div class="note" style="margin-bottom:4px"><b>Einzel</b> · ${kf(L.max)} P.</div>${tbl(C.lim,L.schulart)}</div><div><div class="note" style="margin-bottom:4px"><b>Gesamt</b> · ${kf(L.maxG)} P.</div>${tbl(C.limG,L.schulartG)}</div></div>`
    :`<div class="note" style="margin-bottom:4px">${esc(kSc(L).name)} · ${kf(L.max)} Punkte · ${STEPN[L.step]}</div>${tbl(C.lim,L.schulart)}`;
}
function openKSettings(L){
  const pf=true;
  const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(v)?"selected":""}>${esc(b)}</option>`).join("")}</select>`;
  const SO=[[0.5,"halbe Punkte"],[1,"ganze Punkte"]];
  dialog(`<h2>Einstellungen · ${esc(L.name)}</h2>
  <div class="row"><label style="flex:1;min-width:220px">Bezeichnung<input type="text" id="sn" value="${esc(L.name)}"></label><label style="width:150px">Fach<input type="text" id="sfa" value="${esc(kFach(L))}"></label><label style="width:170px">Art der Arbeit${sel("sar",Object.entries(KARTEN),L.art||"ka")}</label></div>
  <div class="rubric">Was wird erfasst?</div>
  <div class="row" style="gap:18px"><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="smd" ${L.mdl?"checked":""}> mündliche Note</label>
   <label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)" id="sabw"><input type="checkbox" id="sabz" ${L.abz?"checked":""}> Notenabzug</label><label style="width:170px" id="sabnw">Bezeichnung des Abzugs<input type="text" id="sabn" value="${esc(L.abzN||"")}" placeholder="Abzug Sprache"></label></div>
  <div class="hchks">${hilfenChecks(L.hilfen,"sh")}</div>
  ${pf?`<div class="row"><label style="width:240px">Weitere Kolleg:innen<select id="skk">${[0,1,2,3,4].map(n=>`<option value="${n}" ${n===kNK(L)?"selected":""}>${n?n:"0 – ich korrigiere allein"}</option>`).join("")}</select></label><label style="width:250px" id="seiw">Noten${sel("sei",[["1","Gesamtnote und Einzelnote"],["0","nur Gesamtnote"]],L.einzel===false?"0":"1")}</label><span class="note" style="flex:1;min-width:200px">Weniger Kolleg:innen blendet Spalten nur aus – eingetragene Punkte bleiben erhalten.</span></div>`:""}
  <div class="rubric" id="srub">${pf&&kG(L)?"Einzelwertung · mein Teil":"Bewertung"}</div>
  <div class="row"><label style="flex:1;min-width:200px">Notenschlüssel <span style="color:var(--hon)">${kSc(L).adj?"· für diese Arbeit angepasst":""}</span><span style="display:flex;gap:6px"><select id="ssa" style="flex:1">${scOpts(kSc(L).name)}</select><button type="button" class="btn" id="sedit">Grenzen …</button></span></label><label style="width:120px">Gesamtpunkte<input type="number" id="smx" step="0.5" min="1" value="${L.max}"></label><label style="width:150px">Schrittweite${sel("sst",SO,L.step)}</label></div>
  ${pf?`<div id="sgw"${kG(L)?"":' style="display:none"'}><div class="rubric">Gesamtwertung · mein Teil + Kolleg:innen</div><div class="row"><label style="flex:1;min-width:200px">Notenschlüssel <span style="color:var(--hon)">${kSc(L,1).adj?"· angepasst":""}</span><span style="display:flex;gap:6px"><select id="ssaG" style="flex:1">${scOpts(kSc(L,1).name)}</select><button type="button" class="btn" id="seditG">Grenzen …</button></span></label><label style="width:120px">Gesamtpunkte<input type="number" id="smxG" step="0.5" min="1" value="${L.maxG}"></label><label style="width:150px">Schrittweite${sel("sstG",SO,L.stepG)}</label></div></div>`:""}
  ${(()=>{const c=kTgCls(L)||(L.cls&&Y().classes.find(x=>x.id===L.cls));if(!c)return "";const keys=(L.tg&&L.tg.keys)||{};
    const o=(src,only)=>`<option value="">— nicht ins Notenbuch —</option>`+targets(c).filter(t=>/^[12]/.test(t[0])&&(only?only(t[0]):true)).map(([k,l])=>`<option value="${k}" ${keys[src]===k?"selected":""}>${l}</option>`).join("");
    return `<div class="rubric">Ziel im Notenbuch · ${esc(c.name)} ${esc(c.fach)}</div><div class="row" id="stgw">${kSrcs(L).map(([src,lab])=>`<label style="flex:1;min-width:180px" data-tsrc="${src}">${esc(lab)}<select data-tg="${src}">${o(src,src==="mdl"?k=>/^[12]m/.test(k):null)}</select></label>`).join("")}</div>
    <p class="note" style="margin:0">Übertragen wird erst mit „Ins Notenbuch übernehmen“ – dort siehst du vorher die Vorschau.</p>`})()}
  <div class="rubric">Zählen und Anzeige</div>
  <div class="row"><label style="width:150px">Zähler: Aufgabe<input type="number" id="stk0" min="1" max="${MAXA}" value="${L.tasks[0]}"></label><label style="width:170px">zweiter Zähler: Aufgabe<input type="number" id="stk1" min="1" max="${MAXA}" value="${L.tasks[1]||""}" placeholder="aus"></label>
  <label style="width:150px">Aufgaben-Spalten<input type="number" id="sna" min="1" max="${MAXA}" value="${L.nA}"></label>
  <label style="width:170px">Arbeiten insgesamt<input type="number" id="ssu" min="1" max="99" value="${kSus(L)}" title="Ausgangswert: Klassengröße (${L.rows.length})"></label>
  <label style="width:200px">x,5 zählt in der Verteilung zur${sel("sti",[["besser","besseren Note"],["schlechter","schlechteren Note"]],L.tie)}</label></div>
  <p class="note" style="margin:0">Der Zähler zeigt, wie viele Arbeiten fertig sind: gezählt werden die Einträge in der gewählten Aufgabe (z. B. die letzte, die du korrigierst). Ein zweiter Zähler hilft, wenn du in zwei Durchgängen korrigierst. „Arbeiten insgesamt“ startet mit der Klassengröße – verringere die Zahl, wenn jemand gefehlt hat; der Korrektur-Timer übernimmt sie. Ausgeblendete Aufgaben-Spalten behalten ihre Werte.</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="sx">Abbrechen</button><button class="btn pri" id="so">Übernehmen</button></div>`,d=>{
    const q=s=>d.querySelector(s);q("#sx").onclick=()=>d.close();uiSchublade(d,[0,1]);
    const abU=()=>{const g=+q("#skk").value>0;q("#sabw").style.display=g?"none":"";q("#seiw").style.display=g?"":"none";q("#sabnw").style.display=g||!q("#sabz").checked?"none":""};q("#sabz").onchange=abU;abU();
    if(q("#skk"))q("#skk").onchange=()=>{abU();const g=+q("#skk").value>0;q("#sgw").style.display=g?"":"none";q("#srub").textContent=g?"Einzelwertung · mein Teil":"Bewertung";
      d.querySelectorAll("[data-tsrc]").forEach(l=>{const src=l.dataset.tsrc;l.style.display=(src==="noteG"&&!g)?"none":""})};
    q("#sedit").onclick=()=>{d.close();openScaleEditor({name:kSc(L).name,L,g:0})};
    if(q("#seditG"))q("#seditG").onclick=()=>{d.close();openScaleEditor({name:kSc(L,1).name,L,g:1})};
    q("#so").onclick=async()=>{
      const nsa=q("#ssa").value,nsaG=q("#ssaG")?q("#ssaG").value:null,abz=q("#sabz").checked;
      const chSc=nsa!==kSc(L).name,chG=nsaG&&nsaG!==kSc(L,1).name,chAbz=abz!==!!L.abz;
      if(chSc||chG||chAbz){const n=kNoteDiff(L,T=>{if(chSc){T.sc=snap(nsa);T.schulart=scGet(nsa).base}if(chG){T.scG=snap(nsaG);T.schulartG=scGet(nsaG).base}if(chAbz)T.abz=abz});
        if(n&&!(await askYesNo("Noten ändern sich",`Mit ${chSc||chG?"dem neuen Notenschlüssel":"dieser Einstellung"} ändern sich <b>${n} Note${n>1?"n":""}</b> in dieser Auswertung.${kSends(L).length?" Im Notenbuch ändert sich erst etwas, wenn du bei der folgenden Rückfrage zustimmst.":""}`,"Ja, übernehmen",false)))return}
      if(chSc){L.sc=snap(nsa);L.schulart=scGet(nsa).base}if(chG){L.scG=snap(nsaG);L.schulartG=scGet(nsaG).base}
      const tgs={};d.querySelectorAll("[data-tg]").forEach(x=>{if(x.closest("[data-tsrc]").style.display!=="none"&&x.value)tgs[x.dataset.tg]=x.value});
      if(Object.values(tgs).some((k,i,a)=>a.indexOf(k)!==i)){alert("Zwei Noten können nicht in dieselbe Spalte. Bitte eine andere Spalte wählen.");return}
      if(d.querySelector("[data-tg]")){const c=kTgCls(L)||Y().classes.find(x=>x.id===L.cls);L.tg={cid:c.id,keys:tgs}}
      if(q("#skk")){const nk=+q("#skk").value;if(nk!==kNK(L)){L.nK=nk;if(L.sents&&nk===0)delete L.sents.noteG;if(L.tg&&L.tg.keys&&nk===0&&L.tg.keys.noteG&&!L.tg.keys.note){L.tg.keys.note=L.tg.keys.noteG;delete L.tg.keys.noteG}}}
      if(chAbz){const was=kAbz(L);L.abz=abz;if(was!==kAbz(L))kAbzSwap(L,kAbz(L))}L.abzN=q("#sabn").value.trim();L.hilfen=hilfenRead(d,"sh");kTools(L);L.mdl=q("#smd").checked;if(!L.mdl&&L.tg&&L.tg.keys)delete L.tg.keys.mdl;
      L.einzel=q("#sei").value==="1";if(kG(L)&&!L.einzel&&L.tg&&L.tg.keys){delete L.tg.keys.note;if(L.sents)delete L.sents.note}
      L.name=q("#sn").value.trim()||L.name;L.fach=q("#sfa").value.trim();if(q("#sar").value!==L.art){L.art=q("#sar").value;L.artN=""}
      L.tasks=[0,1].map(i=>parseInt(q("#stk"+i).value,10)).filter(x=>x>=1&&x<=MAXA);if(!L.tasks.length)L.tasks=[L.nA];
      const m=NR.parseNum(q("#smx").value);if(m>0)L.max=m;L.step=+q("#sst").value;
      if(q("#ssaG")){const g=NR.parseNum(q("#smxG").value);if(g>0)L.maxG=g;L.stepG=+q("#sstG").value}
      const na=parseInt(q("#sna").value,10);L.nA=na>=1&&na<=MAXA?na:L.nA;L.tie=q("#sti").value;
      const su=parseInt(q("#ssu").value,10);L.sus=(su>0&&su<=99&&su!==L.rows.length)?su:null;
      save();d.close();renderKEditor(L);kCheckRows(L,L.rows.map((_,i)=>i))};
  });
}
function openKMore(L){
  dialog(`<h2>${esc(L.name)}</h2>
  <div class="grid2" style="grid-template-columns:1fr 1fr">
   ${LIGHT?`<button class="tpl" id="mxl"><b>Excel exportieren</b><span class="note">Werte als .xlsx – zum Weiterarbeiten in der eigenen Excel</span></button>`:`<button class="tpl" id="mcsv"><b>CSV exportieren</b><span class="note">Mit Excel-Formeln, im NotiQ-light-Format – lässt sich wieder importieren</span></button>`}
   <button class="tpl" id="mdup"><b>Duplizieren</b><span class="note">Gleiche Einstellungen und Namen, ohne Punkte</span></button>
   <button class="tpl" id="mvor"><b>Als Vorlage speichern</b><span class="note">Einstellungen für künftige Korrekturen merken</span></button>
   <button class="tpl" id="mkey"><b>Notenschlüssel drucken</b><span class="note">Punktegrenzen dieser Arbeit, z. B. für die Rückgabe</span></button>
   <button class="tpl" id="mdel"><b style="color:var(--red)">Auswertung löschen</b><span class="note">Mit Sicherheitsfrage; Noten im Notenbuch bleiben</span></button>
  </div><div class="row" style="justify-content:flex-end"><button class="btn" id="mx">Schließen</button></div>`,d=>{
    const q=s=>d.querySelector(s);q("#mx").onclick=()=>d.close();
    if(q("#mcsv"))q("#mcsv").onclick=()=>{d.close();kExport(L,"csv")};if(q("#mxl"))q("#mxl").onclick=()=>{d.close();kExport(L,"xlsx")};
    q("#mvor").onclick=async()=>{d.close();const nm=await askText("Als Vorlage speichern","Name der Vorlage",vFrei("a",kArt(L)));if(!nm)return;VL("a").push({id:uid(),name:vFrei("a",nm),cfg:{art:L.art,artN:L.artN||"",sa:kSc(L).name,saG:kSc(L,kG(L)).name,max:L.max,maxG:kG(L)?L.maxG:L.max,nA:L.nA,st:L.step,mdl:!!L.mdl,abz:kAbz(L),abzN:kAbzN(L),nK:kNK(L),einzel:L.einzel!==false}});save();toast(`Vorlage „${nm}“ gespeichert`)};
    q("#mkey").onclick=()=>{d.close();const a={label:kG(L)?"EINZEL · ":"",name:kScLabel(L),type:L.schulart,rows:kSc(L).rows,max:L.max,step:L.step};printKey(kG(L)?[...(kEinz(L)?[a]:[]),{label:"GESAMT · ",name:kScLabel(L,1),type:L.schulartG,rows:kSc(L,1).rows,max:L.maxG,step:L.stepG}]:[a],L.name)};
    q("#mdup").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");const c=JSON.parse(JSON.stringify(L));c.id=uid();c.name=L.name+" (Kopie)";c.created=Date.now();c.sents=null;
      c.rows=L.rows.map(r=>kRow(r.k,r.v,r.sid));KL().unshift(c);save();d.close();view.kid=c.id;renderErst()};
    q("#mdel").onclick=async()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");d.close();if(!(await askYesNo(`„${L.name}“ löschen?`,`Alle Punkte und Einzelleistungen dieser Auswertung gehen verloren. Die Noten im Notenbuch bleiben, wie sie sind – aber das Original zum Nachsehen ist dann weg.<br><br>Tipp: Vorher über „Excel“ exportieren.`,"Ja, Auswertung löschen")))return;Y().korr=KL().filter(x=>x.id!==L.id);save();d.close();view.kid=null;renderErst()};
  });
}

/* ---------- Ins Notenbuch übernehmen ---------- */
const kNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ß]/g,"");
function kConvert(v,fromType,sys){ // Wert aus der Korrektur → Notensystem der Klasse
  if(!num(v))return {v:null};
  const kurs=NR.isNP(fromType);
  if(sys==="NP"){if(!kurs)return {err:"Klasse rechnet in Notenpunkten"};return {v:Math.round(v)}}
  if(kurs)return {err:"Notenpunkte, Klasse rechnet in Noten"};
  let x=Math.round(v*100)/100;
  if(sys==="Noten"&&Math.abs(x*4-Math.round(x*4))>1e-9){const y=rq(x,.25);return {v:y,info:`gerundet ${fmtG(x)} → ${fmtG(y)}`}}
  if(sys==="Dezimal"&&Math.abs(x*10-Math.round(x*10))>1e-9&&Math.abs(x*4-Math.round(x*4))>1e-9){const y=rq(x,.1);return {v:y,info:`gerundet ${fmtG(x)} → ${fmtG(y)}`}}
  return {v:x};
}
function openKTransfer(L){
  const y=Y(),cls=y.classes.filter(c=>c.students.length);
  if(!cls.length)return toast("Im Notenbuch gibt es noch keine Klasse mit Schüler:innen");
  const SR=kSrcs(L),C0=kCompute(L),tg=L.tg||{keys:{}};
  const nVals=src=>L.rows.filter((r,i)=>num(kRaw(L,i,C0,src))).length;
  const okC=id=>cls.find(c=>c.id===id);
  const st={cid:okC(tg.cid)?tg.cid:(L.cls&&okC(L.cls))?L.cls:cls[0].id,on:{},key:{},over:false,pick:{}};
  SR.forEach(([src],j)=>{const k=(tg.keys||{})[src]||(L.sents&&L.sents[src]&&L.sents[src].key)||null;st.key[src]=k;st.on[src]=!!k||(j===0&&!Object.values(tg.keys||{}).some(Boolean))});
  const defKey=(c,src)=>{const ks=targets(c).map(t=>t[0]).filter(k=>/^[12]/.test(k)),want=src==="mdl"?"m":"ka",hn=hjNowG(),taken=new Set(Object.entries(st.key).filter(([s2,k])=>s2!==src&&st.on[s2]&&k).map(([,k])=>k));
    for(const hj of [hn,hn===1?2:1])for(const k of ks)if(+k[0]===hj&&k.slice(1).startsWith(want)&&!taken.has(k)&&!c.students.some(s=>num(s.g[k])))return k;
    return ks.find(k=>k.slice(1).startsWith(want)&&!taken.has(k))||ks[0]};
  dialog(`<h2>Ins Notenbuch übernehmen</h2><p style="margin:0;color:var(--mut)">${esc(L.name)} · Wähle, welche Noten in welche Spalte gehen. Die Namen werden automatisch zugeordnet – prüfe die Vorschau, bevor du übernimmst.</p>
  <div class="row"><label style="flex:1;min-width:200px">Klasse<select id="tc">${cls.map(c=>`<option value="${c.id}">${esc(c.name)} ${esc(c.fach)}</option>`).join("")}</select></label></div>
  <div class="prev" style="max-height:none"><table style="width:100%"><thead><tr><th></th><th style="text-align:left">Note aus der Korrektur</th><th style="text-align:left">→ Spalte im Notenbuch</th><th style="text-align:left">Stand</th></tr></thead><tbody id="tsrc"></tbody></table></div>
  <label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="to"> vorhandene Noten in den Zielspalten überschreiben</label>
  <div id="tp"></div>
  <div class="row" style="justify-content:space-between"><span class="note" id="ti"></span><span class="row"><button class="btn" id="tx">Abbrechen</button><button class="btn pri" id="tg">Übernehmen</button></span></div>`,d=>{
    const q=s=>d.querySelector(s);let plan={},rowsS=[];
    q("#tc").value=st.cid;
    const drawSrc=()=>{const c=okC(st.cid),T=targets(c).filter(t=>/^[12]/.test(t[0]));
      SR.forEach(([src])=>{if(st.on[src]&&(!st.key[src]||!T.some(t=>t[0]===st.key[src])))st.key[src]=defKey(c,src)});
      q("#tsrc").innerHTML=SR.map(([src,lab])=>{const n=nVals(src),S=L.sents&&L.sents[src]&&L.sents[src].cid===c.id?L.sents[src]:null;
        return `<tr><td><input type="checkbox" data-on="${src}" ${st.on[src]?"checked":""} ${n?"":"disabled"} aria-label="${esc(lab)} übertragen"></td><td><b style="font-weight:600">${esc(lab)}</b> <span class="note">${n} Wert${n===1?"":"e"}</span></td>
        <td><select data-key="${src}" ${st.on[src]?"":"disabled"} style="font-size:12.5px;padding:4px;border:1px solid var(--line2);border-radius:3px;background:var(--inp);color:var(--ink)">${T.filter(([k])=>src==="mdl"?/^[12]m/.test(k)||k===st.key[src]:true).map(([k,l])=>{const m=c.students.filter(s=>num(s.g[k])).length;return `<option value="${k}" ${k===st.key[src]?"selected":""}>${l}${m?` (${m} belegt)`:""}</option>`}).join("")}</select></td>
        <td class="note">${S?`bereits übertragen → ${esc(kKeyLabel(c,S.key))}`:n?"":"noch keine Werte"}</td></tr>`}).join("");
      d.querySelectorAll("[data-on]").forEach(cb=>cb.onchange=()=>{st.on[cb.dataset.on]=cb.checked;drawSrc();build()});
      d.querySelectorAll("[data-key]").forEach(se=>se.onchange=()=>{st.key[se.dataset.key]=se.value;build()})};
    const build=()=>{
      const c=okC(st.cid),C=kCompute(L),sys=c.set.system,on=SR.filter(([src])=>st.on[src]&&st.key[src]);
      const byId=new Map(c.students.map(s=>[s.id,s])),byName=new Map(),byN=new Map();
      c.students.forEach(s=>{byName.set(kNorm(s.n)+"|"+kNorm(s.v),s);const k=kNorm(s.n);byN.set(k,byN.has(k)?null:s)});
      plan={};rowsS=[];
      L.rows.forEach((r,i)=>{if(!r.miss&&!on.some(([src])=>num(kRaw(L,i,C,src))))return;
        const s=st.pick[i]!==undefined?(st.pick[i]?byId.get(st.pick[i]):null):(r.sid&&byId.get(r.sid))||byName.get(kNorm(r.k)+"|"+kNorm(r.v))||(r.k&&byN.get(kNorm(r.k)))||null;
        rowsS.push({i,r,s})});
      for(const [src] of on){const key=st.key[src],typ=src==="noteG"?L.schulartG:L.schulart;plan[src]=[];
        for(const {i,r,s} of rowsS){if(r.miss){plan[src].push(src!=="mdl"&&s?{i,r,s,miss:true,v:null,stt:num(s.g[key])?`fehlt – vorhandene ${fmtG(s.g[key])} bleibt`:"fehlt → Nachschreiber-Liste",cl:"warn",go:false}:s?null:{i,r,s,miss:true,v:null,stt:"fehlt · keine Zuordnung",cl:"bad",go:false});continue}
          const raw=kRaw(L,i,C,src);if(!num(raw)){plan[src].push(null);continue}
          const cv=src==="mdl"?(()=>{const p=parseGrade(String(raw),sys);return p.ok?{v:p.v}:kConvert(raw,sys==="NP"?"BG: Kursstufe":"",sys)})():kConvert(raw,typ,sys);
          const old=s?s.g[key]:null;let stt,cl="";
          if(cv.err){stt=cv.err;cl="bad"}else if(!s){stt="keine Zuordnung";cl="bad"}
          else if(num(old)&&Math.abs(old-cv.v)<1e-9)stt="unverändert";
          else if(num(old)&&!st.over){stt=`belegt (${fmtG(old)}) – bleibt`;cl="warn"}
          else{stt=num(old)?`überschreibt ${fmtG(old)}`:"neu";if(cv.info)stt+=" · "+cv.info;cl=num(old)||cv.info?"warn":"ok"}
          plan[src].push({i,r,s,v:cv.v,stt,cl,go:cl==="ok"||(cl==="warn"&&!/bleibt/.test(stt))})}}
      const dupK=on.map(([src])=>st.key[src]).find((k,i,a)=>a.indexOf(k)!==i);
      const opts=s=>`<option value="">— nicht übernehmen —</option>`+c.students.map(x=>`<option value="${x.id}" ${s&&s.id===x.id?"selected":""}>${esc(x.n)}, ${esc(x.v)}</option>`).join("");
      q("#tp").innerHTML=dupK?`<div class="kswarn">Zwei Noten zeigen auf dieselbe Spalte (${esc(kKeyLabel(c,dupK))}). Bitte eine andere Zielspalte wählen.</div>`
        :rowsS.length&&on.length?`<div class="prev" style="max-height:340px"><table style="width:100%"><thead><tr><th style="text-align:left">Korrektur</th><th style="text-align:left">→ Schüler:in im Notenbuch</th>${on.map(([src,lab])=>`<th style="text-align:left">${esc(lab.replace(/ \(mein Teil\)| ohne Abzug/,""))}<br><span style="font-weight:400;color:var(--mut);text-transform:none">→ ${esc(kKeyLabel(c,st.key[src]))}</span></th>`).join("")}</tr></thead><tbody>${rowsS.map((x,ri)=>`<tr><td>${esc(x.r.k)}${x.r.v?", "+esc(x.r.v):""}</td><td><select data-pk="${x.i}" style="font-size:12px;padding:3px;border:1px solid var(--line2);border-radius:3px;background:var(--inp);color:var(--ink)">${opts(x.s)}</select></td>${on.map(([src])=>{const p=plan[src][ri];return p?`<td class="kts ${p.cl}"><b style="color:var(--ink)">${p.miss?"fehlt":p.v==null?"–":fmtG(p.v)}</b> · ${esc(p.stt)}</td>`:`<td class="note">–</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`
        :`<div class="empty" style="padding:16px">${on.length?"Noch keine Werte für die gewählten Noten eingetragen.":"Bitte mindestens eine Note zum Übertragen auswählen."}</div>`;
      d.querySelectorAll("[data-pk]").forEach(s=>s.onchange=()=>{st.pick[+s.dataset.pk]=s.value;build()});
      const nm=dupK?0:on.reduce((a,[src])=>a+plan[src].filter(p=>p&&p.miss&&p.s&&!num(p.s.g[st.key[src]])).length,0);
      const go=dupK?0:on.reduce((a,[src])=>a+plan[src].filter(p=>p&&p.go).length,0)+nm,miss=c.students.filter(s=>!rowsS.some(x=>x.s&&x.s.id===s.id)).length;
      q("#ti").textContent=dupK?"":`${go} Note${go===1?"":"n"} werden übernommen${on.length>1?` (${on.map(([src,lab])=>plan[src].filter(p=>p&&p.go).length+" × "+lab.split(" (")[0].replace(" ohne Abzug Sprache"," o. Abzug")).join(", ")})`:""}${miss?` · ${miss} Schüler:innen ohne Wert`:""}`;
      q("#tg").disabled=!go;
    };
    q("#tc").onchange=()=>{st.cid=q("#tc").value;st.pick={};SR.forEach(([src])=>st.key[src]=null);drawSrc();build()};
    q("#to").onchange=()=>{st.over=q("#to").checked;build()};
    q("#tx").onclick=()=>d.close();
    q("#tg").onclick=()=>{const c=okC(st.cid),on=SR.filter(([src])=>st.on[src]&&st.key[src]);let tot=0;const labs=[];
      if(!L.sents)L.sents={};L.tg={cid:c.id,keys:{...(L.tg&&L.tg.cid===c.id?L.tg.keys:{})}};
      for(const [src,lab] of on){const key=st.key[src],go=plan[src].filter(p=>p&&p.go);
        const old=L.sents[src],same=old&&old.cid===c.id&&old.key===key,vals=same?(old.vals||{}):{};
        go.forEach(p=>{p.s.g[key]=p.v;if(!p.r.sid)p.r.sid=p.s.id;vals[p.s.id]=p.v;if(p.s.miss&&p.s.miss[key])delete p.s.miss[key]});
        plan[src].filter(p=>p&&p.miss&&p.s&&!num(p.s.g[key])).forEach(p=>{p.s.miss=p.s.miss||{};if(!p.s.miss[key])p.s.miss[key]={at:Date.now(),d:""};if(!p.r.sid)p.r.sid=p.s.id});
        plan[src].filter(p=>p&&p.s&&/unverändert/.test(p.stt)).forEach(p=>vals[p.s.id]=p.v);
        const kl=(targets(c).find(t=>t[0]===key)||[0,key])[1];
        L.sents[src]={cid:c.id,key,src,name:`${c.name} · ${kl}`,at:Date.now(),n:go.length,vals,skip:{}};L.tg.keys[src]=key;tot+=go.length;labs.push(kl)}
      if(!L.cls)L.cls=c.id;KS.pend.clear();
      save();d.close();toast(`${tot} Noten nach ${c.name} übernommen · ${labs.join(", ")}`);view.cls=c.id;view.mode="buch";view.kid=L.id;render()};
    drawSrc();build();
  });
}

/* ---------- Notenschlüssel (Übersicht, wie Tab 4) ---------- */
/* ---------- Notenschlüssel: Standard, angepasst, eigene · jede Auswertung friert ihren Schlüssel ein ---------- */
const cloneRows=r=>r.map(x=>[x[0],x[1]]);
const sameRows=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x[0]===b[i][0]&&Math.abs(x[1]-b[i][1])<1e-9);
function SCDB(){if(!DB.scales)DB.scales={over:{},own:{}};return DB.scales}
const scHidden=n=>(SCDB().hide||[]).includes(n);
function scList(){const S=SCDB();
  return [...NR.TYPES.map(t=>({name:t,base:t,rows:S.over[t]||NR.SCALES[t],kind:S.over[t]?"over":"std"})),
          ...Object.entries(S.own).map(([n,o])=>({name:n,base:o.base,rows:o.rows,kind:"own"}))]}
const scGet=name=>scList().find(x=>x.name===name)||scList().find(x=>x.name==="BG: Eingangsklasse");
const scOpts=cur=>{const l=scList().filter(e=>!scHidden(e.name)||e.name===cur),o=e=>`<option value="${esc(e.name)}" ${e.name===cur?"selected":""}>${esc(e.name)}${e.kind==="over"?" (angepasst)":""}</option>`,own=l.filter(e=>e.kind==="own"),std=l.filter(e=>e.kind!=="own");
  return own.length?`<optgroup label="Eigene Schlüssel">${own.map(o).join("")}</optgroup><optgroup label="Mitgeliefert">${std.map(o).join("")}</optgroup>`:std.map(o).join("")};
const snap=name=>{const e=scGet(name);return {name:e.name,rows:cloneRows(e.rows),at:Date.now(),adj:false}};
function kSc(L,g){const k=g?"scG":"sc",t=g?L.schulartG:L.schulart;
  if(!L[k])L[k]={name:t,rows:cloneRows(NR.rowsOf(t)||NR.SCALES["BG: Eingangsklasse"]),at:L.created||Date.now(),adj:false};return L[k]}
const kScLabel=(L,g)=>{const s=kSc(L,g);return s.name+(s.adj?" · angepasst für diese Arbeit":"")};
const kLim=(L,g)=>g?NR.limits(L.schulartG,L.maxG,L.stepG,kSc(L,1).rows):NR.limits(L.schulart,L.max,L.step,kSc(L).rows);
function kNoteDiff(L,mut){const C0=kCompute(L),T=JSON.parse(JSON.stringify(L));mut(T);const C1=kCompute(T),k=kSrcMain(L);
  return C0.rows.filter((r,i)=>r[k]!=null&&(C1.rows[i][k]==null||Math.abs(r[k]-C1.rows[i][k])>1e-9)).length}
function keyRows(type,max,step,rows){
  const lims=NR.limits(type,max,step,rows);
  return lims.map((r,i)=>{const up=i===0?max:lims[i-1].lim-step;return {g:r.g,pct:r.pct,lo:r.lim,hi:up,empty:up<r.lim-1e-9}});
}
function mergeScales(j,overwrite){
  if(!j||j.art!=="notenschluessel")return 0;const S=SCDB();let n=0;
  for(const [t,rows] of Object.entries(j.angepasst||{}))if(NR.SCALES[t]&&Array.isArray(rows)&&(overwrite||!S.over[t])&&!sameRows(S.over[t],rows)){S.over[t]=cloneRows(rows);n++}
  for(const [nm,o] of Object.entries(j.eigene||{}))if(o&&NR.rowsOf(o.basis)&&Array.isArray(o.grenzen)&&(overwrite||!S.own[nm])&&!(S.own[nm]&&sameRows(S.own[nm].rows,o.grenzen))){S.own[nm]={base:o.basis,rows:cloneRows(o.grenzen)};n++}
  return n;
}
function scalesJSON(){const S=SCDB();return {app:"NotiQ",art:"notenschluessel",v:1,stand:new Date().toISOString(),
  angepasst:S.over,eigene:Object.fromEntries(Object.entries(S.own).map(([n,o])=>[n,{basis:o.base,grenzen:o.rows}]))}}
function loadRepoScales(){try{fetch("notenschluessel.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!DB)return;const n=mergeScales(j,false);if(n){save();toast(`${n} Notenschlüssel aus notenschluessel.json ergänzt`)}}).catch(()=>{})}catch(e){}}

/* NotiQ light: dauerhafte Schlüssel gehen nur über notenschluessel.json im GitHub-Ordner */
function lightScaleHint(){dialog(`<h2>Dauerhaft speichern</h2>
  <p style="margin:0;color:var(--mut);line-height:1.55">NotiQ light merkt sich keine Daten. Der geänderte Schlüssel gilt, bis du das Fenster schließt. Damit er <b>dauerhaft</b> gilt – auch auf anderen Geräten:</p>
  <ol style="margin:0;padding-left:20px;line-height:1.6;color:var(--ink)"><li><b>notenschluessel.json</b> hier exportieren.</li><li>Auf GitHub das NotiQ-light-Repository öffnen → <b>Add file → Upload files</b>.</li><li>Datei hineinziehen (vorhandene wird ersetzt) → <b>Commit changes</b>.</li><li>Nach ein bis zwei Minuten lädt NotiQ light den Schlüssel bei jedem Start automatisch.</li></ol>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="lsx">Später</button><button class="btn pri" id="lse">${I.exp}notenschluessel.json exportieren</button></div>`,d=>{d.classList.add("narrow");
  d.querySelector("#lsx").onclick=()=>d.close();d.querySelector("#lse").onclick=()=>{download(new Blob([JSON.stringify(scalesJSON(),null,1)],{type:"application/json"}),"notenschluessel.json");d.close()}})}
function openScaleIO(){
  const S=SCDB(),n=Object.keys(S.over).length+Object.keys(S.own).length;
  dialog(`<h2>Notenschlüssel austauschen</h2>
  <p style="margin:0;color:var(--mut);line-height:1.55">${LIGHT?`Eigene und angepasste Schlüssel als Datei sichern und wieder einlesen – zum Aufheben, für ein anderes Gerät oder zum Weitergeben an Kolleg:innen. Liegt <code>notenschluessel.json</code> im Ordner der App (z. B. im GitHub-Repository neben index.html), lädt ${NAME} sie bei jedem Start automatisch.`:`In ${NAME} liegen deine Schlüssel verschlüsselt bei deinen Daten (und damit in jeder Sicherung bzw. der verbundenen Cloud-Datei). Für <b>NotiQ light</b> und neue Geräte gibt es die Datei <code>notenschluessel.json</code>: Lege sie in dein GitHub-Repository neben index.html – beide Apps lesen sie beim Start.`}</p>
  <p class="note" style="margin:0">${n?`${n} angepasste bzw. eigene Schlüssel vorhanden.`:"Noch keine angepassten oder eigenen Schlüssel."}</p>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><span class="row" style="gap:8px"><button class="btn" id="sio">Datei einlesen …</button><input type="file" id="sif" hidden></span>
  <span class="row" style="gap:8px"><button class="btn" id="six">Schließen</button><button class="btn pri" id="sie">${I.exp}notenschluessel.json exportieren</button></span></div>`,d=>{
    d.querySelector("#six").onclick=()=>d.close();
    d.querySelector("#sie").onclick=()=>download(new Blob([JSON.stringify(scalesJSON(),null,1)],{type:"application/json"}),"notenschluessel.json");
    d.querySelector("#sio").onclick=()=>d.querySelector("#sif").click();
    d.querySelector("#sif").onchange=async ev=>{try{const j=JSON.parse(await ev.target.files[0].text());const k=mergeScales(j,true);if(!j||j.art!=="notenschluessel")throw 0;save();toast(k?`${k} Schlüssel übernommen`:"Keine neuen Schlüssel in der Datei");d.close();if(view.ksub==="key")renderKeyView()}catch(x){toast("Datei nicht lesbar")}};
  });
}
function printKey(list,title){
  const one=k=>{const rows=keyRows(k.type,k.max,k.step,k.rows);
    return `<div style="flex:1"><div class="pr" style="margin-bottom:4pt">${k.label||""}${esc(k.name)} · ${kf(k.max)} Punkte · ${STEPN[k.step]}</div><table><thead><tr><th class="l">${NR.isNP(k.type)?"NP":"Note"}</th><th>von</th><th>bis</th><th>ab %</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="l ${kFail(r.g,k.type)?"b":""}" style="font-weight:600">${NR.fmtGrade(r.g,k.type)}</td><td>${r.empty?"–":kf(r.lo)}</td><td>${r.empty?"–":kf(r.hi)}</td><td>${NR.fmtNum(r.pct*100,1)}</td></tr>`).join("")}</tbody></table></div>`};
  $("#print").innerHTML=`<style>@page{size:A4 portrait;margin:14mm}</style><div class="pp"><div class="pl"></div><div class="ph"><div><div class="pr">NOTENSCHLÜSSEL</div><h3>${esc(title||"Punkteverteilung")}</h3></div><div class="pm">${kuerzelHTML()}${new Date().toLocaleDateString("de-DE")}</div></div>
  <div style="display:flex;gap:18pt;align-items:flex-start">${list.map(one).join("")}</div>
  <div class="foot"><span>Bei gleicher Untergrenze zählt die bessere Note. „–“: Notenstufe fällt bei dieser Punktzahl weg.</span><span>${NAME}</span></div></div>`;
  doPrint();
}

/* ---------- Namensabgleich (verzeiht Umlaute, Groß/klein, vertauschte Reihenfolge, kleine Tippfehler) ---------- */
const kFold=s=>String(s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z]/g,"");
const kFold2=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ß/g,"ss").replace(/[^a-z]/g,"");
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=[...Array(n+1).keys()];
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function splitName(n,v){n=String(n||"").trim();v=String(v||"").trim();
  if(!v&&n.includes(",")){const p=n.split(",");return [p[0].trim(),p.slice(1).join(" ").trim()]}
  if(!v&&/\s/.test(n)){const p=n.split(/\s+/);return [p.pop(),p.join(" ")]}return [n,v]}
function kMatch(list,n,v,used){ // list: [{id,n,v}]
  [n,v]=splitName(n,v);const N=[kFold(n),kFold2(n)],V=[kFold(v),kFold2(v)];if(!N[0]&&!V[0])return {s:null,lvl:null};
  const free=list.filter(x=>!used||!used.has(x.id));
  const eq=(a,B)=>B.includes(kFold(a))||B.includes(kFold2(a));
  let h=free.filter(x=>eq(x.n,N)&&(eq(x.v,V)||!V[0]));if(h.length===1)return {s:h[0],lvl:V[0]?"sicher":"wahrscheinlich"};
  h=free.filter(x=>eq(x.n,V)&&eq(x.v,N));if(h.length===1)return {s:h[0],lvl:"sicher"};
  h=free.filter(x=>eq(x.n,N)&&V[0]&&kFold(x.v)[0]===V[0][0]);if(h.length===1)return {s:h[0],lvl:"wahrscheinlich"};
  h=free.filter(x=>eq(x.n,N));if(h.length===1)return {s:h[0],lvl:"wahrscheinlich"};
  if(V[0]){h=free.filter(x=>eq(x.v,V)&&lev(kFold(x.n),N[0])<=Math.max(1,Math.min(2,Math.floor(N[0].length/3))));if(h.length===1)return {s:h[0],lvl:"prüfen"}}
  const full=N[0]+V[0];let best=null,bd=99,tie=false;
  for(const x of free){const d=Math.min(lev(kFold(x.n)+kFold(x.v),full),lev(kFold(x.v)+kFold(x.n),full),V[0]?99:lev(kFold(x.n),N[0]));if(d<bd){bd=d;best=x;tie=false}else if(d===bd)tie=true}
  const lim=Math.max(1,Math.min(3,Math.floor(full.length/4)));
  if(best&&!tie&&bd<=lim)return {s:best,lvl:"prüfen"};return {s:null,lvl:null};
}
const LVL={sicher:["ok","sicher"],wahrscheinlich:["ok","wahrscheinlich"],"prüfen":["warn","bitte prüfen"]};

/* ---------- Aus Excel einfügen (Korrektur) ---------- */
function kPasteTargets(L){const t=[["","— ignorieren —"],["n","Nachname"],["v","Vorname"],["nv","Nachname, Vorname"],["vn","Vorname Nachname"]];
  for(let i=0;i<MAXA;i++)t.push(["a"+i,"A"+(i+1)]);if(kAbz(L))t.push(["abz",esc(kAbzN(L))]);if(L.mdl)t.push(["mdl","mdl. Note"]);
  KK.slice(0,kNK(L)).forEach((k,i)=>t.push([k,"Pkt. KuK "+(i+1)]));return t}
function kGuessCol(h,i,n){h=String(h||"").toLowerCase().trim();
  if(/^nach/.test(h))return "n";if(/^vor/.test(h))return "v";if(/name/.test(h))return "nv";
  let m=h.match(/^a\s*(\d{1,2})$/)||h.match(/^aufgabe\s*(\d{1,2})/);if(m&&+m[1]>=1&&+m[1]<=MAXA)return "a"+(+m[1]-1);
  if(/abzug/.test(h))return "abz";if(/mdl|mündl|muendl/.test(h))return "mdl";m=h.match(/kuk\s*([1-4])/);if(m)return "k"+m[1];
  if(h)return "";return i===0?(n>1?"n":"nv"):i===1?"v":""}
function openKPaste(L){
  const T=kPasteTargets(L),linked=!!(L.cls&&L.rows.some(r=>r.sid));
  dialog(`<h2>Aus Excel einfügen · ${esc(L.name)}</h2>
  <p style="margin:0;color:var(--mut)">Zeilen in Excel markieren (mit oder ohne Kopfzeile), kopieren und hier mit Strg+V bzw. ⌘+V einfügen. Kopfzeilen wie „A1“, „Abzug Sprache“ oder „mdl. Note“ werden erkannt; Namen werden der Liste zugeordnet – Reihenfolge egal.</p>
  <textarea id="kpt" placeholder="Hier einfügen …"></textarea><div id="kpp"></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><span class="row" style="gap:14px"><label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" id="kpo"> vorhandene Werte überschreiben</label>
  ${linked?"":`<label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" id="kpn" checked> nicht gefundene Namen als neue Zeilen anlegen</label>`}</span>
  <span class="row" style="gap:8px"><span class="note" id="kpi"></span><button class="btn" id="kpx">Abbrechen</button><button class="btn pri" id="kpg">Übernehmen</button></span></div>`,d=>{
    const q=s=>d.querySelector(s);let rows=[],map=[],hdr=false,pick={};
    const list=()=>L.rows.map((r,i)=>({id:String(i),n:r.k,v:r.v}));
    const parse=()=>{const txt=q("#kpt").value.replace(/\r/g,"").replace(/\n+$/,"");rows=txt?txt.split("\n").map(l=>l.split("\t")):[];
      const n=Math.max(0,...rows.map(r=>r.length));hdr=rows.length>1&&rows[0].some(x=>/[a-zäöü]/i.test(x))&&rows[0].every(x=>NR.parseNum(x)===null)&&/a\s*1|nach|vor|name|abzug|mdl|kuk|aufgabe/i.test(rows[0].join(" "));
      map=[...Array(n)].map((_,i)=>kGuessCol(hdr?rows[0][i]:"",i,n));pick={};draw()};
    const plan=()=>{const body=hdr?rows.slice(1):rows,used=new Set(),out=[];
      body.forEach((r,bi)=>{let n="",v="";const vals={};let bad=[];
        map.forEach((m,i)=>{const x=(r[i]||"").trim();if(!m)return;if(m==="n")n=x;else if(m==="v")v=x;else if(m==="nv"){const p=x.split(",");n=p[0].trim();v=(p[1]||"").trim()}
          else if(m==="vn"){const p=x.split(/\s+/);n=p.pop()||"";v=p.join(" ")}else if(x!==""){if(m[0]==="a"&&m!=="abz"&&/^f(ehlt)?$/i.test(x)){vals.__miss=1;return}const y=NR.parseNum(m==="mdl"?gradeText(x):x);if(y===null)bad.push(x);else vals[m]=y}});
        if(!n&&!v&&!Object.keys(vals).length)return;
        let M=pick[bi]!==undefined?{s:pick[bi]===""?null:list()[+pick[bi]],lvl:pick[bi]===""?null:"sicher"}:kMatch(list(),n,v,used);if(M.s)used.add(M.s.id);
        Object.keys(vals).forEach(k=>{if(k[0]==="a"&&vals[k]>L.max+1e-9)bad.push(kf(vals[k]))});
        out.push({bi,n,v,vals,bad,M})});return out};
    const draw=()=>{const P=plan(),n=map.length;if(!rows.length){q("#kpp").innerHTML="";return}
      const ro=list();
      let h=`<div class="note">${P.length} Zeilen erkannt${hdr?" · Kopfzeile wird übersprungen":""}</div><div class="prev" style="max-height:300px"><table><thead><tr>${map.map((m,i)=>`<th><select data-mi="${i}">${T.map(([v,l])=>`<option value="${v}" ${m===v?"selected":""}>${l}</option>`).join("")}</select></th>`).join("")}<th style="text-align:left">→ Zeile in der Auswertung</th></tr></thead><tbody>`;
      h+=P.slice(0,60).map(p=>{const r=(hdr?rows.slice(1):rows)[p.bi],lv=p.M.lvl?LVL[p.M.lvl]:null;
        return `<tr>${[...Array(n)].map((_,i)=>`<td>${esc(r[i]||"")}</td>`).join("")}<td><select data-pb="${p.bi}" style="font-size:12px"><option value="">${linked||!(q("#kpn")&&q("#kpn").checked)?"— nicht übernehmen —":"— als neue Zeile —"}</option>${ro.map(x=>`<option value="${x.id}" ${p.M.s&&p.M.s.id===x.id?"selected":""}>${esc(x.n)}${x.v?", "+esc(x.v):""}</option>`).join("")}</select>
        <span class="kts ${p.bad.length?"bad":lv?lv[0]:"bad"}">${p.bad.length?"ungültig: "+esc(p.bad.join(", ")):lv?lv[1]:"nicht gefunden"}</span></td></tr>`}).join("");
      q("#kpp").innerHTML=h+`</tbody></table></div>`;
      d.querySelectorAll("[data-mi]").forEach(s=>s.onchange=()=>{map[+s.dataset.mi]=s.value;draw()});
      d.querySelectorAll("[data-pb]").forEach(s=>s.onchange=()=>{pick[+s.dataset.pb]=s.value;draw()});
      q("#kpi").textContent=`${P.filter(p=>p.M.s&&!p.bad.length).length} zugeordnet · ${P.filter(p=>!p.M.s).length} offen · ${P.filter(p=>p.bad.length).length} ungültig`};
    q("#kpt").addEventListener("input",parse);if(q("#kpn"))q("#kpn").onchange=draw;
    q("#kpx").onclick=()=>d.close();
    q("#kpg").onclick=()=>{if(!map.some(m=>m&&!["n","v","nv","vn"].includes(m))&&!(q("#kpn")&&q("#kpn").checked&&map.some(m=>["n","v","nv","vn"].includes(m)))){alert("Bitte mindestens eine Spalte mit Punkten oder Noten zuordnen.");return}
      const P=plan(),over=q("#kpo").checked,addNew=q("#kpn")&&q("#kpn").checked;let n=0,skip=0,neu=0;const touched=[];
      for(const p of P){if(p.bad.length)continue;let i=p.M.s?+p.M.s.id:null;
        if(i===null){if(!addNew||!(p.n||p.v))continue;const e=L.rows.findIndex(r=>!r.sid&&!kUsed(r)&&!r.miss);if(e>=0){L.rows[e].k=p.n;L.rows[e].v=p.v;i=e}else{if(L.rows.length>=40)continue;L.rows.push(kRow(p.n,p.v));i=L.rows.length-1}neu++}
        const r=L.rows[i];if(p.vals.__miss){if(!r.a.some(x=>x!==null))r.miss=true;touched.push(i);continue}for(const [k,v] of Object.entries(p.vals)){const old=kGet(r,k);if(old!==null&&old!==undefined&&!over){if(Math.abs(old-v)>1e-9)skip++;continue}kSet(r,k,v);n++}touched.push(i)}
      save();d.close();renderKEditor(L);kCheckRows(L,touched);
      toast(`${n} Werte eingetragen${neu?` · ${neu} neue Zeilen`:""}${skip?` · ${skip} vorhandene nicht überschrieben`:""}`)};
  });
}

/* ---------- Austauschformat NotiQ light (CSV) ----------
   Zeile 1: "NotiQ light;1" · danach Schlüssel;Wert-Zeilen: Bezeichnung, Fach (Deutsch|Englisch|Pflege), Notenschlüssel (Name), Basis (Standard-Typ),
   Grenzen (je Zelle "Note=Prozent", z. B. "1,25=86"), Gesamtpunkte, Schrittweite, Aufgaben, Abzug Sprache (an|aus), x,5 (besser|schlechter), Datum,
   bei Pflege zusätzlich Gesamtwertung (Name;Basis;Gesamtpunkte;Schrittweite) und Grenzen Gesamt; optional Rechenhilfe-Zeilen "Ab Punkten"/"Note" (für Excel-Formeln).
   Dann eine Leerzeile und die Tabelle mit fester Kopfzeile:
   Nr.;Nachname;Vorname;A1;A2;A3;A4;A5;A6;A7;A8;Punkte;Note;Abzug Sprache;Note final;mdl. Note;Pkt. KuK 1;Pkt. KuK 2;Pkt. KuK 3;Pkt. KuK 4;Pkt. gesamt;Note gesamt
   Pflege zusätzlich: Kolleg:innen (0–4; 0 = allein, dann zählt nur „Note“). Ältere Dateien mit nur KuK 1–2 werden weiter gelesen.
   Zellen, die mit "=" beginnen, sind Excel-Formeln und werden beim Import ignoriert – NotiQ rechnet aus den Punkten neu. Trennzeichen ; (auch Tab/Komma erkannt), UTF-8. */
const lightHdr=n=>["Nr.","Nachname","Vorname",...[...Array(n)].map((_,i)=>"A"+(i+1)),"Punkte","Note","Abzug Sprache","Note final","mdl. Note","Pkt. KuK 1","Pkt. KuK 2","Pkt. KuK 3","Pkt. KuK 4","Pkt. gesamt","Note gesamt"];
function csvSplit(line,sep){const out=[];let cur="",q=false;for(let i=0;i<line.length;i++){const ch=line[i];
  if(q){if(ch==='"'){if(line[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===sep){out.push(cur);cur=""}else cur+=ch}out.push(cur);return out}
const colL=n=>{let s="";n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
function lightCSV(L){
  const C=kCompute(L),de=kAbz(L),pf=kG(L),kurs=NR.isNP(L.schulart);
  const q=v=>{if(v===null||v===undefined)return "";if(typeof v==="number")return String(+v.toFixed(4)).replace(".",",");const s=String(v);return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const lines=[["NotiQ light","1"],["Bezeichnung",L.name],["Fach",pf?"Pflege":de?"Deutsch":"Englisch"],["Fachname",kFach(L)],["Art",L.art||"ka"],["mdl. Note",L.mdl?"an":"aus"],["Notenschlüssel",kScLabel(L)],["Basis",L.schulart],
    ["Grenzen",...kSc(L).rows.map(([g,p])=>`${String(g).replace(".",",")}=${String(+(p*100).toFixed(3)).replace(".",",")}`)],
    ["Gesamtpunkte",L.max],["Schrittweite",L.step],["Aufgaben",L.nA],["Abzug Sprache",de?"an":"aus",de?kAbzN(L):""],["x,5",L.tie],["Datum",new Date().toISOString().slice(0,10)]];
  const lim=kLim(L).slice().reverse();const r1=lines.length+1;lines.push(["Ab Punkten",...lim.map(x=>x.lim)],["Note",...lim.map(x=>x.g)]);
  let rG=null;if(pf)lines.push(["Kolleg:innen",kNK(L)],["Einzelnote",kEinz(L)?"an":"aus"]);if(kG(L)){lines.push(["Gesamtwertung",kScLabel(L,1),L.schulartG,L.maxG,L.stepG],["Grenzen Gesamt",...kSc(L,1).rows.map(([g,p])=>`${String(g).replace(".",",")}=${String(+(p*100).toFixed(3)).replace(".",",")}`)]);
    const lg=kLim(L,1).slice().reverse();rG=lines.length+1;lines.push(["Ab Punkten Gesamt",...lg.map(x=>x.lim)],["Note Gesamt",...lg.map(x=>x.g)])}
  const rng=(row,len)=>`$B$${row}:$${colL(len)}$${row}`;
  const NC=Math.max(8,L.nA),A1="D",AN=colL(2+NC),[cP,cN,cAb,cFi,cMd,cK1,,,cK4,cPg]=[...Array(10)].map((_,i)=>colL(3+NC+i));
  lines.push([],lightHdr(NC));
  L.rows.forEach((r,i)=>{const R=lines.length+1,c=C.rows[i];
    const f=(s)=>"="+s;
    const m=r.miss,row=[i+1,r.k,r.v,...r.a.slice(0,NC).map((x,j)=>m?(j===0?"fehlt":null):j<L.nA?x:null),
      f(`WENN(ANZAHL(${A1}${R}:${AN}${R})=0;"";SUMME(${A1}${R}:${AN}${R}))`),
      kG(L)&&!kEinz(L)?null:f(`WENN(${cP}${R}="";"";VERWEIS(${cP}${R};${rng(r1,lim.length)};${rng(r1+1,lim.length)}))`),
      de&&!m?r.abz:null,
      de?f(`WENN(ODER(${cN}${R}="";${cAb}${R}="");"";${kurs?`MAX(0;${cN}${R}-ABS(${cAb}${R}))`:`MIN(6;${cN}${R}+ABS(${cAb}${R}))`})`):null,
      m?null:r.mdl,...KK.map((k,j)=>kG(L)&&j<kNK(L)&&!m?r[k]:null),
      kG(L)?f(`WENN(ODER(${cP}${R}="";ANZAHL(${cK1}${R}:${cK4}${R})=0);"";${cP}${R}+SUMME(${cK1}${R}:${cK4}${R}))`):null,
      kG(L)?f(`WENN(${cPg}${R}="";"";VERWEIS(${cPg}${R};${rng(rG,kLim(L,1).length)};${rng(rG+1,kLim(L,1).length)}))`):null];
    lines.push(row)});
  return "﻿"+lines.map(r=>r.map(q).join(";")).join("\r\n");
}
function parseLightCSV(text){
  text=text.replace(/^﻿/,"").replace(/\r/g,"");const raw=text.split("\n");
  const sep=[";","\t",","].sort((a,b)=>(raw[0].split(b).length)-(raw[0].split(a).length))[0];
  const lines=raw.map(l=>csvSplit(l,sep));
  if(!/^notiq light/i.test((lines[0]||[])[0]||""))throw new Error("kein NotiQ-light-Export");
  const meta={};let h=-1;
  for(let i=1;i<lines.length;i++){const l=lines[i];if((l[0]||"").trim()==="Nr."){h=i;break}if(l[0])meta[l[0].trim()]=l.slice(1).map(x=>x.trim())}
  if(h<0)throw new Error("Tabelle nicht gefunden");
  const hdr=lines[h].map(x=>x.trim()),ix=k=>hdr.indexOf(k);
  const num=x=>{x=(x||"").trim();if(!x||x[0]==="=")return null;return NR.parseNum(x)};
  const grenzen=a=>(a||[]).filter(Boolean).map(c=>{const [g,p]=c.split("=");return [NR.parseNum(g),NR.parseNum(p)/100]}).filter(x=>x[0]!==null&&!isNaN(x[1]));
  /* „Fach“ nennt die Vorlage (Deutsch = mit Abzug, Pflege = mit Kolleg:innen); NotiQ base schreibt das echte Fach zusätzlich in „Fachname“ */
  const vor=(meta["Fach"]?.[0]||"").toLowerCase(),fach=meta["Fachname"]?meta["Fachname"][0]:(meta["Fach"]?.[0]||"");
  const base=meta["Basis"]?.[0];if(!NR.rowsOf(base))throw new Error("unbekannter Notenschlüssel");
  const M={name:meta["Bezeichnung"]?.[0]||"Import NotiQ light",fach,art:KARTEN[meta["Art"]?.[0]]?meta["Art"][0]:"ka",mdl:(meta["mdl. Note"]?.[0]||"an")!=="aus",scName:(meta["Notenschlüssel"]?.[0]||base).replace(/ · angepasst.*$/,""),base,rows:grenzen(meta["Grenzen"]),
    max:NR.parseNum(meta["Gesamtpunkte"]?.[0])||100,step:NR.parseNum(meta["Schrittweite"]?.[0])||.5,nA:Math.min(MAXA,Math.max(1,parseInt(meta["Aufgaben"]?.[0],10)||8)),
    abz:vor==="deutsch"&&(meta["Abzug Sprache"]?.[0]||"an")!=="aus",abzN:meta["Abzug Sprache"]?.[1]||"Abzug Sprache",nK:0,einzel:(meta["Einzelnote"]?.[0]||"an")!=="aus",tie:meta["x,5"]?.[0]==="schlechter"?"schlechter":"besser",date:meta["Datum"]?.[0]||""};
  if(!M.rows.length)M.rows=cloneRows(NR.rowsOf(base));
  if(vor==="pflege")M.nK=meta["Kolleg:innen"]?Math.max(0,Math.min(4,parseInt(meta["Kolleg:innen"][0],10)||0)):(meta["Gesamtwertung"]?2:0);
  if(vor==="pflege"&&meta["Gesamtwertung"]&&M.nK>0){const g=meta["Gesamtwertung"];M.G={scName:(g[0]||g[1]).replace(/ · angepasst.*$/,""),base:NR.rowsOf(g[1])?g[1]:"Pflege: 3BFP",max:NR.parseNum(g[2])||45,step:NR.parseNum(g[3])||.5,rows:grenzen(meta["Grenzen Gesamt"])};if(!M.G.rows.length)M.G.rows=cloneRows(NR.rowsOf(M.G.base))}
  M.rows_=[];for(let i=h+1;i<lines.length;i++){const l=lines[i];if(!l.some(x=>x&&x.trim()))continue;
    const r={k:(l[ix("Nachname")]||"").trim(),v:(l[ix("Vorname")]||"").trim(),a:[...Array(MAXA)].map((_,i)=>i+1).map(n=>num(l[ix("A"+n)])),abz:num(l[ix("Abzug Sprache")]),mdl:num(l[ix("mdl. Note")]),k1:num(l[ix("Pkt. KuK 1")]),k2:num(l[ix("Pkt. KuK 2")]),k3:num(l[ix("Pkt. KuK 3")]),k4:num(l[ix("Pkt. KuK 4")])};
    if(/^\s*(f|fehlt)\s*$/i.test(l[ix("A1")]||"")){r.miss=true;r.a=r.a.map(()=>null)}
    if(r.miss||r.k||r.v||r.a.some(x=>x!==null)||r.mdl!==null)M.rows_.push(r)}
  return M;
}
function openLightImport(){
  const inp=document.createElement("input");inp.type="file";if(!isIOS())inp.accept=".csv,text/csv,text/plain";
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;let M;try{M=parseLightCSV(await f.text())}catch(e){alert("Die Datei ist kein NotiQ-light-Export ("+e.message+").");return}lightImportDialog(M,f.name)};inp.click();
}
function lightImportDialog(M,fname){
  const y=Y(),cls=y.classes.filter(c=>c.students.length);
  if(!cls.length)return toast("Lege zuerst im Notenbuch eine Klasse mit Schüler:innen an");
  const known=scList().find(e=>e.name===M.scName&&e.base===M.base),sameSc=known&&sameRows(known.rows,M.rows);
  const hjNow=(new Date().getMonth()+1)>=2&&(new Date().getMonth()+1)<=7?2:1;
  const guessC=cls.map(c=>({c,n:M.rows_.filter(r=>kMatch(c.students.map(s=>({id:s.id,n:s.n,v:s.v})),r.k,r.v).s).length})).sort((a,b)=>b.n-a.n)[0].c;
  dialog(`<h2>Aus NotiQ light importieren</h2>
  <p style="margin:0;color:var(--mut)">${esc(fname)} · <b>${esc(M.name)}</b>${M.fach?` · ${esc(M.fach)}`:""} · ${M.rows_.length} Arbeiten · ${esc(M.scName)} · ${kf(M.max)} Punkte${M.date?` · ${esc(M.date)}`:""}</p>
  <div class="row"><label style="flex:1;min-width:180px">Klasse<select id="lc">${cls.map(c=>`<option value="${c.id}" ${c===guessC?"selected":""}>${esc(c.name)} ${esc(c.fach)}</option>`).join("")}</select></label>
  <label style="flex:1;min-width:200px">Ziel<select id="lt"></select></label>
  <label style="width:130px" id="lhw">Halbjahr<select id="lh"><option value="1" ${hjNow===1?"selected":""}>1. Halbjahr</option><option value="2" ${hjNow===2?"selected":""}>2. Halbjahr</option></select></label>
  <label style="flex:1;min-width:180px" id="lkw">Spalte im Notenbuch<select id="lk"></select></label></div>
  ${sameSc?"":`<label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="lsc" ${known?"":"checked"}> Notenschlüssel „${esc(M.scName)}“ ${known?"(weicht von deinem ab) als eigenen Schlüssel":""} in meine Liste übernehmen</label>`}
  <p class="note" style="margin:0">Gerechnet wird mit genau den Grenzen aus der Datei – die Noten bleiben dieselben wie unterwegs.</p>
  <div id="lp"></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><span class="note" id="li"></span><span class="row" style="gap:8px"><button class="btn" id="lx">Abbrechen</button><button class="btn pri" id="lg">Importieren</button></span></div>`,d=>{
    const q=s=>d.querySelector(s);let pick={};
    const C=()=>cls.find(c=>c.id===q("#lc").value);
    const fill=()=>{const c=C(),ex=KL().filter(L=>L.cls===c.id);
      q("#lt").innerHTML=`<option value="">Neue Auswertung anlegen</option>`+ex.map(L=>`<option value="${L.id}">in „${esc(L.name)}“ ergänzen</option>`).join("");
      const opts=kTargetsFor(c,+q("#lh").value),free=opts.find(o=>o.t==="ka"&&!c.students.some(s=>num(s.g[o.key])))||opts[0];
      q("#lk").innerHTML=opts.map(o=>{const n=c.students.filter(s=>num(s.g[o.key])).length;return `<option value="${o.key}" ${o===free?"selected":""}>${o.l}${n?` · ${n} Noten vorhanden`:""}</option>`}).join("");pick={};tg()};
    const tg=()=>{const nw=!q("#lt").value;q("#lhw").style.display=q("#lkw").style.display=nw?"":"none";draw()};
    const plan=()=>{const c=C(),list=c.students.map(s=>({id:s.id,n:s.n,v:s.v})),used=new Set();
      return M.rows_.map((r,i)=>{let m=pick[i]!==undefined?{s:pick[i]?list.find(x=>x.id===pick[i]):null,lvl:pick[i]?"sicher":null}:kMatch(list,r.k,r.v,used);if(m.s)used.add(m.s.id);return {i,r,m}})};
    const draw=()=>{const c=C(),P=plan();
      q("#lp").innerHTML=`<div class="prev" style="max-height:320px"><table style="width:100%"><thead><tr><th style="text-align:left">NotiQ light</th><th style="text-align:right">Punkte</th><th style="text-align:left">→ Schüler:in in ${esc(c.name)}</th><th style="text-align:left">Zuordnung</th></tr></thead><tbody>${P.map(p=>{const lv=p.m.lvl?LVL[p.m.lvl]:null;
        return `<tr><td>${esc(p.r.k)}${p.r.v?", "+esc(p.r.v):""}</td><td style="text-align:right">${p.r.miss?"fehlt":kf(NR.sum(p.r.a))}</td><td><select data-lp="${p.i}" style="font-size:12px;padding:3px;border:1px solid var(--line2);border-radius:3px;background:var(--inp);color:var(--ink)"><option value="">— nicht übernehmen —</option>${c.students.map(s=>`<option value="${s.id}" ${p.m.s&&p.m.s.id===s.id?"selected":""}>${esc(s.n)}, ${esc(s.v)}</option>`).join("")}</select></td><td class="kts ${lv?lv[0]:"bad"}">${lv?lv[1]:"nicht gefunden"}</td></tr>`}).join("")}</tbody></table></div>`;
      d.querySelectorAll("[data-lp]").forEach(s=>s.onchange=()=>{pick[+s.dataset.lp]=s.value;draw()});
      const ok=P.filter(p=>p.m.s).length,miss=c.students.length-ok;
      q("#li").textContent=`${ok} von ${P.length} zugeordnet${P.length-ok?` · ${P.length-ok} ohne Zuordnung`:""} · ${miss} in der Klasse ohne Arbeit`};
    q("#lc").onchange=fill;q("#lh").onchange=fill;q("#lt").onchange=tg;fill();
    q("#lx").onclick=()=>d.close();
    q("#lg").onclick=async()=>{const c=C(),P=plan().filter(p=>p.m.s);if(!P.length){alert("Keine Zuordnung – bitte Namen zuordnen.");return}
      if(q("#lsc")&&q("#lsc").checked){let nm=M.scName;if(NR.SCALES[nm]||(SCDB().own[nm]&&!sameRows(SCDB().own[nm].rows,M.rows)))nm=`${M.scName} (light ${M.date||new Date().toLocaleDateString("de-DE")})`;SCDB().own[nm]={base:M.base,rows:cloneRows(M.rows)}}
      let L,conf=0,n=0;
      if(q("#lt").value){L=KL().find(x=>x.id===q("#lt").value);kSyncStudents(L)}
      else{const key=q("#lk").value,occ=c.students.filter(s=>num(s.g[key])).length;
        if(occ&&!(await askYesNo("Spalte schon belegt",`In ${esc(c.name)} · ${esc(kKeyLabel(c,key))} stehen schon ${occ} Noten. Trotzdem als Ziel verwenden? Überschrieben wird erst nach Rückfrage.`,"Ja",false)))return;
        L=newKorr(M.name,kClassRows(c),c.id,M.base);L.sc={name:M.scName,rows:cloneRows(M.rows),at:Date.now(),adj:!(known&&sameRows(known.rows,M.rows))};
        if(M.G){L.schulartG=M.G.base;L.maxG=M.G.max;L.stepG=M.G.step;L.scG={name:M.G.scName,rows:cloneRows(M.G.rows),at:Date.now(),adj:false}}
        Object.assign(L,{max:M.max,step:M.step,nA:M.nA,tie:M.tie,clsName:c.name,clsFach:c.fach});Object.assign(L,{fach:M.fach,art:M.art,mdl:M.mdl,abz:M.abz,abzN:M.abz?M.abzN:"",nK:M.nK,einzel:M.einzel});L.tg={cid:c.id,keys:{[kSrcMain(L)]:key}};
        L.tasks=[M.nA];KL().unshift(L)}
      for(const p of P){const r=L.rows.find(x=>x.sid===p.m.s.id);if(!r)continue;
        const put=(k,v)=>{if(v===null)return;const o=kGet(r,k);if(o!==null&&o!==undefined){if(Math.abs(o-v)>1e-9)conf++;return}kSet(r,k,v);n++};
        if(p.r.miss){if(!r.a.some(x=>x!==null))r.miss=true;continue}
        p.r.a.forEach((v,j)=>put("a"+j,v));if(r.miss&&r.a.some(x=>x!==null))r.miss=false;put("abz",p.r.abz);put("mdl",p.r.mdl);KK.forEach(k=>put(k,p.r[k]))}
      save();d.close();view.mode="erst";view.ksub=null;view.kid=L.id;render();
      toast(`${P.length} Arbeiten importiert${conf?` · ${conf} abweichende Werte nicht überschrieben`:""}`);
      if(kSends(L).length)kCheckRows(L,L.rows.map((_,i)=>i))};
  });
}

/* ---------- Auswertung drucken / als PDF ---------- */
function kPrintHTML(L,o){
  const C=kCompute(L),cols=kCols(L),fg=(g,t)=>NR.fmtGrade(g,t);
  const cl=L.cls&&Y().classes.find(c=>c.id===L.cls);
  const rows=L.rows.map((r,i)=>({r,c:C.rows[i],i})).filter(x=>o.alle||x.r.miss||kUsed(x.r)&&(x.r.a.some(v=>v!==null)||x.r.mdl!==null||KK.some(k=>x.r[k]!=null)));
  const date=new Date().toLocaleDateString("de-DE");
  const val=(x,k)=>x.r.miss?null:["sum","note","fin","own","tot","noteG"].includes(k)?x.c[k]:kGet(x.r,k);
  const cell=(x,col)=>{const v=val(x,col.k);
    if(x.r.miss)return col.k==="a0"?`<td style="font-style:italic;color:#5E6766">fehlt</td>`:`<td></td>`;
    if(col.k==="note")return `<td class="t ${kFail(v,L.schulart,L.tie)?"b":""}">${fg(v,L.schulart)}</td>`;
    if(col.k==="fin")return `<td class="t ${kFail(v,L.schulart,L.tie)?"b":""}">${fg(v,L.schulart)}</td>`;
    if(col.k==="noteG")return `<td class="t ${kFail(v,L.schulartG,L.tie)?"b":""}">${fg(v,L.schulartG)}</td>`;
    if(col.k==="mdl")return `<td style="color:#5B3F99">${v==null?"":kf(v)}</td>`;
    if(col.k==="sum")return `<td class="sp"><b>${kf(v)}</b></td>`;
    return `<td class="${col.sep?"sp":""}">${v==null?"":kf(v)}</td>`};
  const bemOf=x=>{if(!o.bem||!cl||!x.r.sid)return "";const st=cl.students.find(s=>s.id===x.r.sid);return st&&st.bem||""};
  const anyB=o.bem&&rows.some(x=>bemOf(x));
  const th=cols.map(c=>`<th class="${c.sep||c.k==="sum"?"sp ":""}${c.note?"t":""}">${c.h}</th>`).join("")+(anyB?`<th class="l">Bemerkung</th>`:"");
  const avgRow=`<tr class="avg"><td></td><td class="l"><b>Ø Klasse</b></td>${cols.map(c=>{const a=kAvg(rows.map(x=>val(x,c.k)));return `<td class="${c.sep||c.k==="sum"?"sp ":""}${c.note?"t":""}"><b>${a==null?"":(c.note||c.k==="mdl")?NR.fmtNum(a,2):kf(a,1)}</b></td>`}).join("")}${anyB?"<td></td>":""}</tr>`;
  const tb=rows.map((x,n)=>`<tr><td style="color:#8A9291">${n+1}</td><td class="l"><b>${esc(x.r.k)}</b>${x.r.v?", "+esc(x.r.v):""}</td>${cols.map(c=>cell(x,c)).join("")}${anyB?`<td class="l bem" style="color:#5E6766;font-size:8pt">${esc(bemOf(x))}</td>`:""}</tr>`).join("");
  const nk=kSrcMain(L),tp=nk==="noteG"?L.schulartG:L.schulart;
  const fin=rows.map(x=>x.c[nk]).filter(v=>v!=null),dist=[1,2,3,4,5,6].map(g=>rows.filter(x=>x.c[nk==="noteG"?"stG":"st"]===g).length),mx=Math.max(1,...dist);
  const keyT=(type,max,step,lab,rws)=>{const lims=NR.limits(type,max,step,rws).filter((r,i,a)=>!i||a[i-1].lim!==r.lim);const nc=lims.length>24?8:lims.length>12?6:4;
    return `<div style="flex:1;min-width:0"><div class="pr" style="color:#3E5C5A;margin-bottom:4pt">NOTENSCHLÜSSEL${lab?" · "+lab:""} · ${kf(max)} P. · AB PUNKTEN</div><div style="display:grid;grid-template-columns:repeat(${nc},auto);gap:1.5pt 10pt;font-size:8pt;justify-content:start">${lims.map(r=>`<span style="white-space:nowrap;${kFail(r.g,type)?"color:#8E1B1B":""}"><b>${fg(r.g,type)}</b> <span style="color:#5E6766">${kf(r.lim)}</span></span>`).join("")}</div></div>`};
  const SS=kSends(L),tgt=SS.length&&Y().classes.find(c=>c.id===SS[0].cid);
  return `<section class="pp"><div class="pl"></div><div class="ph"><div><div class="pr">AUSWERTUNG · ${esc(kArt(L)).toUpperCase()}${cl||L.clsName||kFach(L)?" · "+esc((cl?cl.name+" "+cl.fach:[L.clsName,kFach(L)].filter(Boolean).join(" "))).toUpperCase():""}${Y().name?" · SCHULJAHR "+esc(Y().name):""}</div><h3>${esc(L.name)}</h3></div>
  <div class="pm">${kuerzelHTML()}${esc(kScLabel(L))} · ${kf(L.max)} Punkte${kG(L)?`<br>Gesamt: ${esc(kScLabel(L,1))} · ${kf(L.maxG)} Punkte · ${kNK(L)} KuK`:""}<br>Schlüssel-Stand ${new Date(kSc(L).at).toLocaleDateString("de-DE")}<br>${tgt?`Notenbuch: ${esc(tgt.name)} · ${SS.filter(S=>S.cid===tgt.id).map(S=>esc(kKeyLabel(tgt,S.key))).join(", ")}<br>`:""}Stand ${date}</div></div>
  <table${o._zoom&&o._zoom<0.999?` style="zoom:${o._zoom.toFixed(3)}"`:""}><thead><tr><th>Nr.</th><th class="l">Name</th>${th}</tr></thead><tbody>${tb}${avgRow}</tbody></table>
  <div class="foot" style="align-items:flex-start">
   ${o.dist?`<div class="fdist"><div class="pr" style="color:#3E5C5A;margin-bottom:4pt">NOTENVERTEILUNG${kG(L)?" · GESAMT":""}</div><div class="bars">${dist.map((n,i)=>`<div><i style="height:${Math.max(1,n/mx*28)}pt;${i>3?"background:#B8483A":""}"></i><b>${i+1}</b>${n}×</div>`).join("")}</div><div style="color:#8A9291;font-size:7.5pt;margin-top:3pt">x,5 zählt zur ${L.tie==="besser"?"besseren":"schlechteren"} Note</div></div>`:""}
   ${o.key?`<div class="fkey">${kG(L)&&!kEinz(L)?"":keyT(L.schulart,L.max,L.step,kG(L)?"EINZEL":"",kSc(L).rows)}${kG(L)?keyT(L.schulartG,L.maxG,L.stepG,"GESAMT",kSc(L,1).rows):""}</div>`:""}
   <div class="fstat">
    <div>Arbeiten <b>${fin.length}</b>${kSus(L)!==fin.length?` von ${kSus(L)}`:""} · Ø <b>${fin.length?NR.fmtNum(kAvg(fin),2):"–"}</b> · nicht ausreichend <b style="color:#8E1B1B">${fin.filter(v=>kFail(v,tp,L.tie)).length}</b></div>
    ${o.sig?`<div class="sig" style="margin-top:14pt">Datum, Unterschrift</div>`:""}
   </div></div></section>`;
}
function measureHTML(html,orient){
  const P=PAGE[orient],box=document.createElement("div");
  box.style.cssText=`position:absolute;left:-99999px;top:0;width:${P.w}px;visibility:hidden`;
  box.innerHTML=`<style>.mz .pp table{width:auto!important}</style><div class="mz">${html}</div>`;
  document.body.appendChild(box);const t=box.querySelector(".pp table"),sec=box.querySelector(".pp");
  const w=t?t.scrollWidth:0,h=sec?sec.scrollHeight:0;box.remove();
  let scale=w?Math.min(1,P.w/w):1;if(scale>0.99)scale=1;return {orient,scale,pages:Math.max(1,Math.ceil(h*scale/P.h)),need:w,avail:P.w};
}
function kChoose(L,o,fmt){
  if(fmt==="hoch"||fmt==="quer")return measureHTML(kPrintHTML(L,{...o,_zoom:1}),fmt);
  const h=measureHTML(kPrintHTML(L,{...o,_zoom:1}),"hoch");if(h.scale>=0.9)return h;
  const q=measureHTML(kPrintHTML(L,{...o,_zoom:1}),"quer");return q.scale>h.scale?q:h;
}
const KPO={key:true,dist:true,bem:true,sig:false,alle:false};
function openKPrint(list){
  const many=list.length>1;let fmt="auto";const o={...KPO};
  dialog(`<h2>${many?`Alle Auswertungen drucken · ${esc(Y().name)}`:`Drucken · ${esc(list[0].name)}`}</h2>
  <p style="margin:0;color:var(--mut)">${many?`${list.length} Auswertungen in einem Druckauftrag, jede auf einer neuen Seite – praktisch zum Sichern als PDF.`:"Die Auswertung mit allen Punkten, Noten und Schnitten."} Im Druckdialog „Als PDF speichern“ wählen.</p>
  <div class="row" style="display:flex;gap:14px;flex-wrap:wrap">${[["key","Notenschlüssel"],["dist","Notenverteilung"],["bem","Bemerkungen (aus dem Notenbuch)"],["sig","Unterschriftszeile"],["alle","auch Zeilen ohne Eintrag"]].map(([k,l])=>`<label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink);font-size:13px"><input type="checkbox" data-po="${k}" ${o[k]?"checked":""}>${l}</label>`).join("")}</div>
  <div class="row" id="pfmt" style="align-items:center;gap:12px"></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="px">Schließen</button><button class="btn pri" id="pgo">Drucken / als PDF speichern</button></div>`,d=>{
    const plan=()=>{if(!many){const m=kChoose(list[0],o,fmt);return {orient:m.orient,ms:{[list[0].id]:m},worst:list[0]}}
      let orient=fmt;const ms={};
      if(orient==="auto"){const hs=list.map(L=>[L,measureHTML(kPrintHTML(L,{...o,_zoom:1}),"hoch")]);orient=hs.every(([,m])=>m.scale>=0.9)?"hoch":"quer";if(orient==="hoch")hs.forEach(([L,m])=>ms[L.id]=m)}
      list.forEach(L=>{if(!ms[L.id])ms[L.id]=measureHTML(kPrintHTML(L,{...o,_zoom:1}),orient)});
      return {orient,ms,worst:list.reduce((a,L)=>ms[L.id].scale<ms[a.id].scale?L:a,list[0])}};
    const upd=()=>{const P=plan(),m=P.ms[P.worst.id];const n=pageNote({...m,orient:P.orient,pages:many?list.length:m.pages},fmt);
      if(many)n.t=n.t.replace(/ · \d+ Seiten?$/,` · ${list.length} Seiten`);
      d.querySelector("#pfmt").innerHTML=`<span class="note" style="color:var(--ink)">Seitenformat</span>${fmtButtons(fmt)}<span class="fitnote ${n.cls}">${n.t}</span>`;
      d.querySelectorAll("[data-fmt]").forEach(b=>b.onclick=()=>{fmt=b.dataset.fmt;upd()});return P};
    d.querySelectorAll("[data-po]").forEach(cb=>cb.onchange=()=>{o[cb.dataset.po]=cb.checked;KPO[cb.dataset.po]=cb.checked;upd()});
    upd();
    d.querySelector("#px").onclick=()=>d.close();
    d.querySelector("#pgo").onclick=()=>{const P=plan();
      $("#print").innerHTML=`<style>@page{size:A4 ${P.orient==="quer"?"landscape":"portrait"};margin:12mm}</style>`+list.map(L=>kPrintHTML(L,{...o,_zoom:P.ms[L.id].scale})).join("");
      d.close();doPrint()};
  });
}

/* ---------- Export: Kopf in Zeile 8, Daten ab Zeile 9; Spalten je nach Raster ---------- */
function kMatrix(L){
  const C=kCompute(L),cells=new Map(),put=(r,c,v,s)=>cells.set(r+","+c,{v,s:s||0}),H=7,D0=8,rr=x=>x==null?"":NR.round(x,2),g=kG(L);
  put(0,0,`${L.name}`,8);put(1,0,`${kTitel(L)} · Export ${new Date().toLocaleDateString("de-DE")} · gelb = eingetragen, blau = berechnet`,2);
  put(2,1,"",1);put(2,2,g?"Einzel":"Bewertung",1);put(3,1,"Notenschlüssel",9);put(3,2,kScLabel(L),3);put(4,1,"Gesamtpunktzahl",9);put(4,2,L.max,3);put(5,1,"Punkte-Schrittweite",9);put(5,2,STEPN[L.step],3);
  if(g){put(2,3,"Gesamt",1);put(3,3,kScLabel(L,1),3);put(4,3,L.maxG,3);put(5,3,STEPN[L.stepG],3)}
  // Spalten: [Kopf, Breite, Wert(Zeile, Rechnung), Stil, Kopfstil]
  const K=[["Nachname",20,r=>r.k,5],["Vorname",20,r=>r.v||"",5],...[...Array(L.nA)].map((_,j)=>["A"+(j+1),9,r=>r.miss?(j?null:"fehlt"):r.a[j],3]),[g?"mein Teil":"Gesamtpunkte",14,(r,c)=>c.sum,4],...(g&&!kEinz(L)?[]:[[g?"Note Einzel":"Note / NP",12,(r,c)=>rr(c.note),4]]),
    ...(kAbz(L)?[[kAbzN(L),13,r=>r.miss?null:r.abz,3],["Note final",12,(r,c)=>rr(c.fin),4]]:[]),...(L.mdl?[["mdl. Note",12,r=>r.miss?null:r.mdl,7,6]]:[]),
    ...(g?[...KK.slice(0,kNK(L)).map((k,i)=>["Pkt. KuK "+(i+1),12,r=>r.miss?null:r[k],3]),["Pkt. gesamt",12,(r,c)=>c.tot,4],["Note gesamt",12,(r,c)=>rr(c.noteG),4]]:[])];
  put(H,0,"Nr.",1);K.forEach((k,i)=>put(H,i+1,k[0],k[4]||1));
  const flat=[["Nr.",...K.map(k=>k[0])]];
  L.rows.forEach((r,i)=>{const c=C.rows[i],v=K.map(k=>k[2](r,c));put(D0+i,0,i+1,4);v.forEach((x,j)=>put(D0+i,j+1,x,K[j][3]));flat.push([i+1,...v])});
  return {cells,flat,widths:[5.5,...K.map(k=>k[1])],sheet:(kArt(L)+" "+kFach(L)).replace(/[\\/?*\[\]:]/g,"-").slice(0,31).trim()};
}
async function kExport(L,kind){
  const M=kMatrix(L),safe=(L.name||"Auswertung").replace(/[^\wäöüÄÖÜß-]+/g,"_").slice(0,40),dt=new Date().toLocaleDateString("sv");
  if(LIGHT){L.exportedAt=Date.now();if(!KL().some(x=>x!==L&&!x.exportedAt&&x.rows.some(r=>kUsed(r)||r.miss)))LDIRTY=false}
  if(kind==="csv"){download(new Blob([lightCSV(L)],{type:"text/csv;charset=utf-8"}),`${DATEI}_${safe}_${dt}.csv`);return}
  if(kind==="csv-alt"){const qv=v=>v==null?"":typeof v==="number"?String(v).replace(".",","):/[;"\n]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':String(v);
    download(new Blob(["﻿"+M.flat.map(r=>r.map(qv).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),`${DATEI}_${safe}_${dt}.csv`);return}
  if(!window.ExcelJS)return toast("Excel-Modul lädt noch …");
  const wb=new ExcelJS.Workbook();wb.creator=NAME;const ws=wb.addWorksheet(M.sheet,{views:[{state:"frozen",xSplit:3,ySplit:8}]});
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}}),bd={style:"thin",color:{argb:"FFA6A6A6"}},B={top:bd,left:bd,bottom:bd,right:bd};
  const ST={0:{},1:{font:{bold:true,color:{argb:"FFFFFFFF"}},fill:fill("1F4E78"),border:B,alignment:{wrapText:true,vertical:"middle",horizontal:"center"}},2:{font:{color:{argb:"FF595959"},italic:true}},
    3:{fill:fill("FFF2CC"),border:B},4:{fill:fill("DDEBF7"),border:B,alignment:{horizontal:"center"}},5:{fill:fill("FFE18B"),border:B},6:{font:{bold:true,color:{argb:"FFFFFFFF"}},fill:fill("8064A2"),border:B,alignment:{wrapText:true,vertical:"middle",horizontal:"center"}},
    7:{fill:fill("E6DDF4"),border:B},8:{font:{bold:true,size:14,color:{argb:"FF1F4E78"}}},9:{font:{bold:true}},10:{fill:fill("9FC8E9"),border:B,alignment:{horizontal:"center"}}};
  for(const [k,cell] of M.cells){const [r,c]=k.split(",").map(Number),x=ws.getCell(r+1,c+1);if(cell.v!==null&&cell.v!==undefined&&cell.v!=="")x.value=cell.v;
    const s=ST[cell.s]||{};x.font={name:"Arial",size:10,...(s.font||{})};if(s.fill)x.fill=s.fill;if(s.border)x.border=s.border;if(s.alignment)x.alignment=s.alignment}
  M.widths.forEach((w,i)=>ws.getColumn(i+1).width=w);ws.getRow(8).height=30;
  const buf=await wb.xlsx.writeBuffer();download(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${DATEI}_${safe}_${dt}.xlsx`);
}
