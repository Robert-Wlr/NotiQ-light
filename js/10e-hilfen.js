"use strict";
/* ================== Hilfen in der Korrektur ==================
   Zuschaltbar pro Korrektur (L.hilfen) und in Vorlagen:
   fps = Fehler pro Seite (Deutsch) · add = Additionshilfe · eng = Inhalt & Sprache (Englisch, Sprache = Ø aus Korrektheit und Ausdruck)
   Die Werte liegen in L.tools. Additionshilfe und Inhalt & Sprache lassen sich in die zuletzt angetippte Punktezelle übernehmen. */
const HILFEN={fps:{t:"Fehler pro Seite",s:"Seitenzahl und Fehler – ergibt den Fehlerquotienten, z. B. für den Abzug Sprache"},
  add:{t:"Additionshilfe",s:"Teilpunkte zusammenzählen und in eine Aufgabe übernehmen"},
  eng:{t:"Inhalt & Sprache",s:"Englisch: Sprache aus Korrektheit und Ausdruck (Gewichtung wählbar, Standard 50 : 50), Gesamt = Inhalt + Sprache"}};
/* Anteil der Korrektheit an der Sprache in % (Rest: Ausdruck) */
const ENGW=[50,60,40,70,30,75,25,80,20];
const engW=hf=>{const w=+(hf&&hf.engW);return w>0&&w<100?w:50};
const engWOpts=w=>ENGW.map(x=>`<option value="${x}" ${x===w?"selected":""}>${x} : ${100-x}</option>`).join("");
const kTools=L=>{if(!L.tools)L.tools={};const T=L.tools;if(!("pages" in T))T.pages=null;if(!("errors" in T))T.errors=null;
  if(!Array.isArray(T.add))T.add=Array(10).fill(null);if(!Array.isArray(T.eng))T.eng=[null,null,null];return T};
const kHilfeOn=(L,h)=>!!(L.hilfen&&L.hilfen[h]);
const kHilfeAny=L=>Object.keys(HILFEN).some(h=>kHilfeOn(L,h));
/* Sprache = Ø aus Korrektheit und Ausdruck (eine Nachkommastelle), Gesamt = Inhalt + Sprache */
function engCalc(T,w=50){const e=T.eng,[inh,aus,kor]=[NR.num(e[0]),NR.num(e[1]),NR.num(e[2])];
  const raw=aus!==null&&kor!==null?(kor*w+aus*(100-w))/100:null,sp=raw===null?null:NR.round(raw,1);return {inh,aus,kor,raw,sp,w,ges:sp!==null&&inh!==null?NR.round(inh+sp,1):null}}
/* zuletzt angetippte Punktezelle der Korrektur (Zeile + Aufgabe) */
const KH={last:null};
addEventListener("focusin",e=>{const t=e.target;if(t&&t.matches&&t.matches('input.c[data-f^="a"][data-i]')&&t.dataset.f!=="abz"){KH.last={i:+t.dataset.i,f:t.dataset.f,lid:view.kid};
  if(document.getElementById("khelp")){const L=KL().find(x=>x.id===view.kid);if(L)kHelpResults(L)}}});
function kHelpTarget(L){const l=KH.last;if(!l||l.lid!==L.id||!L.rows[l.i]||+l.f.slice(1)>=L.nA)return null;const r=L.rows[l.i];return {...l,r,nm:r.k?`${r.k}${r.v?", "+r.v:""}`:`Zeile ${l.i+1}`,a:"A"+(+l.f.slice(1)+1)}}
function kHelpHTML(L){
  if(!kHilfeAny(L))return "";const T=kTools(L),ro=RO()?"disabled":"";
  const f=(id,lab,v,cls)=>`<label class="hf ${cls||""}"><span>${lab}</span><input id="${id}" inputmode="decimal" value="${v===null?"":kf(v)}" ${ro}></label>`;
  let h="";
  if(kHilfeOn(L,"eng"))h+=`<div class="hcard"><div class="hhead"><b>Inhalt &amp; Sprache</b><button class="btn ghost hclr" data-hclr="eng">Leeren</button></div>
    <div class="heng">
      <div class="hbox">${f("h-e0","Inhalt",T.eng[0],"big")}</div>
      <div class="hop">+</div>
      <div class="hbox hsp"><div class="hsph">Sprache <span>= ${engW(L.hilfen)===50?"Ø aus":"gewichtet aus"}</span><label class="hsw" title="Gewichtung Korrektheit : Ausdruck"><select id="h-ew" ${ro}>${engWOpts(engW(L.hilfen))}</select></label></div>
        <div class="hspin">${f("h-e2",`Korrektheit <i>${engW(L.hilfen)} %</i>`,T.eng[2])}${f("h-e1",`Ausdruck <i>${100-engW(L.hilfen)} %</i>`,T.eng[1])}</div>
        <div class="hres"><span>Sprache</span><b id="h-sp">–</b></div><div class="hfx" id="h-spf"></div></div>
    </div>
    <div class="htot"><span>Gesamt = Inhalt + Sprache</span><b id="h-ges">–</b></div><div class="hfx" id="h-gef" style="text-align:right;margin-top:-6px"></div>
    <button class="btn hgo" data-hgo="eng" ${ro}>→ übernehmen</button></div>`;
  if(kHilfeOn(L,"add"))h+=`<div class="hcard"><div class="hhead"><b>Additionshilfe</b><button class="btn ghost hclr" data-hclr="add">Leeren</button></div>
    <div class="hadd">${T.add.map((v,i)=>f("h-a"+i,i?"+":"Wert",v)).join("")}</div>
    <div class="htot"><span>Summe</span><b id="h-sum">–</b></div>
    <button class="btn hgo" data-hgo="add" ${ro}>→ übernehmen</button></div>`;
  if(kHilfeOn(L,"fps"))h+=`<div class="hcard"><div class="hhead"><b>Fehler pro Seite</b><button class="btn ghost hclr" data-hclr="fps">Leeren</button></div>
    <div class="hrow">${f("h-er","Fehler",T.errors)}<span class="hop">÷</span>${f("h-pg","Seiten",T.pages)}</div>
    <div class="htot"><span>Fehler pro Seite</span><b id="h-fps">–</b></div></div>`;
  return h;
}
function kHelpResults(L){if(!kHilfeAny(L))return;const T=kTools(L),set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
  if(kHilfeOn(L,"eng")){const c=engCalc(T,engW(L.hilfen));set("h-sp",c.sp===null?"–":kf(c.sp));set("h-ges",c.ges===null?"–":kf(c.ges));set("h-spf",c.sp===null?"":`${c.w===50?`(${kf(c.kor)} + ${kf(c.aus)}) ÷ 2`:`${kf(c.kor)} × ${c.w} % + ${kf(c.aus)} × ${100-c.w} %`} = ${kf(NR.round(c.raw,2))}${Math.abs(c.raw-c.sp)>1e-9?" ≈ "+kf(c.sp):""}`);set("h-gef",c.ges===null?"":`${kf(c.inh)} + ${kf(c.sp)}`)}
  if(kHilfeOn(L,"add")){const s=NR.sum(T.add);set("h-sum",s===null?"–":kf(s))}
  if(kHilfeOn(L,"fps"))set("h-fps",NR.num(T.pages)!==null&&T.pages>0&&NR.num(T.errors)!==null?kf(NR.round(T.errors/T.pages,2)):"–");
  const tg=kHelpTarget(L);document.querySelectorAll("[data-hgo]").forEach(b=>{b.textContent=tg?`→ in ${tg.a} · ${tg.nm}`:"→ übernehmen";b.title=tg?"":"Erst eine Punktezelle in der Tabelle antippen"})}
function kHelpBind(L){const el=$("#khelp");if(!el)return;const T=kTools(L);
  el.onchange=e=>{if(e.target.id!=="h-ew")return;L.hilfen={...L.hilfen,engW:+e.target.value};save();kHelpRender(L)};
  el.oninput=e=>{const id=e.target.id,v=NR.parseNum(e.target.value);
    if(id==="h-pg")T.pages=v;else if(id==="h-er")T.errors=v;else if(id.startsWith("h-a"))T.add[+id.slice(3)]=v;else if(/^h-e\d$/.test(id))T.eng[+id[3]]=v;else return;save();kHelpResults(L)};
  el.onclick=e=>{const c=e.target.closest("[data-hclr]"),g=e.target.closest("[data-hgo]");
    if(c){const k=c.dataset.hclr;if(k==="eng")T.eng=[null,null,null];if(k==="add")T.add=Array(10).fill(null);if(k==="fps"){T.pages=null;T.errors=null}save();kHelpRender(L);return}
    if(g){if(RO())return;const tg=kHelpTarget(L);if(!tg)return toast("Erst in der Tabelle die Zelle antippen, in die der Wert soll");
      const v=g.dataset.hgo==="eng"?engCalc(T,engW(L.hilfen)).ges:NR.sum(T.add);if(v===null)return toast(g.dataset.hgo==="eng"?"Bitte Inhalt, Korrektheit und Ausdruck eintragen":"Noch keine Werte");
      if(tg.r.miss)tg.r.miss=false;kSet(tg.r,tg.f,v);save();
      const inp=document.querySelector(`#content input.c[data-i="${tg.i}"][data-f="${tg.f}"]`);if(inp)inp.value=kf(v);
      if(g.dataset.hgo==="eng")T.eng=[null,null,null];else T.add=Array(10).fill(null);save();
      kRefresh(L);kHelpRender(L);toast(`${kf(v)} in ${tg.a} bei ${tg.nm} eingetragen – Hilfe geleert`)}};
}
function kHelpRender(L){const el=$("#khelp");if(!el)return;el.innerHTML=kHelpHTML(L);kHelpResults(L);kHelpBind(L)}
/* Auswahl der Hilfen (Assistent, Vorlagen, Einstellungen) */
const hilfenChecks=(hf,pre)=>Object.entries(HILFEN).map(([k,o])=>`<div class="hchkw"><label class="arth hchk"><input type="checkbox" data-${pre}="${k}" ${hf&&hf[k]?"checked":""}><span><b>${o.t}</b><small>${o.s}</small></span></label>${k==="eng"?`<label class="hchkx">Sprache = Korrektheit : Ausdruck<select data-${pre}w>${engWOpts(engW(hf))}</select></label>`:""}</div>`).join("");
const hilfenRead=(root,pre)=>{const o={};root.querySelectorAll(`[data-${pre}]`).forEach(x=>{if(x.checked)o[x.getAttribute("data-"+pre)]=true});const w=root.querySelector(`[data-${pre}w]`);if(w&&+w.value!==50)o.engW=+w.value;return o};
const hilfenText=hf=>Object.keys(HILFEN).filter(h=>hf&&hf[h]).map(h=>HILFEN[h].t+(h==="eng"&&engW(hf)!==50?` (${engW(hf)} : ${100-engW(hf)})`:"")).join(", ");
