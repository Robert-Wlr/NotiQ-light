"use strict";
/* ================== Notenschlüssel verwalten ================== */
const fmtName=b=>NR.FORMATE[NR.formatOf(b)].n;
const scKind=e=>e.kind==="own"?"eigener":e.kind==="over"?"angepasst":"mitgeliefert";
function askText(title,label,val,yes="Speichern"){return new Promise(res=>{let done=false;dialog(`<h2>${esc(title)}</h2><label>${esc(label)}<input type="text" id="atx" value="${esc(val||"")}"></label><div class="row" style="justify-content:flex-end"><button class="btn" id="atn">Abbrechen</button><button class="btn pri" id="aty">${esc(yes)}</button></div>`,d=>{d.classList.add("narrow");
  const i=d.querySelector("#atx"),ok=()=>{done=true;const v=i.value.trim();d.close();res(v||null)};d.querySelector("#aty").onclick=ok;d.querySelector("#atn").onclick=()=>d.close();i.onkeydown=e=>{if(e.key==="Enter")ok()};d.addEventListener("close",()=>{if(!done)res(null)});setTimeout(()=>{i.focus();i.select()},30)})})}
const scFree=nm=>{let n=nm,i=2;while(scList().some(e=>e.name===n))n=`${nm} ${i++}`;return n};
/* Name eines eigenen Schlüssels ändern; laufende Auswertungen ziehen mit */
function scRename(a,b){const S=SCDB();if(a===b)return;S.own=Object.fromEntries(Object.entries(S.own).map(([k,v])=>[k===a?b:k,v]));if(S.hide)S.hide=S.hide.map(x=>x===a?b:x);
  DB.years.forEach(y=>(y.korr||[]).forEach(L=>["sc","scG"].forEach(k=>{if(L[k]&&L[k].name===a)L[k].name=b})));if(DB.kkey&&DB.kkey.schulart===a)DB.kkey.schulart=b}

/* Bearbeiten: name (vorhandener Schlüssel), wahlweise L = nur für eine Auswertung · neu = neuen Schlüssel anlegen */
function openScaleEditor({name,L,g,max,neu,onDone}){
  const e=neu?{name:"",base:"F:viertel",kind:"own",rows:NR.linear("F:viertel",.95,.5)}:scGet(name),isStd=!neu&&!!NR.SCALES[e.name],own=neu||e.kind==="own";
  const cur=L?kSc(L,g):null;let base=L?(g?L.schulartG:L.schulart):e.base,rows=cloneRows(cur?cur.rows:e.rows);
  let pmax=L?(g?L.maxG:L.max):max||100;const pstep=L?(g?L.stepG:L.step):.5;
  const frei=own&&!L; // Name und Format nur in der Verwaltung änderbar
  const p4of=()=>{const k=rows.find(r=>r[0]===(NR.isNP(base)?5:4));return k?k[1]:.5};
  dialog(`<h2>${neu?"Neuer Notenschlüssel":"Notenschlüssel bearbeiten"}</h2>
  ${frei?`<label>Name<input type="text" id="scn" value="${esc(e.name)}" placeholder="z. B. Kunst Drittelnoten"></label>
   <div class="rubric">Format</div><div class="fmts" id="scf">${Object.entries(NR.FORMATE).map(([k,f])=>`<button type="button" class="tpl" data-fm="${k}"><b>${f.n}</b><span class="note">${f.b}</span></button>`).join("")}</div>`
   :`<p style="margin:0;color:var(--mut)"><b style="color:var(--ink)">${esc(cur?cur.name:e.name)}</b> · ${fmtName(base)} · ${scKind(e)}${L?` · Auswertung „${esc(L.name)}“`:""}</p>`}
  ${L?`<div class="seg" id="scm"><button type="button" class="on" data-m="arbeit">Nur für diese Arbeit</button><button type="button" data-m="dauer">Dauerhaft für künftige Arbeiten</button></div><p class="note" id="scmn" style="margin:0"></p>`:""}
  <div class="rubric">Grenzen</div>
  <div class="row sclin"><label>Beste Note ab %<input type="text" inputmode="decimal" id="sp1" value="${NR.fmtNum(rows[0][1]*100,2)}"></label><label>Ausreichend ab %<input type="text" inputmode="decimal" id="sp4" value="${NR.fmtNum(p4of()*100,2)}"></label><button class="btn" id="spl">Gleichmäßig verteilen</button><button class="btn" id="spi" title="92 · 81 · 67 · 50 · 30 %">IHK-Schlüssel</button>
   ${L?"":`<label style="margin-left:auto">Vorschau für Punkte<input type="text" inputmode="decimal" id="spm" value="${kf(pmax)}"></label>`}</div>
  <div class="prev" style="max-height:340px"><table style="width:100%"><thead><tr><th style="text-align:left">Note</th><th style="text-align:right">ab Prozent</th><th style="text-align:right">ab Punkten</th>${isStd?`<th style="text-align:right">Standard</th>`:""}</tr></thead><tbody id="scb"></tbody></table></div>
  <div class="err" id="scerr"></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><span class="row" style="gap:8px">${isStd?`<button class="btn" id="scstd">Auf Standard zurücksetzen</button>`:""}${neu?"":`<button class="btn" id="scown">Als eigenen Schlüssel speichern …</button>`}</span>
  <span class="row" style="gap:8px"><button class="btn" id="scx">Abbrechen</button><button class="btn pri" id="scok">${neu?"Schlüssel anlegen":"Speichern"}</button></span></div>`,d=>{
    const q=s=>d.querySelector(s);let mode=L?"arbeit":"dauer";const stdRows=NR.SCALES[e.name]||[];
    const draw=()=>{q("#spi").style.display=NR.formatOf(base)==="F:ganze"?"":"none";d.querySelectorAll("[data-fm]").forEach(b=>b.classList.toggle("on",b.dataset.fm===NR.formatOf(base)));
      q("#scb").innerHTML=rows.map((r,i)=>{const last=i===rows.length-1,st=stdRows.find(x=>x[0]===r[0]);
      return `<tr><td><b>${NR.fmtGrade(r[0],base)}</b>${NR.formatOf(base)==="F:drittel"&&r[0]%1?` <span class="note">${NR.fmtNum(r[0],1)}</span>`:""}</td><td style="text-align:right"><input data-si="${i}" inputmode="decimal" aria-label="Prozent für Note ${NR.fmtGrade(r[0],base)}" value="${NR.fmtNum(r[1]*100,2)}" ${last?"disabled":""} style="width:76px;text-align:right;border:1px solid var(--line2);border-radius:3px;padding:3px 6px;background:var(--inp);color:var(--ink)"> %</td>
      <td style="text-align:right" id="scp${i}"></td>${isStd?`<td style="text-align:right;color:var(--faint)">${st?NR.fmtNum(st[1]*100,2)+" %":"–"}</td>`:""}</tr>`}).join("");
      d.querySelectorAll("[data-si]").forEach(inp=>inp.oninput=()=>{const v=NR.parseNum(inp.value);rows[+inp.dataset.si][1]=v==null?NaN:v/100;check()});check()};
    const check=()=>{let err="";rows.forEach((r,i)=>{const el=q(`[data-si="${i}"]`);let bad=!(r[1]>=0&&r[1]<=1)||(i&&!(r[1]<rows[i-1][1]-1e-9));if(i===rows.length-1)bad=false;if(el)el.style.borderColor=bad?"var(--red)":"";if(bad&&!err)err=!(r[1]>=0&&r[1]<=1)?"Bitte Werte zwischen 0 und 100 % eintragen.":"Die Prozentwerte müssen von der besten zur schlechtesten Note kleiner werden."});
      const lims=err?[]:NR.limits(base,pmax,pstep,rows);rows.forEach((r,i)=>{const c=q("#scp"+i);if(c)c.textContent=lims[i]?kf(lims[i].lim):"–"});
      q("#scerr").textContent=err;q("#scok").disabled=!!err;
      if(L){const n=err?0:kNoteDiff(L,T=>{T[g?"scG":"sc"]={...kSc(T,g),rows:cloneRows(rows)}});q("#scmn").textContent=(n?`Damit ändern sich ${n} Note${n>1?"n":""} in dieser Arbeit. `:"Die Noten dieser Arbeit ändern sich nicht. ")+(mode==="arbeit"?"Der gespeicherte Schlüssel bleibt unverändert.":"Künftige Arbeiten nutzen den geänderten Schlüssel; andere bestehende Auswertungen bleiben, wie sie sind.")}
      return !err};
    const lin=()=>{const a=NR.parseNum(q("#sp1").value),b=NR.parseNum(q("#sp4").value);if(!(a<=100&&b>0&&a>b)){q("#scerr").textContent="Die beste Note braucht mehr Prozent als „ausreichend“, höchstens 100 %.";return false}rows=NR.linear(NR.formatOf(base),a/100,b/100);draw();return true};
    q("#spl").onclick=lin;q("#spi").onclick=()=>{rows=[[1,.92],[2,.81],[3,.67],[4,.5],[5,.3],[6,0]];draw()};
    if(q("#spm"))q("#spm").oninput=()=>{const v=NR.parseNum(q("#spm").value);if(v>0){pmax=v;check()}};
    d.querySelectorAll("[data-fm]").forEach(b=>b.onclick=()=>{if(b.dataset.fm===NR.formatOf(base))return;const old=base;base=b.dataset.fm;if(!lin())base=old});
    if(L)d.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;d.querySelectorAll("[data-m]").forEach(x=>x.classList.toggle("on",x===b));check()});
    draw();
    const applyL=(nm,adj)=>{if(L)L[g?"scG":"sc"]={name:nm,rows:cloneRows(rows),at:Date.now(),adj}};
    const finish=(msg,nm)=>{save();d.close();toast(msg);if(L){renderKEditor(L);kCheckRows(L,L.rows.map((_,i)=>i))}if(onDone)onDone(nm);if(LIGHT)setTimeout(lightScaleHint,300)};
    const nameOk=(nm,alt)=>{if(!nm)return "Bitte einen Namen eingeben.";if(nm!==alt&&scList().some(x=>x.name===nm))return `„${nm}“ gibt es schon. Bitte einen anderen Namen wählen.`;return ""};
    q("#scx").onclick=()=>d.close();
    if(q("#scstd"))q("#scstd").onclick=()=>{rows=cloneRows(stdRows);draw()};
    if(q("#scown"))q("#scown").onclick=async()=>{if(!check())return;const nm=await askText("Als eigenen Schlüssel speichern","Name",scFree(`${cur?cur.name:e.name} – eigener`));if(nm===null)return;const er=nameOk(nm);if(er){q("#scerr").textContent=er;return}
      SCDB().own[nm]={base,rows:cloneRows(rows)};applyL(nm,false);finish(`Eigener Schlüssel „${nm}“ gespeichert`,nm)};
    q("#scok").onclick=()=>{if(!check())return;const S=SCDB();
      if(L&&mode==="arbeit"){applyL(cur.name,!sameRows(rows,scGet(cur.name).rows));finish("Grenzen nur für diese Arbeit angepasst",cur.name);return}
      if(frei){const nm=q("#scn").value.trim(),er=nameOk(nm,neu?null:e.name);if(er){q("#scerr").textContent=er;q("#scn").focus();return}
        if(!neu)scRename(e.name,nm);S.own[nm]={base,rows:cloneRows(rows)};finish(neu?`Notenschlüssel „${nm}“ angelegt`:"Schlüssel gespeichert – gilt für neue Arbeiten",nm);return}
      if(own){if(S.own[e.name])S.own[e.name].rows=cloneRows(rows);else S.own[cur.name]={base,rows:cloneRows(rows)}}else{if(sameRows(rows,NR.SCALES[e.name]))delete S.over[e.name];else S.over[e.name]=cloneRows(rows)}
      applyL(e.name,false);finish(L?"Schlüssel dauerhaft geändert und für diese Arbeit übernommen":"Schlüssel gespeichert – gilt für neue Arbeiten",e.name)};
  }).classList.add("scdlg");
}

/* Übersicht: links alle Schlüssel, rechts der gewählte mit Punkteverteilung */
function renderKeyView(){
  if(!DB.kkey)DB.kkey={schulart:"BG: Eingangsklasse",max:100,step:.5};const K=DB.kkey,e=scGet(K.schulart);K.schulart=e.name;
  const all=scList(),own=all.filter(x=>x.kind==="own"),std=all.filter(x=>x.kind!=="own"),hid=scHidden(e.name),rows=keyRows(e.base,K.max,K.step,e.rows),np=NR.isNP(e.base);
  const item=x=>`<button class="ksi ${x.name===e.name?"on":""} ${scHidden(x.name)?"hid":""}" data-ks="${esc(x.name)}"><b>${esc(x.name)}</b><span>${fmtName(x.base)}${x.kind==="over"?" · angepasst":""}${scHidden(x.name)?" · ausgeblendet":""}</span></button>`;
  $("#content").innerHTML=`<div class="head"><div><button class="btn ghost" id="kback" style="padding:2px 0;margin-bottom:6px;color:var(--mut)">← Alle Auswertungen</button>
    <div class="rubric">Korrektur</div><h1>Notenschlüssel</h1><p class="note" style="margin:0">Eigene Schlüssel anlegen, ändern und für Arbeiten auswählen. Änderungen gelten nur für neue Arbeiten.</p></div>
    <div class="tools"><button class="btn" id="kio">Einlesen / Exportieren</button><button class="btn pri" id="kneu">${I.plus}Neuer Schlüssel</button></div></div>
  <div class="ksg"><div class="ksl"><div class="rubric">Eigene</div>${own.map(item).join("")||`<p class="note" style="margin:0 0 6px">Noch keine. Lege einen neuen an oder dupliziere einen mitgelieferten.</p>`}<div class="rubric" style="margin-top:10px">Mitgeliefert</div>${std.map(item).join("")}</div>
  <div class="ksd"><div><h2 style="margin:0;font-size:21px">${esc(e.name)}</h2><span class="note">${fmtName(e.base)} · ${scKind(e)}</span></div>
   <div class="tools"><button class="btn" id="kedit">${I.cog}Bearbeiten</button><button class="btn" id="kdup">Duplizieren</button><button class="btn" id="khid">${hid?"Einblenden":"Ausblenden"}</button>${e.kind==="own"?`<button class="btn" id="kdel" style="color:var(--red)">Löschen</button>`:""}<button class="btn" id="kpr">${I.print}Drucken / PDF</button></div>
   <div class="row" style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end"><label class="kf" style="width:130px">Gesamtpunkte<input id="km" inputmode="decimal" value="${kf(K.max)}"></label>
    <label class="kf" style="width:160px">Schrittweite<select id="ks"><option value="0.5" ${K.step===.5?"selected":""}>halbe Punkte</option><option value="1" ${K.step===1?"selected":""}>ganze Punkte</option></select></label></div>
  <div class="gridwrap" style="max-width:560px"><table class="g kkey"><thead><tr class="cols"><th style="text-align:left;padding-left:10px">${np?"NP":"Note"}</th><th>von Punkten</th><th>bis Punkten</th><th>ab Prozent</th></tr></thead>
  <tbody>${rows.map(r=>`<tr class="${kFail(r.g,e.base)?"bad":""}"><td style="text-align:left;padding-left:10px"><span class="plak ${kFail(r.g,e.base)?"bad":""}" style="cursor:default">${NR.fmtGrade(r.g,e.base)}</span></td><td><span class="v" style="color:var(--ink);font-weight:600">${r.empty?"–":kf(r.lo)}</span></td><td><span class="v">${r.empty?"–":kf(r.hi)}</span></td><td><span class="v">${NR.fmtNum(r.pct*100,1)} %</span></td></tr>`).join("")}</tbody></table></div>
  <p class="note" style="margin:0">„–“: Bei wenigen Gesamtpunkten fallen manche Notenstufen zusammen; es zählt dann die bessere Note.</p></div></div>`;
  const zeig=n=>{if(n)K.schulart=n;save();renderKeyView()};
  $("#kback").onclick=()=>{view.ksub=null;renderErst()};
  document.querySelectorAll("[data-ks]").forEach(b=>b.onclick=()=>{zeig(b.dataset.ks);if(isMobile())document.querySelector(".ksd").scrollIntoView({block:"start"})});
  $("#km").onchange=ev=>{const x=NR.parseNum(ev.target.value);if(x>0)K.max=x;zeig()};$("#ks").onchange=ev=>{K.step=+ev.target.value;zeig()};
  $("#kneu").onclick=()=>openScaleEditor({neu:true,max:K.max,onDone:zeig});
  $("#kedit").onclick=()=>openScaleEditor({name:e.name,max:K.max,onDone:zeig});
  $("#kdup").onclick=async()=>{const nm=await askText("Schlüssel duplizieren","Name der Kopie",scFree(e.name+" – Kopie"),"Duplizieren");if(nm===null)return;if(all.some(x=>x.name===nm))return toast("Diesen Namen gibt es schon");SCDB().own[nm]={base:e.base,rows:cloneRows(e.rows)};zeig(nm);toast(`„${nm}“ angelegt`)};
  $("#khid").onclick=()=>{const S=SCDB();if(!hid&&all.filter(x=>!scHidden(x.name)).length<2)return toast("Mindestens ein Schlüssel muss sichtbar bleiben");S.hide=hid?S.hide.filter(x=>x!==e.name):[...(S.hide||[]),e.name];zeig();toast(hid?"Wieder in der Auswahl":"Nicht mehr in der Auswahl – vorhandene Arbeiten bleiben unverändert")};
  if($("#kdel"))$("#kdel").onclick=async()=>{if(!(await askYesNo(`„${e.name}“ löschen?`,"Der Schlüssel verschwindet aus der Auswahl. Auswertungen, die damit bewertet wurden, behalten ihre Grenzen.","Ja, löschen")))return;const S=SCDB();delete S.own[e.name];S.hide=(S.hide||[]).filter(x=>x!==e.name);zeig("BG: Eingangsklasse");toast("Schlüssel gelöscht")};
  $("#kio").onclick=()=>openScaleIO();
  $("#kpr").onclick=()=>printKey([{label:"",name:e.name,type:e.base,rows:e.rows,max:K.max,step:K.step}],"");
}
