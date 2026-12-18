"use strict";
/* ================== Notenbuch ================== */
const hjNowG=()=>{const m=new Date().getMonth()+1;return m>=2&&m<=7?2:1};
const firstGiven=v=>String(v||"").trim().split(/\s+/)[0]||"";
/* Handy-Namen: erster Vorname voll, Nachname abgekürzt – bei Gleichheit mehr Buchstaben */
function shortNames(list){const out={};const by={};list.forEach(st=>{const k=firstGiven(st.v).toLowerCase();(by[k]=by[k]||[]).push(st)});
  for(const g of Object.values(by)){for(const st of g){let n=1;const N=String(st.n||"");
    while(n<N.length&&g.some(o=>o!==st&&String(o.n||"").slice(0,n).toLowerCase()===N.slice(0,n).toLowerCase()))n++;
    out[st.id]=(firstGiven(st.v)?firstGiven(st.v)+" ":"")+(N?N.slice(0,n)+(n<N.length?".":""):"")}}return out}
/* Gefährdung: Ø Jahr (sonst aktuelles HJ) ab Schwelle */
const riskCfg=()=>({noten:DB&&DB.risk&&num(DB.risk.noten)?DB.risk.noten:4.5,np:DB&&DB.risk&&num(DB.risk.np)?DB.risk.np:5,on:!(DB&&DB.risk&&DB.risk.on===false)});
function riskOf(st,s,r){const R=riskCfg();if(!R.on)return null;r=r||calc(st,s);const v=num(r.oj)?r.oj:num(r.o2)?r.o2:r.o1;if(!num(v))return null;
  return (s.system==="NP"?v<R.np:v>=R.noten-1e-9)?v:null}
const missOpen=(st,k)=>st.miss&&st.miss[k]&&!num(st.g[k]);
/* Tests mit Mindestzahl (Regel "min", z. B. 2 von 3): Wer fehlt und die Mindestzahl noch nicht hat, muss zum letzten Test des Halbjahres.
   Regel "alle": jeder fehlende Test steht wie eine Klassenarbeit auf der Nachschreiber-Liste. */
const testMin=(s,h)=>artOn(s,"t")&&artCfg(s,"t").rule==="min"&&artNH(s,"t",h)>0;
const testKeys=(s,h)=>[...Array(artNH(s,"t",h)).keys()].map(i=>h+"t"+(i+1));
const isTestKey=k=>/^[12]t\d$/.test(k);
const testNeed=(st,h,s)=>{const ks=testKeys(s,h);return ks.filter(k=>num(st.g[k])).length<Math.min(ks.length,artCfg(s,"t").min)&&ks.some(k=>st.miss&&st.miss[k])};
/* Nachschreiber einer Klassenliste: Klassenarbeiten & Co. je Leistung, Tests je Halbjahr gebündelt */
function missRows(ks){const ka=[],te=[];
  ks.forEach(k=>{const ok=h=>new Set(KEYS(k.set,h).map(x=>h+x.k)),cols={1:ok(1),2:ok(2)};
    k.students.forEach(st=>{Object.keys(st.miss||{}).forEach(key=>{if(missOpen(st,key)&&cols[key[0]].has(key)&&!(isTestKey(key)&&testMin(k.set,+key[0])))ka.push({k,st,key,m:st.miss[key]})});
      [1,2].forEach(h=>{if(!testMin(k.set,h)||!testNeed(st,h,k.set))return;const ks3=testKeys(k.set,h),miss=ks3.filter(x=>st.miss&&st.miss[x]&&!num(st.g[x]));
        te.push({k,st,h,miss,at:Math.min(...miss.map(x=>st.miss[x].at||Date.now()),Date.now()),done:ks3.filter(x=>num(st.g[x])).length,n:ks3.length})})})});
  return {ka,te}}
const missCount=c=>{const r=missRows([c]);return r.ka.length+r.te.length};
function trendOf(r,s){if(!num(r.o1)||!num(r.o2))return "";const d=s.system==="NP"?r.o2-r.o1:r.o1-r.o2,t=s.system==="NP"?1:.25;
  return d>=t?`<span class="trd up" title="2. HJ besser als 1. HJ">↗</span>`:d<=-t?`<span class="trd dn" title="2. HJ schlechter als 1. HJ">↘</span>`:`<span class="trd" title="etwa gleich">→</span>`}
/* Zahlen am Komma ausrichten: fehlende Nachkommastellen bekommen unsichtbaren Platz */
let MW=null;
function decPad(str,dec){if(!dec||!str)return 0;if(!MW){const x=document.createElement("canvas").getContext("2d");x.font='13px "IBM Plex Sans", system-ui, sans-serif';x.fontVariantNumeric="tabular-nums";MW={d:x.measureText("0").width,c:x.measureText(",").width}}
  const i=str.indexOf(",");if(!/^[0-9,+\-–]+$/.test(str))return 0;return i<0?MW.c+dec*MW.d:Math.max(0,dec-(str.length-i-1))*MW.d}
function alignNums(root){(root||document).querySelectorAll("[data-dec]").forEach(e=>{if(e===document.activeElement)return;const v=e.tagName==="INPUT"?e.value:e.textContent;
  const base=6;e.style.paddingRight=(base+decPad(v.trim(),+e.dataset.dec))+"px"})}
document.addEventListener("focusout",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.dec)setTimeout(()=>alignNums(t.parentElement),0)});
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.dec&&t.tagName==="INPUT")t.style.paddingRight="6px"});
function renderBook(c){
  const s=c.set;
  const chip=t=>`<button class="chip" data-set>${t}</button>`;
  const sysT={Noten:"Viertelnoten",Dezimal:"Dezimalnoten",NP:"Notenpunkte"}[s.system];
  const nMiss=missCount(c);
  const nRisk=c.students.filter(st=>riskOf(st,s)).length;
  if(!view.mhj)view.mhj=String(hjNowG());
  $("#content").innerHTML=`<div class="head"><div style="min-width:0;flex:1 1 auto">
    <div class="rubric">Notenbuch · Schuljahr ${esc(Y().name)}</div>
    <h1>${esc(c.name)} ${esc(c.fach)}</h1>
    <button class="msum" id="msum"><span><b>${sysT}</b> · ${s.gew} % schriftl.${artP(s).map(x=>` · ${fmtG(x.p)} % ${esc(x.l)}`).join("")} · ${nKAh(s,1)+nKAh(s,2)} KA · ${nMh(s,1)+nMh(s,2)} mdl.${nRisk?` · <b style="color:var(--red)">${nRisk} gefährdet</b>`:""}</span></button>
    <div class="chips mfold">${chip(sysT)}${chip(s.ausgabe)}${chip(esc(gewText(s)))}${chip(`${nKAh(s,1)+nKAh(s,2)} KA · ${nMh(s,1)+nMh(s,2)} mdl. im Jahr`)}${Object.keys(ARTEN).filter(a=>artOn(s,a)).map(a=>chip(esc(a==="x"?artName(s,a):ARTEN[a].pl))).join("")}${chip(I.cog+" Einstellungen")}</div>
  </div>
  <div class="tools mfold">
    <button class="btn" id="one" title="Einzelansicht – eine Person, mit Verlauf, Zielnote und Notizen">${I.person}Einzelansicht</button>
    <button class="btn" id="stat">${I.chart}Statistik${nRisk?` <span class="cnt red">${nRisk}</span>`:""}</button>
    <button class="btn" id="miss">${I.flag}Nachschreiber${nMiss?` <span class="cnt">${nMiss}</span>`:""}</button>
    <button class="btn" id="paste">${I.paste}Aus Excel einfügen</button>
    <button class="btn" id="stud">${I.users}Schüler:innen</button>
    <button class="btn" id="trans">${I.next}Ins nächste Schuljahr</button>
    ${s.tests?`<button class="btn" id="tt">${view.showTests?"Tests ausblenden":"Tests einblenden"}</button>`:""}
    <button class="btn pri" id="exp">${I.exp}Export</button>
  </div></div>
  ${RO()?`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--hon-l);border-left:3px solid var(--hon-b);padding:10px 14px;font-size:13px"><span><b>Archiv ${esc(Y().name)}</b> · nur lesen. Export und Druck funktionieren weiterhin.</span><button class="btn" id="unl">Bearbeitung freigeben</button></div>`:""}
  ${c.students.length?`<div class="mhjrow"><span class="seg mhj" id="mhj">${[["1","1. HJ"],["2","2. HJ"],["r","Ergebnis"]].map(([k,l])=>`<button class="${view.mhj===k?"on":""}" data-mhj="${k}">${l}</button>`).join("")}</span><button class="ib mone" id="mone" aria-label="Einzelansicht" title="Einzelansicht">${I.person}</button></div>`:""}
  <div id="grid"></div>`;
  const unl=$("#unl");if(unl)unl.onclick=()=>{Y().locked=false;save();render();toast("Bearbeitung freigegeben")};
  document.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openSettings(c)});
  $("#msum").onclick=()=>{view.mopen=!view.mopen;$("#content").classList.toggle("mopen",view.mopen)};
  document.querySelectorAll("[data-mhj]").forEach(b=>b.onclick=()=>{view.mhj=b.dataset.mhj;document.querySelectorAll("[data-mhj]").forEach(x=>x.classList.toggle("on",x===b));const t=document.querySelector("table.g");if(t)t.dataset.mhj=view.mhj});
  $("#paste").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openPaste(c)};
  $("#stud").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openStudents(c)};
  $("#trans").onclick=()=>openTransfer(c);
  if($("#mone"))$("#mone").onclick=()=>$("#one").click();
  $("#one").onclick=()=>{if(c.students.length)openOne(c,view.oneSid&&c.students.some(x=>x.id===view.oneSid)?view.oneSid:c.students[0].id)};
  $("#stat").onclick=()=>openStats(c);
  $("#miss").onclick=()=>openMissing(c);
  const tt=$("#tt");if(tt)tt.onclick=()=>{view.showTests=!view.showTests;renderBook(c)};
  $("#exp").onclick=()=>openExport(c);
  renderGrid(c);uiBuch(c);
}
function renderGrid(c){
  const s=c.set,el=$("#grid");
  if(!c.students.length){
    el.innerHTML=`<div class="empty"><b>Noch keine Schüler:innen in ${esc(c.name)}.</b>
    <span style="color:var(--mut)">Kopiere die Namensliste in Excel (Nachname und Vorname, gern auch mit Noten) und füge sie hier ein.</span>
    <div class="tools"><button class="btn pri" id="p2">${I.paste}Aus Excel einfügen</button><button class="btn" id="demo">Beispieldaten laden</button></div></div>`;
    $("#p2").onclick=()=>openPaste(c);$("#demo").onclick=()=>{demo(c);save();render()};return;
  }
  const keysH=hj=>KEYS(s,hj).filter(k=>view.showTests||k.t!=="test");
  const jahr=s.ausgabe==="Jahresschnitt",dec=s.system==="NP"?0:2;
  const anyBem=c.students.some(x=>x.bem);
  const SN=shortNames(c.students);
  const rs=c.students.map(st=>calc(st,s));
  let h=`<div class="gridwrap"><table class="g gb" data-mhj="${view.mhj||"1"}"><thead><tr class="cols"><th class="name" style="padding-left:38px;text-align:left">Name</th>`;
  for(const hj of [1,2])keysH(hj).forEach((k,i)=>{h+=`<th class="b${hj} c${hj} ${i===0?"sep":""}" title="${hj}. Halbjahr">${k.l}${i===0?`<div style="font-size:9px;color:var(--mut);letter-spacing:.08em">${hj}. HJ</div>`:""}</th>`});
  if(jahr){
    h+=`<th class="bj sep cr">Ø 2. HJ</th><th class="bj cr">Ø Jahr</th><th class="bj cr" style="background:var(--hon-l);color:var(--hon)">Tendenz<br>1. HJ</th><th class="bj cr" style="text-align:center">Zeugnis</th>`;
    if(s.system==="Dezimal")h+=`<th class="bj cr" style="text-align:center">halbe Note</th>`;
  }else{
    h+=`<th class="bj sep cr">Ø 1. HJ</th><th class="bj cr" style="text-align:center">Note 1. HJ</th><th class="bj cr">Ø 2. HJ</th><th class="bj cr" style="text-align:center">Note 2. HJ</th>`;
  }
  h+=`<th class="bj cr bemh" style="text-align:left">Bemerkung ${anyBem?"":"<span style='text-transform:none;font-weight:400;color:var(--mut)'>(leer – im Export ausgeblendet)</span>"}</th></tr></thead><tbody>`;
  c.students.forEach((st,ri)=>{
    const r=rs[ri],risk=riskOf(st,s,r),more=String(st.v||"").trim().includes(" "),nn=(st.notes||[]).length;
    h+=`<tr data-sid="${st.id}"><td class="name" title="${esc(st.n)}, ${esc(st.v)} – Einzelansicht öffnen"><span class="nrr">${ri+1}</span><span class="nfull"><span class="nm">${esc(st.n)}</span>, ${esc(firstGiven(st.v))}${more?"…":""}</span><span class="nshort nm">${esc(SN[st.id])}</span>${nn?`<span class="nn" title="${nn} Notiz${nn>1?"en":""}">${I.note}</span>`:""}</td>`;
    for(const hj of [1,2])keysH(hj).forEach((k,i)=>{
      const cls=`c${hj} `+(i===0?"sep ":"")+(k.t==="test"?"test":"");
      if(k.t==="vok"){const v=r["vok"+hj];h+=`<td class="${cls}"><span class="v it ${isBad(v,s.system)?"bad":""}" data-dec="2">${fmt2(v)}</span></td>`;return}
      const v=st.g[hj+k.k],ms=missOpen(st,hj+k.k);
      h+=`<td class="${cls}${ms?" miss":""}"><input class="c ${isBad(v,s.system)?"bad":""}" data-f="${hj+k.k}" value="${ms?"fehlt":fmtG(v)}" ${ms?"":`data-dec="${dec}"`} inputmode="decimal" aria-label="${esc(st.n)} ${k.l} ${hj}. HJ"${ms&&st.miss[hj+k.k].d?` title="Nachtermin ${new Date(st.miss[hj+k.k].d).toLocaleDateString("de-DE")}"`:""}></td>`;
    });
    const plak=(p,val,isMan)=>`<td class="z cr"><button class="plak ${isBad(val,s.system)?"bad":""} ${isMan?"man":""}" data-man="${p}" title="Klicken: Note manuell festlegen">${num(val)?fmtG(val):"–"}</button></td>`;
    if(jahr){
      h+=`<td class="sep cr"><span class="v" data-dec="2">${fmt2(r.o2)}</span></td><td class="cr"><span class="v ${isBad(r.oj,s.system)?"bad":""}" data-dec="2">${fmt2(r.oj)}${trendOf(r,s)}</span></td><td class="tend cr"><span class="v ${isBad(r.n1,s.system)?"bad":""}" data-dec="2">${fmt2(r.f1)}</span></td>${plak("j",r.fj,r.isManj)}`;
      if(s.system==="Dezimal")h+=`<td class="cr" style="text-align:center"><span class="v" style="text-align:center;color:var(--ink);font-weight:600">${fmtG(r.zjHalf)}</span></td>`;
    }else{
      h+=`<td class="sep cr"><span class="v" data-dec="2">${fmt2(r.o1)}</span></td>${plak("1",r.f1,r.isMan1)}<td class="cr"><span class="v" data-dec="2">${fmt2(r.o2)}${trendOf(r,s)}</span></td>${plak("2",r.f2,r.isMan2)}`;
    }
    h+=`<td class="bem cr"><input data-bem value="${esc(st.bem)}" placeholder="—" aria-label="Bemerkung ${esc(st.n)}"></td></tr>`;
  });
  // Ø Klasse
  const A=a=>{const x=avg(a);return x==null?"":fmt2(x)};
  h+=`<tr class="avgrow"><td class="name"><span class="nrr"></span><span style="font-weight:600">Ø Klasse</span></td>`;
  for(const hj of [1,2])keysH(hj).forEach((k,i)=>{const vals=k.t==="vok"?rs.map(r=>r["vok"+hj]):c.students.map(st=>st.g[hj+k.k]);const n=vals.filter(num).length;
    h+=`<td class="c${hj} ${i===0?"sep":""}" title="${n} Note${n===1?"":"n"}"><span class="v" data-dec="2">${A(vals)}</span></td>`});
  if(jahr){h+=`<td class="sep cr"><span class="v" data-dec="2">${A(rs.map(r=>r.o2))}</span></td><td class="cr"><span class="v" data-dec="2">${A(rs.map(r=>r.oj))}</span></td><td class="cr"><span class="v" data-dec="2">${A(rs.map(r=>r.f1))}</span></td><td class="cr" style="text-align:center"><span class="v" style="text-align:center">${A(rs.map(r=>r.fj))}</span></td>${s.system==="Dezimal"?`<td class="cr"></td>`:""}`}
  else h+=`<td class="sep cr"><span class="v" data-dec="2">${A(rs.map(r=>r.o1))}</span></td><td class="cr" style="text-align:center"><span class="v" style="text-align:center">${A(rs.map(r=>r.f1))}</span></td><td class="cr"><span class="v" data-dec="2">${A(rs.map(r=>r.o2))}</span></td><td class="cr" style="text-align:center"><span class="v" style="text-align:center">${A(rs.map(r=>r.f2))}</span></td>`;
  h+=`<td class="cr"></td></tr>`;
  h+=`</tbody></table></div>
  <div class="note">${c.students.length} Schüler:innen · Eingabe: ${s.system==="NP"?"ganze NP 0–15":s.system==="Dezimal"?"Zehntel- oder Viertelnoten":"Viertelnoten, auch 2- / 2+"} · „f“ = fehlt (Nachschreiben) · ↑ ↓ oder Enter wechseln die Zeile, ← → die Spalte · Name anklicken = Einzelansicht · Plakette mit Honigrand = manuell festgelegt</div>`;
  el.innerHTML=h;alignNums(el);
  el.querySelectorAll("td.name").forEach(td=>{const tr=td.closest("tr");if(!tr.dataset.sid)return;td.onclick=()=>openOne(c,tr.dataset.sid)});
  if(RO()){el.querySelectorAll("input").forEach(i=>i.readOnly=true);el.querySelectorAll("[data-man]").forEach(b=>b.style.cursor="default");return}
  el.querySelectorAll("input.c").forEach(inp=>{
    inp.onchange=()=>{
      const st=c.students.find(x=>x.id===inp.closest("tr").dataset.sid),f=inp.dataset.f;
      if(/^\s*(f|fehlt|n|ns)\s*$/i.test(inp.value)){delete st.g[f];st.miss=st.miss||{};if(!st.miss[f])st.miss[f]={at:Date.now(),d:""};save();toast(isTestKey(f)&&testMin(s,+f[0])?(testNeed(st,f[0],s)?`${st.v} ${st.n}: fehlt – muss zu Test ${artNH(s,"t",+f[0])} (Nachschreiber)`:`${st.v} ${st.n}: fehlt – genug Tests vorhanden, kein Nachschreiben nötig`):`${st.v} ${st.n}: fehlt – steht in der Nachschreiber-Liste`)}
      else{const p=parseGrade(inp.value,s.system);
        if(!p.ok){inp.classList.add("err");toast("Ungültige Note (oder „f“ für fehlt)");return}
        inp.classList.remove("err");
        if(p.v==null){delete st.g[f];if(st.miss)delete st.miss[f]}else{st.g[f]=p.v;if(st.miss&&st.miss[f])delete st.miss[f]}
        save()}
      const sid=st.id;renderBook(c);
      const nx=document.querySelector(`tr[data-sid="${sid}"]`)?.nextElementSibling?.querySelector(`input[data-f="${f}"]`);
      if(nx&&lastKey==="down")focusSel(nx);
      else if(["up","left","right"].includes(lastKey)){const row=document.querySelector(`tr[data-sid="${sid}"]`);focusSel(navTarget(row,row&&row.querySelector(`input[data-f="${f}"]`),lastKey))}
    };
    inp.onkeydown=e=>{const nav=navKey(e,inp);lastKey=nav||e.key;if(!nav)return;e.preventDefault();
      if(inp.dataset.changed){inp.blur()}else focusSel(navTarget(inp.closest("tr"),inp,nav))};
    inp.oninput=()=>inp.dataset.changed="1";
  });
  el.querySelectorAll("[data-bem]").forEach(inp=>inp.onchange=()=>{const st=c.students.find(x=>x.id===inp.closest("tr").dataset.sid);st.bem=inp.value.trim();save();renderGrid(c)});
  el.querySelectorAll("[data-man]").forEach(b=>b.onclick=()=>openManual(c,b.closest("tr").dataset.sid,b.dataset.man));
}
let lastKey="";
/* Tastatur-Navigation in Tabellen: ↑/↓ und Enter/Umschalt+Enter wechseln die Zeile, ←/→ an Anfang/Ende des Eintrags die Spalte */
function navKey(e,inp){
  if(e.altKey||e.ctrlKey||e.metaKey)return null;
  if(e.key==="ArrowDown"||(e.key==="Enter"&&!e.shiftKey))return "down";
  if(e.key==="ArrowUp"||(e.key==="Enter"&&e.shiftKey))return "up";
  const a=inp.selectionStart,b=inp.selectionEnd,n=inp.value.length,all=a===0&&b===n;
  if(e.key==="ArrowLeft"&&(all||(a===0&&b===0)))return "left";
  if(e.key==="ArrowRight"&&(all||(a===n&&b===n)))return "right";
  return null;
}
function navTarget(tr,inp,dir){
  if(!tr||!inp)return null;const f=inp.dataset.f;
  if(dir==="down"||dir==="up"){let r=tr;do{r=dir==="down"?r.nextElementSibling:r.previousElementSibling}while(r&&!r.querySelector(`input[data-f="${f}"]`));return r?r.querySelector(`input[data-f="${f}"]`):null}
  const ins=[...tr.querySelectorAll("input.c:not([disabled])")],i=ins.indexOf(inp);return ins[dir==="right"?i+1:i-1]||null;
}
function focusSel(el){if(!el)return;el.focus();try{el.select()}catch(e){}el.scrollIntoView({block:"nearest",inline:"nearest"})}
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.matches&&t.matches(".g input.c")&&!t.readOnly)setTimeout(()=>{if(document.activeElement===t)try{t.select()}catch(x){}},0)});
