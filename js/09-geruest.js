"use strict";
/* ================== App-Gerüst ================== */
function migrate(){if(!DB.years){const y={id:uid(),name:DB.year||schuljahrHeute(),classes:DB.classes||[],locked:false};DB.years=[y];DB.cur=y.id;delete DB.classes;delete DB.year;DB.v=2}
  /* ältere Stände absichern: fehlende Felder bei Klassen und Schüler:innen ergänzen (Gewichtung und Tests bleiben, wie sie sind) */
  DB.years.forEach(y=>{(y.classes||[]).forEach(c=>{c.set=c.set||{};for(const k of ["system","ausgabe","gew","nKA","nM"])if(c.set[k]===undefined)c.set[k]=DEFAULT_SET[k];
    c.students=(c.students||[]).map(st=>({g:{},man:{},miss:{},notes:[],bem:"",...st,id:st.id||uid(),n:st.n??st.name??"",v:st.v??st.vorname??""}))});if(!y.korr)y.korr=[]});
  DB.years.forEach(y=>(y.korr||[]).forEach(kMigrate))}
const Y=()=>DB.years.find(y=>y.id===DB.cur)||DB.years[DB.years.length-1];
const RO=()=>!!Y().locked;
function start(){migrate();if(!DEMO&&!LIGHT)timerOnUnlock();applyTheme();bumpLock();loadRepoScales();if(!LIGHT){if(!ls.get(`${KENNUNG}.lastBackup`))markBackup();setTimeout(fileInit,0);setTimeout(()=>{if(typeof cloudAfterUnlock==="function")cloudAfterUnlock()},400)}setTimeout(mountTimer,0);if(!view.cls||!Y().classes.find(c=>c.id===view.cls))view.cls=Y().classes[0]?.id;render()}
const cur=()=>Y().classes.find(c=>c.id===view.cls);
function render(){
  if(!LIGHT&&!bereichAn(view.mode))view.mode="buch";
  const c=cur();
  const area={buch:"Notenbuch",mdl:"Mündlich",erst:"Korrektur",exp:"Export"}[view.mode]||"Notenbuch";
  $("#root").innerHTML=`<div class="app">
  <nav class="side" aria-label="Navigation">
    <div class="logo">${wordmark(22)}</div>
    ${LIGHT?`<div class="navs" style="display:flex;flex-direction:column;gap:2px">
      <button class="navbtn ${view.ksub!=="key"?"on":""}" id="lnk">${I.calc}Auswertungen</button>
      <button class="navbtn ${view.ksub==="key"?"on":""}" id="lnkey">${I.key}Notenschlüssel</button>
      <button class="navbtn" id="lntm">${I.clock}Korrektur-Timer</button></div>`:`
    <div class="navs" style="display:flex;flex-direction:column;gap:2px">
      <button class="navbtn ${view.mode==="buch"?"on":""}" data-mode="buch">${I.book}Notenbuch</button>
      <button class="navbtn ${view.mode==="mdl"?"on":""}" data-mode="mdl">${I.mic}Mündlich</button>
      <button class="navbtn ${view.mode==="erst"?"on":""}" data-mode="erst">${I.calc}Korrektur</button>
      <button class="navbtn ${view.mode==="exp"?"on":""}" data-mode="exp">${I.exp}Export</button>
    </div>`}
    ${DEMO||LIGHT?"":`<div class="lockrow"><button class="lockbtn" id="lockbtn" title="Sperren – ${BEREICH.timer?"Ansicht und Timer bleiben":"Ansicht bleibt"} (Strg+L / ⌘+L)">${I.lock}Sperren<kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?"⌘L":"Strg+L"}</kbd></button><button class="lockbtn lout" id="outbtn" title="Abmelden – speichert${BEREICH.timer?", beendet den Timer":""} und setzt die Ansicht zurück">${I.door}Abmelden</button></div>`}
    ${LIGHT?"":`<div class="clist" style="display:flex;flex-direction:column;gap:2px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 4px 6px 10px;width:100%"><span class="rubric">Klassen</span>
      <select id="ysel" aria-label="Schuljahr wählen" style="border:1px solid var(--line2);background:var(--bg);color:var(--ink);border-radius:3px;font-size:12px;padding:2px 4px">${yearOpts()}</select></div>
      ${Y().classes.map(k=>`<button class="cls ${k.id===view.cls&&(view.mode==="buch"||view.mode==="mdl")?"on":""}" data-cls="${k.id}">${esc(k.name)} ${esc(short(k.fach))}<span>${k.students.length||""}</span></button>`).join("")}
      <button class="cls" id="addcls" style="color:var(--mut);justify-content:flex-start;gap:6px">${I.plus} Klasse anlegen</button>
    </div>`}
    <div class="sfoot" id="status"></div>
  </nav>
  <main><div class="topline"></div>
  <div class="mtop"><b class="mtitle">${LIGHT?wordmark(17):area}</b>${(view.mode==="buch"||view.mode==="mdl")&&Y().classes.length?`<select id="mcls" aria-label="Klasse wählen">${Y().classes.map(k=>`<option value="${k.id}" ${k.id===view.cls?"selected":""}>${esc(k.name)} ${esc(short(k.fach)||k.fach)}</option>`).join("")}<option value="__add">+ Klasse anlegen …</option></select>`:`<span style="flex:1"></span>`}<button class="ib" id="mcog" aria-label="Einstellungen">${I.cog}</button></div>
  ${DEMO?`<div class="demobar"><span><b>Demo mit Musterdaten</b> · Alle Namen sind fiktiv, Änderungen werden nicht gespeichert.</span><span style="display:flex;gap:8px"><a class="btn" data-about href="${CFG.ueberSeite}" style="text-decoration:none;color:var(--ink)">Über ${NAME}</a><button class="btn pri" id="demoEnd">Eigenes Notenbuch einrichten</button></span></div>`:""}<div class="content ${view.mopen?"mopen":""}" id="content"></div></main>
  <nav class="mbar" aria-label="Navigation (mobil)">${LIGHT?`
    <button class="${view.ksub!=="key"?"on":""}" id="mlk">${I.calc}<span>Auswertungen</span></button>
    <button class="${view.ksub==="key"?"on":""}" id="mlkey">${I.key}<span>Schlüssel</span></button>
    <button id="mltm">${I.clock}<span>Timer</span></button>
    <button id="mmore">${I.more}<span>Mehr</span></button>`:`
    <button class="${view.mode==="buch"?"on":""}" data-mode="buch">${I.book}<span>Noten</span></button>
    <button class="${view.mode==="mdl"?"on":""}" data-mode="mdl">${I.mic}<span>Mündlich</span></button>
    <button class="${view.mode==="erst"?"on":""}" data-mode="erst">${I.calc}<span>Korrektur</span></button>
    <button id="mmore">${I.more}<span>Mehr</span></button>`}
  </nav></div>`;
  if(LIGHT){const go=(k)=>{view.mode="erst";view.ksub=k;if(!k)view.kid=null;render()},tm=()=>{openTimer();if(DB.timer)DB.timer.view=isMobile()?"mini":DB.timer.view;mountTimer()};
    ["#lnk","#mlk"].forEach(x=>{const b=$(x);if(b)b.onclick=()=>go(null)});["#lnkey","#mlkey"].forEach(x=>{const b=$(x);if(b)b.onclick=()=>go("key")});
    ["#lntm","#mltm"].forEach(x=>{const b=$(x);if(b)b.onclick=tm})}
  document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{view.mode=b.dataset.mode;render()});
  document.querySelectorAll("[data-cls]").forEach(b=>b.onclick=()=>{view.cls=b.dataset.cls;if(view.mode!=="mdl")view.mode="buch";render()});
  const de=$("#demoEnd");if(de)de.onclick=()=>{if(confirm("Demo beenden? Die Musterdaten werden verworfen."))lock()};
  const lb=$("#lockbtn");if(lb)lb.onclick=()=>requestLock();
  const ob=$("#outbtn");if(ob)ob.onclick=()=>logout();
  if($("#addcls"))$("#addcls").onclick=()=>{if(RO())return toast("Archiviertes Schuljahr – erst Bearbeitung freigeben");openSettings(null)};
  if($("#ysel"))$("#ysel").onchange=e=>yearChange(e.target);
  const mc=$("#mcls");if(mc)mc.onchange=()=>{if(mc.value==="__add"){mc.value=view.cls;if(RO())return toast("Archiviertes Schuljahr – erst Bearbeitung freigeben");openSettings(null);return}view.cls=mc.value;render()};
  $("#mcog").onclick=()=>{if(view.mode==="buch"&&c){if(RO())return toast("Archiv – erst Bearbeitung freigeben");openSettings(c)}else if(view.mode==="erst"&&view.kid){const L=KL().find(k=>k.id===view.kid);if(L&&!RO())return openKSettings(L);openAppSettings()}else openAppSettings()};
  $("#mmore").onclick=openMore;
  renderStatus();
  if(view.mode!=="erst"){const ks=document.getElementById("ksync");if(ks)ks.remove()}
  if(view.mode==="erst")renderErst();else if(view.mode==="exp")renderExport();else if(c&&view.mode==="mdl")renderOral(c);else if(c)renderBook(c);
  else $("#content").innerHTML=`<div class="empty" style="margin-top:18px"><b>Noch keine Klasse in ${esc(Y().name)}.</b><button class="btn pri" id="nc0">${I.plus}Klasse anlegen</button></div>`,$("#nc0").onclick=()=>openSettings(null);
}
const yearOpts=()=>DB.years.map(y=>`<option value="${y.id}" ${y.id===DB.cur?"selected":""}>${esc(y.name)}${y.locked?" · Archiv":""}</option>`).join("")+`<option value="__new">+ Neues Schuljahr …</option>`;
function yearChange(sel){const v=sel.value;if(v==="__new"){sel.value=DB.cur;openNewYear();return}DB.cur=v;view.cls=Y().classes[0]?.id;view.kid=null;save();render()}
const isMobile=()=>matchMedia("(max-width:820px)").matches;
/* „Mehr“ auf dem Handy: alles, was am Laptop in der Seitenleiste steht */
function openMore(){
  const ex=document.getElementById("msheet");if(ex){ex.remove();return}
  const el=document.createElement("div");el.id="msheet";el.className="msheet";
  el.innerHTML=`<div class="msbg"></div><div class="mspan" role="dialog" aria-label="Mehr">
   <div class="msrow" style="justify-content:space-between"><span class="rubric">Mehr</span><button class="ib" id="msx" aria-label="Schließen">✕</button></div>
   ${DEMO||LIGHT?"":`<button class="msi" id="msl">${I.lock}<span><b>Sperren</b><small>${BEREICH.timer?"Ansicht und Timer bleiben":"Ansicht bleibt"}</small></span></button>
   <button class="msi" id="mso">${I.door}<span><b>Abmelden</b><small>${BEREICH.timer?"speichert, beendet Timer":"speichert zuerst"}</small></span></button>
   <button class="msi" id="mss">${I.disk}<span><b>Speichern</b><small>${FS.h?"in die Cloud-Datei":"Sicherungsdatei sichern"}</small></span></button>`}
   ${LIGHT?"":`<button class="msi" id="msb">${I.cloud}<span><b>Sicherung</b><small>${esc(bkText())}</small></span></button>
   <label class="msi">${I.cal}<span><b>Schuljahr</b><select id="msy">${yearOpts()}</select></span></label>`}
   <button class="msi" id="mst">${I.moon}<span><b>Hell / Dunkel</b><small>${({auto:"automatisch",light:"hell",dark:"dunkel"})[DB.theme||"auto"]}</small></span></button>
   <button class="msi" id="msa">${I.cog}<span><b>${LIGHT?"Einstellungen":"App-Einstellungen"}</b><small>${LIGHT?"Name oder Kürzel auf Ausdrucken":"Sperre, Erinnerung, Biometrie"}</small></span></button>
   ${LIGHT?"":`<button class="msi" id="msx2">${I.exp}<span><b>Export</b><small>mehrere Klassen drucken oder als Excel</small></span></button>`}
   <button class="msi" id="mstm">${I.clock}<span><b>Korrektur-Timer</b><small>${DB.timer&&DB.timer.on?"geöffnet":"öffnen"}</small></span></button>
   <a class="msi" data-about href="${CFG.ueberSeite}">${I.info}<span><b>Über ${NAME}</b><small>Funktionen und Datenschutz</small></span></a>
   ${DEMO?`<button class="msi" id="msd">${I.lock}<span><b>Demo beenden</b><small>Musterdaten verwerfen</small></span></button>`:""}</div>`;
  document.body.appendChild(el);const q=x=>el.querySelector(x),close=()=>el.remove();
  q(".msbg").onclick=close;q("#msx").onclick=close;
  if(q("#msl"))q("#msl").onclick=()=>{close();requestLock()};
  if(q("#mso"))q("#mso").onclick=()=>{close();logout()};
  if(q("#mss"))q("#mss").onclick=()=>{close();saveNow()};
  if(q("#msb"))q("#msb").onclick=()=>{close();openBackup(false)};
  if(q("#msy"))q("#msy").onchange=e=>{close();yearChange(e.target)};
  q("#mst").onclick=()=>{toggleTheme();close()};
  q("#msa").onclick=()=>{close();openAppSettings()};
  if(q("#msx2"))q("#msx2").onclick=()=>{close();view.mode="exp";render()};
  q("#mstm").onclick=()=>{close();openTimer();if(DB.timer)DB.timer.view="mini";mountTimer()};
  if(q("#msd"))q("#msd").onclick=()=>{close();if(confirm("Demo beenden? Die Musterdaten werden verworfen."))lock()};
}
function toggleTheme(){const order=["auto","light","dark"];DB.theme=order[(order.indexOf(DB.theme||"auto")+1)%3];ls.set(`${KENNUNG}.theme`,DB.theme);applyTheme();save();toast("Darstellung: "+({auto:"automatisch",light:"hell",dark:"dunkel"}[DB.theme]))}
const hm=d=>d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
const bkText=()=>DEMO?"in der Demo nicht verfügbar":FS.h?(FS.perm?(FS.err||`Cloud-Datei ${FS.last?"gespeichert "+hm(FS.last):"verbunden"}`):"Cloud-Datei: Zugriff erlauben"):`lokal gespeichert${lastSaved?" "+hm(lastSaved):""} · keine Cloud-Datei`;
const short=f=>CFG.fachkuerzel[f]??f;
function renderStatus(){
  const el=$("#status");if(!el)return;
  const l=lockCfg(),bio=bioData();
  const icons=`<span class="sic"><a class="ib" data-about href="${CFG.ueberSeite}" aria-label="Über ${NAME}" title="Über ${NAME}">${I.info}</a><button class="ib" id="th" aria-label="Hell/Dunkel umschalten" title="Hell/Dunkel">${I.moon}</button><button class="ib" id="as" aria-label="App-Einstellungen" title="App-Einstellungen">${I.cog}</button></span>`;
  if(LIGHT){el.innerHTML=`<div class="srow"><span class="note">${NAME}</span>${icons}</div>`;$("#as").onclick=openAppSettings;$("#th").onclick=toggleTheme;return}
  el.innerHTML=DEMO?`<div class="bkcard"><span class="rubric">Demo</span><span>Nichts wird gespeichert.</span><button class="btn" id="lk" style="margin-top:4px;justify-content:center;font-size:12px;padding:5px 8px">Demo beenden</button></div><div class="srow"><span></span>${icons}</div>`
  :`<div class="bkcard" id="bkc" role="button" tabindex="0" title="Sicherung öffnen">
    <span style="display:flex;justify-content:space-between;align-items:center"><span class="rubric">Sicherung</span><span class="bkmore">…</span></span>
    ${FS.h?(FS.perm?`<span class="bks" style="color:${FS.err?"var(--red)":"var(--pet)"}">${I.cloud}${esc(FS.err||("Cloud-Datei "+(FS.last?"· "+hm(FS.last):"verbunden")))}</span>`
      :`<span class="bks">${I.cloud}„${esc(FS.name)}“</span><button class="btn" id="fallow2" style="justify-content:center;font-size:12px;padding:5px 8px;background:var(--hon-l);border-color:var(--hon-b);color:var(--ink);font-weight:600">Zugriff erlauben</button>`)
      :cloudOn()?"":`<span class="bks">${I.cloud}keine Cloud-Datei</span>`}${cloudStatusHTML()}
    <span class="bks">${I.book}lokal${lastSaved?" · "+hm(lastSaved):" gespeichert"}</span>
    <button class="btn bksave" id="bksave" title="Speichern (Strg+S / ⌘+S)">${I.disk}Speichern<kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?"⌘S":"Strg+S"}</kbd></button>
  </div>
  <div class="srow"><span class="slock" title="${l.on?"Automatische Sperre nach "+l.min+" min ohne Nutzung":"Automatische Sperre aus"}${bio?" · "+esc(bioLabel()):""}">${I.lock}${l.on?l.min+" min":"aus"}${bio?" · "+(bioLabel().split(" ")[0]):""}</span>${icons}</div>`;
  const bs2=$("#bksave");if(bs2)bs2.onclick=e=>{e.stopPropagation();saveNow()};
  const bk=$("#bkc");if(bk){bk.onclick=e=>{if(e.target.closest("#fallow2")||e.target.closest("#bksave"))return;openBackup(false)};bk.onkeydown=e=>{if(e.key==="Enter")openBackup(false)}}
  if($("#fallow2"))$("#fallow2").onclick=fileAllow;cloudBindStatus();
  if($("#lk"))$("#lk").onclick=lock;
  if($("#as"))$("#as").onclick=openAppSettings;
  $("#th").onclick=toggleTheme;
}
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
