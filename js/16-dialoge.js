"use strict";
/* ================== Dialoge ================== */
function dialog(html,onReady){
  const d=document.createElement("dialog");d.innerHTML=`<div class="dlg">${html}</div>`;document.body.appendChild(d);
  d.addEventListener("close",()=>d.remove());d.showModal();onReady&&onReady(d);return d;
}
function askYesNo(title,html,yes,danger=true,no="Nein, abbrechen"){return new Promise(res=>{let done=false;
  dialog(`<h2>${esc(title)}</h2><div style="color:var(--mut);line-height:1.55">${html}</div>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="qn">${esc(no)}</button><button class="btn pri" id="qy" style="${danger?"background:var(--red);border-color:var(--red);color:var(--bg)":""}">${esc(yes)}</button></div>`,d=>{
    d.querySelector("#qn").onclick=()=>{done=true;d.close();res(false)};d.querySelector("#qy").onclick=()=>{done=true;d.close();res(true)};
    d.addEventListener("close",()=>{if(!done)res(false)});setTimeout(()=>d.querySelector("#qn").focus(),30)})})}
function openManual(c,sid,p){
  const st=c.students.find(x=>x.id===sid),r=calc(st,c.set);
  const calcVal=p==="j"?r.zj:r["n"+p];const lbl=p==="j"?"Zeugnisnote":p+". Halbjahr";
  dialog(`<h2>${esc(st.v)} ${esc(st.n)} · ${lbl}</h2>
  <p style="margin:0;color:var(--mut)">Berechnet: <b style="color:var(--ink)">${fmtG(calcVal)||"–"}</b> (Ø ${fmt2(p==="j"?r.oj:r["o"+p])}). Leer lassen = berechnete Note gilt.</p>
  <label>Manuelle Note<input type="text" id="mv" value="${fmtG(st.man[p])}" inputmode="decimal"></label>
  <div class="err" id="me"></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" value="x" id="mc">Abbrechen</button><button class="btn pri" id="mo">Übernehmen</button></div>`,d=>{
    const ok=()=>{const v=parseGrade(d.querySelector("#mv").value,c.set.system);
      if(!v.ok){d.querySelector("#me").textContent="Kein gültiger Notenwert.";return}
      if(v.v!=null&&num(calcVal)&&Math.abs(v.v-calcVal)>1e-9&&!d.dataset.confirmed){d.dataset.confirmed=1;d.querySelector("#me").innerHTML=`Achtung: weicht von der mathematischen Rundung (${fmtG(calcVal)}) ab. Nochmal „Übernehmen“ zum Bestätigen.`;return}
      if(v.v==null)delete st.man[p];else st.man[p]=v.v;save();d.close();renderGrid(c)};
    d.querySelector("#mo").onclick=ok;d.querySelector("#mc").onclick=()=>d.close();
    d.querySelector("#mv").onkeydown=e=>{if(e.key==="Enter")ok()};d.querySelector("#mv").focus();
  });
}
/* o.set = Werte aus einer Vorlage · o.name/o.fach = schon Eingetipptes · o.vorl = Vorlage selbst bearbeiten · o.vid = gewählte Vorlage */
function openSettings(c,o={}){
  const V=o.vorl,isNew=!c;const s=JSON.parse(JSON.stringify(o.set||(V?V.set:c?c.set:DEFAULT_SET)));
  const opt=(v,list)=>list.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${k}" ${String(k)===String(v)?"selected":""}>${l}</option>`}).join("");
  const cnt=(a,h,v)=>`<label>${h}. HJ<select data-a="${a}" data-f="n${h}">${opt(v,[...Array(ARTEN[a].max+1).keys()])}</select></label>`;
  const artRow=a=>{const on=artOn(s,a),v=artCfg(s,a);return `<div class="art${on?" on":""}" data-art="${a}"><label class="arth"><input type="checkbox" data-a="${a}" data-f="on" ${on?"checked":""}><span><b>${ARTEN[a].pl}</b><small>${ARTEN[a].info}</small></span></label>
    <div class="artb">${a==="x"?`<label class="grow">Name der Spalte<input type="text" data-a="x" data-f="name" value="${esc(v.name)}" placeholder="z. B. Heft"></label>`:""}${cnt(a,1,v.n1)}${cnt(a,2,v.n2)}
     <label class="grow">${a==="t"?"Der Test-Schnitt zählt":a==="gfs"?"Die GFS zählt":"Jede Note zählt"}<select data-a="${a}" data-f="w">${opt(modeVal(v),MODES)}</select></label>
     <label class="artp">Anteil in %<input type="number" data-a="${a}" data-f="p" min="1" max="100" value="${v.p}"></label>
     ${a==="t"?`<label class="grow">Wer fehlt<select data-a="t" data-f="rule">${opt(v.rule==="min"?"min"+v.min:"alle",[["alle","schreibt jeden Test nach"],...[1,2,3,4].map(n=>["min"+n,`braucht mindestens ${n} Test${n>1?"s":""} je Halbjahr`])])}</select></label>
     <label class="grow">Schlechtester Test<select data-a="t" data-f="drop">${opt(v.drop,[[0,"zählt mit"],[2,"wird gestrichen ab 2 Noten"],[3,"wird gestrichen ab 3 Noten"],[4,"wird gestrichen ab 4 Noten"]])}</select></label>`:""}</div></div>`};
  dialog(`<h2>${V?(V.id?"Klassen-Vorlage bearbeiten":"Neue Klassen-Vorlage"):isNew?"Klasse anlegen":"Einstellungen · "+esc(c.name)}</h2>
  <div class="grid2">
   ${V?`<label style="grid-column:1/-1">Name der Vorlage<input type="text" id="sn" value="${esc(V.name||"")}" placeholder="z. B. Nebenfach mit Tests"></label><input type="hidden" id="sf">`:`<label>Klasse<input type="text" id="sn" value="${esc(o.name??c?.name??"")}" placeholder="10a"></label>
   <label>Fach<input type="text" id="sf" value="${esc(o.fach??c?.fach??"")}" placeholder="Englisch"></label>`}
  </div>
  ${V?"":vPills("k",o.vid,isNew?"Vorlage":"Vorlage anwenden")}
  <div class="grid2">
   <label>Notensystem<select id="ss">${opt(s.system,[["Noten","Viertelnoten (1 bis 6)"],["Dezimal","Dezimalnoten (1,0 bis 6,0)"],["NP","Notenpunkte (0 bis 15)"]])}</select></label>
   <label>Ausgabe<select id="sa">${opt(s.ausgabe,[["Jahresschnitt","Jahresschnitt"],["Halbjahre","Halbjahre einzeln"]])}</select></label>
   ${yearCountFields(s,isNew)}
  </div>
  <div class="rubric">Weitere Leistungen</div>
  <div class="arten">${Object.keys(ARTEN).map(artRow).join("")}</div>
  <div class="rubric">Gewichtung</div>
  <div class="gew"><label>Schriftlich in %<input type="number" id="sg" min="0" max="100" value="${s.gew}" placeholder="75"></label><div class="gewr"><div class="gewb" id="gewb"></div><div class="note" id="gewt"></div></div></div>
  <p class="note" style="margin:0">Rundung: Jahresschnitt → Halbjahr als Tendenz (Viertel- bzw. Zehntelnote), Zeugnis ganz (x,5 zur schlechteren Note; bei Dezimal mit 1 Stelle plus halber Note). Halbjahre → ganze Noten. NP immer volle Punkte.</p>
  <div class="row" style="justify-content:space-between">
   ${V?"<span></span>":`<span class="row">${isNew?"":`<button class="btn" id="sdel" style="color:var(--red)">Klasse löschen</button>`}<button class="btn" id="svor">Als Vorlage speichern</button></span>`}
   <div class="row"><button class="btn" id="sx">Abbrechen</button><button class="btn pri" id="so">Speichern</button></div></div>`,d=>{
    const A=(a,f)=>d.querySelector(`[data-a="${a}"][data-f="${f}"]`);
    /* liest Leistungsarten und Gewichtung aus dem Dialog */
    const readArten=()=>{const o={arten:{}},gw=d.querySelector("#sg").value.trim();o.gew=gw===""?75:Math.max(0,Math.min(100,+gw));
      for(const a in ARTEN){const v={...artCfg(s,a),on:A(a,"on").checked,n1:+A(a,"n1").value,n2:+A(a,"n2").value,...modeSet(A(a,"w").value),p:Math.max(0,Math.min(100,+A(a,"p").value||0))};
        if(a==="t"){const r=A(a,"rule").value;v.rule=r==="alle"?"alle":"min";if(r!=="alle")v.min=+r.slice(3);v.drop=+A(a,"drop").value}
        if(a==="x")v.name=A(a,"name").value.trim();if(v.on&&!v.n1&&!v.n2)v.on=false;o.arten[a]=v}
      o.tests=o.arten.t.on;o.gfs=o.arten.gfs.on;return o};
    const sumP=o=>o.gew+artP(o).reduce((n,x)=>n+x.p,0);
    const upd=()=>{const o=readArten();for(const a in ARTEN){const r=d.querySelector(`[data-art="${a}"]`);r.classList.toggle("on",A(a,"on").checked);r.classList.toggle("eig",A(a,"w").value==="p")}
      const sum=sumP(o),parts=[["schriftlich",o.gew,"var(--pet)","var(--on-pet)"],...artP(o).map((x,i)=>[x.l,x.p,["var(--hon-b)","var(--hj2)","var(--hon-l)","var(--line2)"][i%4],"#1E2524"]),["mündlich",Math.max(0,100-sum),"var(--pet-l)","var(--ink)"]];
      d.querySelector("#gewb").innerHTML=parts.filter(x=>x[1]>0).map(x=>`<span style="flex:${x[1]};background:${x[2]};color:${x[3]}" title="${esc(x[0])} ${fmtG(x[1])} %">${esc(x[0])} ${fmtG(x[1])} %</span>`).join("");
      const t=d.querySelector("#gewt");t.style.color=sum>100?"var(--red)":"";t.textContent=sum>100?`Zusammen ${fmtG(sum)} % – bitte auf höchstens 100 % verringern.`:"Mündlich ist immer der Rest bis 100 %. Fehlt ein Teil noch ganz, zählen die übrigen im gleichen Verhältnis."};
    d.querySelector(".arten").addEventListener("input",upd);d.querySelector("#sg").addEventListener("input",upd);upd();uiSchublade(d,[0,1]);
    d.querySelector("#sx").onclick=()=>d.close();bindYearCount(d);
    const werte=()=>{const yc=readYearCount(d);if(!yc)return null;return {system:d.querySelector("#ss").value,ausgabe:d.querySelector("#sa").value,...yc,...readArten()}};
    vBind(d,"k",v=>{const name=d.querySelector("#sn").value,fach=d.querySelector("#sf").value;d.close();openSettings(c,{set:v?v.set:c?c.set:null,name,fach,vid:v?v.id:""})});
    const sv=d.querySelector("#svor");if(sv)sv.onclick=async()=>{const w=werte();if(!w)return;const nm=await askText("Als Vorlage speichern","Name der Vorlage",vFrei("k",d.querySelector("#sf").value.trim()||"Neue Vorlage"));if(!nm)return;VL("k").push({id:uid(),name:vFrei("k",nm),set:w});save();toast(`Vorlage „${nm}“ gespeichert`)};
    const del=d.querySelector("#sdel");if(del)del.onclick=async()=>{
      const ng=c.students.reduce((a,st)=>a+Object.values(st.g).filter(num).length,0),nk=KL().filter(k=>k.cls===c.id).length;
      if(!(await askYesNo(`${c.name} ${c.fach} löschen?`,`Die Klasse mit <b>${c.students.length} Schüler:innen und ${ng} Noten</b> wird aus dem Notenbuch entfernt. Das lässt sich nicht rückgängig machen.${nk?`<br><br>${nk} ausgewertete Arbeit${nk>1?"en bleiben":" bleibt"} unter <b>Korrektur</b> erhalten – von dort lassen sich die Noten wieder übertragen.`:""}`,"Ja, Klasse löschen")))return;
      Y().classes=Y().classes.filter(x=>x!==c);view.cls=Y().classes[0]?.id;save();d.close();render();toast(`${c.name} gelöscht`)};
    d.querySelector("#so").onclick=async()=>{
      const v=id=>d.querySelector(id).value;
      const yc=readYearCount(d);if(!yc)return;
 const ar=readArten();if(sumP(ar)>100){d.querySelector("#sg").focus();toast("Die Anteile ergeben zusammen mehr als 100 %");return}
      const ns={...(c?c.set:{}),system:v("#ss"),ausgabe:v("#sa"),...yc,...ar};
      if(!v("#sn").trim()){d.querySelector("#sn").focus();toast("Bitte einen Namen eingeben");return}
      if(V){const nm=v("#sn").trim();if(VL("k").some(x=>x!==V&&x.id!==V.id&&x.name===nm)){toast("Diesen Vorlagennamen gibt es schon");return}if(V.id){V.name=nm;V.set=ns}else VL("k").push({id:uid(),name:nm,set:ns});save();d.close();if(o.fertig)o.fertig();return}
      if(c){const lost=lostGrades(c,ns);
        if(lost.n&&!(await askYesNo("Spalten mit Noten fallen weg",`Mit der neuen Anzahl entfallen <b>${lost.cols.join(", ")}</b>. Dort stehen <b>${lost.n} Note${lost.n>1?"n":""}</b>, die dabei gelöscht werden.<br><br>„Nein“ lässt die Einstellungen unverändert.`,"Ja, Spalten und Noten entfernen")))return;
        if(lost.n)c.students.forEach(st=>lost.keys.forEach(k=>delete st.g[k]))}
      if(isNew){const k=newClass(v("#sn").trim(),v("#sf").trim(),ns);Y().classes.push(k);view.cls=k.id}else{c.name=v("#sn").trim();c.fach=v("#sf").trim();c.set=ns}
      save();d.close();render();
    };
  });
}

/* Klassenarbeiten / mündliche Noten im Schuljahr → gleichmäßig auf die Halbjahre; bei ungerader Zahl wird nachgefragt */
function yearCountFields(s,isNew){
  const n=[nKAh(s,1)+nKAh(s,2),nMh(s,1)+nMh(s,2)],ex=[nKAh(s,1)>nKAh(s,2)?"1":nKAh(s,2)>nKAh(s,1)?"2":"",nMh(s,1)>nMh(s,2)?"1":nMh(s,2)>nMh(s,1)?"2":""];
  const f=(id,lab,v,max,e,what)=>`<label>${lab}<select id="${id}">${[...Array(max+1).keys()].map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select></label>
   <label class="ycx" id="${id}x" style="display:none">Zusätzliche ${what} im<select id="${id}h" style="border-color:var(--hon-b)"><option value="" ${e?"":"selected"}>– bitte wählen –</option><option value="1" ${e==="1"?"selected":""}>1. Halbjahr</option><option value="2" ${e==="2"?"selected":""}>2. Halbjahr</option></select></label>`;
  return f("sk","Klassenarbeiten im Schuljahr",n[0],8,ex[0],"Klassenarbeit")+f("sm","mündliche Noten im Schuljahr",n[1],10,ex[1],"mündliche Note")+`<span class="note" id="ycs" style="grid-column:1/-1;margin-top:-4px"></span>`;
}
function bindYearCount(d){const q=x=>d.querySelector(x);
  const upd=()=>{const t=[];[["sk","KA"],["sm","mdl."]].forEach(([id,l])=>{const n=+q("#"+id).value,odd=n%2===1;q("#"+id+"x").style.display=odd?"":"none";
      const h=q("#"+id+"h").value,a=Math.floor(n/2)+(odd&&h==="1"?1:0),b=Math.floor(n/2)+(odd&&h==="2"?1:0);t.push(odd&&!h?`${l}: ${n} – Halbjahr für die zusätzliche wählen`:`${l}: ${a} im 1. HJ · ${b} im 2. HJ`)});
    q("#ycs").textContent="Verteilung · "+t.join(" · ")};
  ["#sk","#sm","#skh","#smh"].forEach(x=>q(x).addEventListener("change",upd));upd()}
function readYearCount(d){const q=x=>d.querySelector(x),o={};
  for(const [id,a,b] of [["sk","nKA1","nKA2"],["sm","nM1","nM2"]]){const n=+q("#"+id).value,h=q("#"+id+"h").value;
    if(n%2&&!h){q("#"+id+"h").focus();toast("Bitte wählen, in welches Halbjahr die zusätzliche Leistung kommt");return null}
    o[a]=Math.floor(n/2)+(n%2&&h==="1"?1:0);o[b]=Math.floor(n/2)+(n%2&&h==="2"?1:0)}
  o.nKA=Math.max(o.nKA1,o.nKA2);o.nM=Math.max(o.nM1,o.nM2);return o}
function lostGrades(c,ns){const keys=[],cols=[];let n=0;
  for(const hj of [1,2]){const now=new Set(KEYS(ns,hj).map(k=>k.k));
    for(const k of KEYS(c.set,hj)){if(k.t==="vok"||now.has(k.k))continue;const kk=hj+k.k,m=c.students.filter(st=>num(st.g[kk])).length;if(m){keys.push(kk);cols.push(`${k.l} · ${hj}. HJ`);n+=m}}}
  return {keys,cols,n}}

function openAppSettings(){
  if(LIGHT)return dialog(`<h2>Einstellungen</h2><label>Name oder Kürzel auf Ausdrucken<input type="text" id="lt" value="${esc(DB.teacher||"")}" placeholder="z. B. M. Muster"></label>
    <p class="note" style="margin:0">Kürzel, Timer-Einstellungen und Hell/Dunkel merkt sich dieses Gerät.</p>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="lx">Abbrechen</button><button class="btn pri" id="lok">Speichern</button></div>`,d=>{d.classList.add("narrow");
    d.querySelector("#lx").onclick=()=>d.close();d.querySelector("#lok").onclick=()=>{DB.teacher=d.querySelector("#lt").value.trim();lightPersist();d.close();toast("Gespeichert")}});
  const l=lockCfg();
  dialog(`<h2>App-Einstellungen</h2>
  <div class="grid2">
   <label>Automatische Sperre<select id="lo"><option value="1" ${l.on?"selected":""}>an</option><option value="0" ${l.on?"":"selected"}>aus</option></select></label>
   <label>Sperren nach … Minuten ohne Nutzung<select id="lm">${[1,2,5,10,15,20,30,45,60,90,120].map(m=>`<option ${m===l.min?"selected":""}>${m}</option>`).join("")}</select></label>
   <label>Bezeichnung dieses Schuljahres<input type="text" id="ly" value="${esc(Y().name)}"></label>
   <label>Name oder Kürzel auf Ausdrucken<input type="text" id="lt" value="${esc(DB.teacher||"")}" placeholder="z. B. M. Muster"></label>
   <label>Gefährdung markieren<select id="rk">${(()=>{const R=riskCfg();return [["off","aus"],...[4,4.25,4.5,4.75,5].map(v=>[String(v),"Noten: Ø ab "+fmtG(v)])].map(([v,t])=>`<option value="${v}" ${(!R.on&&v==="off")||(R.on&&+v===R.noten)?"selected":""}>${t}</option>`).join("")})()}</select></label>
   <label>… bei Notenpunkten<select id="rkn">${[4,5,6,7].map(v=>`<option value="${v}" ${v===riskCfg().np?"selected":""}>Ø unter ${v} NP</option>`).join("")}</select></label>
   <label>Erinnerung zum Sichern<select id="lr">${[[0,"aus"],[15,"nach 15 min"],[30,"nach 30 min"],[60,"nach 60 min"],[90,"nach 90 min"],[120,"nach 120 min"]].map(([v,t])=>`<option value="${v}" ${v===remindMin()?"selected":""}>${t}</option>`).join("")}</select></label>
  </div>
  <p class="note" style="margin:0">Die Sperre greift, wenn in der eingestellten Zeit die Maus nicht bewegt, nicht geklickt, getippt oder gescrollt wurde. „Sperren“ links (oder Strg+L bzw. ⌘+L) sperrt jederzeit sofort.</p>
  <div id="biorow" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:12px"><span style="display:flex;flex-direction:column;gap:2px"><b style="font-weight:600">Entsperren mit ${bioLabel()}</b><span class="note" id="biost">${bioData()?"auf diesem Gerät eingerichtet":"wird geprüft …"}</span></span><button class="btn" id="biob">${bioData()?"Verwalten":"Einrichten"}</button></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="lx">Abbrechen</button><button class="btn pri" id="lok">Speichern</button></div>`,d=>{
    const sync=()=>{d.querySelector("#lm").disabled=d.querySelector("#lo").value==="0"};sync();d.querySelector("#lo").onchange=sync;
    d.querySelector("#biob").onclick=()=>{if(DEMO)return toast("In der Demo nicht verfügbar");d.close();openBio()};
    if(!bioData())bioAvailable().then(ok=>{const st=d.querySelector("#biost");if(!st)return;if(DEMO){st.textContent="in der Demo nicht verfügbar";return}
      if(!ok){st.textContent=window.PublicKeyCredential?"Gerät meldet keine Biometrie – Einrichten trotzdem möglich, sonst siehe Diagnose":"in diesem Browser nicht verfügbar";d.querySelector("#biob").disabled=!window.PublicKeyCredential}else st.textContent="Gesicht oder Fingerabdruck statt Passwort"});
    d.querySelector("#lx").onclick=()=>d.close();
    d.querySelector("#lok").onclick=()=>{DB.lock={on:d.querySelector("#lo").value==="1",min:+d.querySelector("#lm").value};
      Y().name=d.querySelector("#ly").value.trim()||Y().name;DB.teacher=d.querySelector("#lt").value.trim();DB.remind=+d.querySelector("#lr").value;const rk=d.querySelector("#rk").value;DB.risk={on:rk!=="off",noten:rk==="off"?riskCfg().noten:+rk,np:+d.querySelector("#rkn").value};save();bumpLock();d.close();render();
      toast(DB.lock.on?`Sperre nach ${DB.lock.min} min`:"Automatische Sperre aus")};
  });
}

function nextName(n){return n.replace(/(\d{4})\/(\d{2})/,(m,a,b)=>`${+a+1}/${String(+b+1).padStart(2,"0")}`)}
function promote(n){const b=n.match(/^(\d+BF[A-Z]*)(\d)([\/-]\d+)?$/i);if(b)return b[1]+(+b[2]+1)+(b[3]||"");const k=n.match(/^(\d*BK)(\d)(.*)$/i);if(k)return k[1]+(+k[2]+1)+k[3];return n.replace(/^([A-Za-z]*?)(\d+)(?=\D|$)/,(m,p,d)=>p+(+d+1))}
const isFinal=n=>/^3BF[A-Z]*3/i.test(n)||/^JG2/i.test(n);
const isFirstYear=n=>/^3BF[A-Z]*1/i.test(n)||/^[A-Z]G1$/i.test(n);
const toKurs=(oldName,newName,set)=>/^[A-Z]G2$/i.test(newName)&&!/^JG/i.test(oldName)&&set.system!=="NP";
function openNewYear(){
  const prev=Y();
  const def=c=>isFinal(c.name)?"nein":isFirstYear(c.name)?"beides":"weiter";
  const sel=(cls,opts,v)=>`<select class="${cls}" style="border:1px solid var(--line2);border-radius:3px;padding:4px 5px;background:var(--inp);color:var(--ink);font-size:12.5px">${opts.map(([a,b])=>`<option value="${a}" ${a===v?"selected":""}>${b}</option>`).join("")}</select>`;
  const inp=(cls,v)=>`<input type="text" class="${cls}" value="${esc(v)}" style="border:1px solid var(--line2);border-radius:3px;padding:4px 6px;background:var(--inp);color:var(--ink);width:96px;font-size:12.5px">`;
  dialog(`<h2>Neues Schuljahr anlegen</h2>
  <div class="grid2"><label>Bezeichnung<input type="text" id="yn" value="${esc(nextName(prev.name))}"></label>
  <label>Bisheriges Schuljahr ${esc(prev.name)}<select id="yl"><option value="1">archivieren (nur lesen)</option><option value="0">bearbeitbar lassen</option></select></label></div>
  <div class="rubric">Was passiert mit den Klassen?</div>
  <p class="note" style="margin:0;line-height:1.5"><b>Weiterführen</b>: mit allen Schüler:innen, z. B. 10a → 11a. <b>Leer behalten</b>: gleiche Klasse und Einstellungen, ohne Schüler:innen – für den neuen Jahrgang. <b>Beides</b>: weiterführen und die leere Ausgangsklasse behalten. Noten bleiben immer im alten Schuljahr.</p>
  <div class="prev" style="max-height:420px"><table style="width:100%"><thead><tr><th style="text-align:left">bisher</th><th style="text-align:left">Übernahme</th><th style="text-align:left">weitergeführt als · Notensystem · Ausgabe</th><th style="text-align:left">leere Klasse</th><th style="text-align:left">Leistungen im Schuljahr</th></tr></thead><tbody>
  ${prev.classes.map(c=>{const nn=promote(c.name),k=toKurs(c.name,nn,c.set);return `<tr data-c="${c.id}"><td><b style="font-weight:600">${esc(c.name)}</b> <span class="note">${esc(c.fach)} · ${c.students.length} SuS</span></td>
   <td>${sel("yo",[["weiter","Weiterführen"],["leer","Leer behalten"],["beides","Beides"],["nein","Nicht übernehmen"]],def(c))}</td>
   <td class="yw" style="white-space:nowrap">${inp("yr",nn)} ${sel("ysy",[["Noten","Viertelnoten"],["Dezimal","Dezimalnoten"],["NP","Notenpunkte"]],k?"NP":c.set.system)} ${sel("yau",[["Jahresschnitt","Jahresschnitt"],["Halbjahre","Halbjahre"]],k?"Halbjahre":c.set.ausgabe)}${k?` <span class="note" style="color:var(--hon)">Kursstufe</span>`:""}</td>
   <td class="ye">${inp("yei",c.name)}</td>
   <td class="yc" style="white-space:nowrap">${(()=>{const a=nKAh(c.set,1)+nKAh(c.set,2),m=nMh(c.set,1)+nMh(c.set,2),eh=(x,y)=>x>y?"1":y>x?"2":"";
     const n=(cls,v,mx)=>sel(cls,[...Array(mx+1).keys()].map(x=>[String(x),String(x)]),String(v)),hh=(cls,v)=>sel(cls,[["","+1 in …?"],["1","+1 im 1. HJ"],["2","+1 im 2. HJ"]],v);
     return `KA ${n("yka",a,8)} <span class="yxa">${hh("ykah",eh(nKAh(c.set,1),nKAh(c.set,2)))}</span> · mdl. ${n("ymd",m,10)} <span class="yxm">${hh("ymdh",eh(nMh(c.set,1),nMh(c.set,2)))}</span>`})()}</td></tr>`}).join("")}
  </tbody></table></div>
  <p class="note" id="ysum" style="margin:0"></p>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="yx">Abbrechen</button><button class="btn pri" id="yok">Schuljahr anlegen</button></div>`,d=>{
    const sync=()=>{let w=0,e=0,s=0;d.querySelectorAll("tr[data-c]").forEach(tr=>{const o=tr.querySelector(".yo").value,c=prev.classes.find(x=>x.id===tr.dataset.c);
      const W=o==="weiter"||o==="beides",E=o==="leer"||o==="beides";
      tr.querySelector(".yw").style.opacity=W?1:.35;tr.querySelectorAll(".yw input,.yw select").forEach(x=>x.disabled=!W);
      tr.querySelector(".ye").style.opacity=E?1:.35;tr.querySelector(".yei").disabled=!E;if(W){w++;s+=c.students.length}if(E)e++;
      tr.querySelector(".yc").style.opacity=W||E?1:.35;tr.querySelector(".yxa").style.display=+tr.querySelector(".yka").value%2?"":"none";tr.querySelector(".yxm").style.display=+tr.querySelector(".ymd").value%2?"":"none"});
      d.querySelector("#ysum").textContent=`${w} Klasse${w===1?"":"n"} weitergeführt (${s} Schüler:innen) · ${e} leere Klasse${e===1?"":"n"} für neue Jahrgänge`};
    d.querySelectorAll(".yo,.yka,.ymd").forEach(s=>s.onchange=sync);
    d.querySelectorAll(".yr").forEach(i=>i.oninput=()=>{const tr=i.closest("tr"),c=prev.classes.find(x=>x.id===tr.dataset.c);if(toKurs(c.name,i.value.trim(),c.set)){tr.querySelector(".ysy").value="NP";tr.querySelector(".yau").value="Halbjahre"}});
    sync();
    d.querySelector("#yx").onclick=()=>d.close();
    d.querySelector("#yok").onclick=()=>{
      const name=d.querySelector("#yn").value.trim();if(!name){alert("Bitte eine Bezeichnung eingeben.");return}
      if(DB.years.some(y=>y.name===name)){alert("Dieses Schuljahr gibt es schon.");return}
      const cont=[],empty=[],names=new Set();let dup=null,oddMiss=null;
      d.querySelectorAll("tr[data-c]").forEach(tr=>{const o=tr.querySelector(".yo").value,c0=prev.classes.find(x=>x.id===tr.dataset.c);
        const cnt={};for(const [sc,hc,a,b] of [[".yka",".ykah","nKA1","nKA2"],[".ymd",".ymdh","nM1","nM2"]]){const n=+tr.querySelector(sc).value,h=tr.querySelector(hc).value;
          if(n%2&&!h&&o!=="nein")oddMiss=oddMiss||tr.querySelector(hc);cnt[a]=Math.floor(n/2)+(n%2&&h==="1"?1:0);cnt[b]=Math.floor(n/2)+(n%2&&h==="2"?1:0)}
        cnt.nKA=Math.max(cnt.nKA1,cnt.nKA2);cnt.nM=Math.max(cnt.nM1,cnt.nM2);const c={...c0,set:{...c0.set,...cnt}};
        if(o==="weiter"||o==="beides"){const nm=tr.querySelector(".yr").value.trim()||promote(c.name);if(names.has(nm))dup=nm;names.add(nm);
          const k=newClass(nm,c.fach,{...c.set,system:tr.querySelector(".ysy").value,ausgabe:tr.querySelector(".yau").value});k.students=c.students.map(st=>newStudent(st.n,st.v));cont.push(k)}
        if(o==="leer"||o==="beides"){const nm=tr.querySelector(".yei").value.trim()||c.name;if(names.has(nm))dup=nm;names.add(nm);empty.push(newClass(nm,c.fach,{...c.set}))}});
      if(oddMiss){oddMiss.focus();alert("Bei einer ungeraden Zahl bitte wählen, in welches Halbjahr die zusätzliche Leistung kommt (+1 in …).");return}
      if(dup){alert(`Der Klassenname „${dup}“ kommt doppelt vor. Bitte einen Namen anpassen.`);return}
      const classes=[...empty,...cont].sort((a,b)=>a.name.localeCompare(b.name,"de",{numeric:true}));
      if(d.querySelector("#yl").value==="1")prev.locked=true;
      const y={id:uid(),name,classes,locked:false};DB.years.push(y);DB.cur=y.id;view.cls=classes[0]?.id;view.kid=null;save();d.close();render();
      toast(`Schuljahr ${name}: ${cont.length} weitergeführt, ${empty.length} leer`);
    };
  });
}
