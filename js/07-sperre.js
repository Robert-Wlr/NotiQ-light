"use strict";
/* ================== Sperre ================== */
let OB=null; // Onboarding-Schritt beim ersten Start: null = Auswahl, "neu", "verbinden"
function renderLock(){
  applyTheme();
  const exists=!!ls.get(STORE);
  if(!exists&&OB!=="neu")return renderOnboard();
  $("#root").innerHTML=`<div class="lock"><div class="lockcard"><div class="topline"></div><div class="in">
  <div class="logo" style="padding:0">${wordmark(30)}</div>
  <div class="rubric">${exists?"Entsperren":"Neues Notenbuch anlegen"}</div>
  <p style="margin:0;color:var(--mut);font-size:13px;line-height:1.5">${exists?"Deine Daten liegen verschlüsselt auf diesem Gerät. Gib dein Passwort ein.":"Lege ein Passwort fest. Damit werden alle Daten auf diesem Gerät verschlüsselt. <b>Ohne Passwort gibt es keinen Zugang</b> – bewahre es sicher auf."}</p>
  <input id="pw" type="password" placeholder="Passwort" autocomplete="${exists?"current-password":"new-password"}">
  ${exists?"":`<input id="pw2" type="password" placeholder="Passwort wiederholen" autocomplete="new-password">`}
  <div class="err" id="perr"></div>
  <button class="btn pri" id="go" style="justify-content:center;padding:10px">${exists?"Entsperren":"Einrichten"}</button>
  ${exists&&bioData()?`<button class="btn" id="bioGo" style="justify-content:center;padding:10px;border-color:var(--pet);color:var(--pet);font-weight:600">${I.face}Mit ${bioLabel()} entsperren</button>`:""}
  ${exists?`<details class="lother"><summary>Anderes Notenbuch laden</summary>
    <div class="lotherin"><p class="note" style="margin:0">Ersetzt den Stand auf diesem Gerät durch ein anderes Notenbuch.</p>
    ${obCard("obCloud",I.cloud,"Cloud-Datei einbinden",fsSupported()?"Die .notiq-Datei im OneDrive-, Google-Drive- oder Dropbox-Ordner.":"Geht in diesem Browser nicht (z. B. iPad, Safari) – nimm „Sicherung einlesen“.",false,!fsSupported())}
    ${obCard("obFile",I.exp,"Sicherung einlesen","Eine .notiq-Datei, z. B. aus Dateien, Downloads oder OneDrive.")}${cloudCards()}</div></details>
  <div class="lfoot"><button class="btn ghost" id="demoGo">Demo ansehen</button><a data-about href="${CFG.ueberSeite}" class="btn ghost">Was ist ${NAME}?</a>
    <span class="lrm"><button class="btn ghost" id="reset">Von diesem Gerät entfernen</button><span class="linfo" tabindex="0" title="Löscht ${NAME} nur auf diesem Gerät. Cloud-Datei, Sicherungen und andere Geräte bleiben unberührt.">i</span></span></div>`
  :`<button class="btn ghost" id="obBack" style="padding-left:0;color:var(--mut)">← zurück zur Auswahl</button>`}
  <div class="err" id="oberr"></div>
  </div></div></div>`;
  const go=async()=>{
    const pw=$("#pw").value;
    if(!crypto?.subtle){$("#perr").textContent="Verschlüsselung nicht verfügbar – die App braucht https.";return}
    if(exists){
      try{const r=await decryptStr(ls.get(STORE),pw);DB=r.obj;KEY=r.key;SALT=r.salt;start()}catch(e){$("#perr").textContent="Passwort falsch."}
    }else{
      if(pw.length<8){$("#perr").textContent="Bitte mindestens 8 Zeichen.";return}
      if(pw!==$("#pw2").value){$("#perr").textContent="Die Passwörter stimmen nicht überein.";return}
      SALT=crypto.getRandomValues(new Uint8Array(16));KEY=await deriveKey(pw,SALT);DB=initialDB();save();start();
    }
  };
  $("#go").onclick=go;$("#pw").onkeydown=e=>{if(e.key==="Enter")go()};
  const bg=$("#bioGo");if(bg)bg.onclick=async()=>{$("#perr").textContent="";let pw;
    try{pw=await bioUnlock()}catch(e){$("#perr").textContent=bioErr(e);return}
    try{const r=await decryptStr(ls.get(STORE),pw);DB=r.obj;KEY=r.key;SALT=r.salt;start()}
    catch(e){ls.del(BIO);$("#perr").textContent="Das Passwort hat sich geändert – bitte einmal mit Passwort entsperren und die Biometrie neu einrichten.";bg.remove()}};
  const p2=$("#pw2");if(p2)p2.onkeydown=e=>{if(e.key==="Enter")go()};
  const replaceOk=()=>askYesNo("Anderes Notenbuch laden?","Der Stand auf <b>diesem Gerät</b> wird durch das geladene Notenbuch ersetzt. Deine Cloud-Datei und Sicherungen bleiben unverändert.","Ja, laden",false);
  if($("#obFile"))$("#obFile").onclick=async()=>{if(!(await replaceOk()))return;openBackup(true)};
  document.querySelectorAll("[data-cl]").forEach(b=>b.onclick=async()=>{if(!PROV[b.dataset.cl].key()){$("#oberr").textContent="Noch nicht eingerichtet – App-Schlüssel fehlt in config.js.";return}if(!(await replaceOk()))return;cloudLogin(b.dataset.cl,"open")});
  if($("#obCloud"))$("#obCloud").onclick=async()=>{if(!fsSupported()){$("#oberr").textContent="Dieser Browser kann keine Datei dauerhaft einbinden. Bitte „Sicherung einlesen“ verwenden.";return}if(!(await replaceOk()))return;obCloudConnect()};
  if($("#demoGo"))$("#demoGo").onclick=startDemo;
  if($("#obBack"))$("#obBack").onclick=()=>{OB=null;renderLock()};
  const rs=$("#reset");if(rs)rs.onclick=removeFromDevice;
  const li=document.querySelector(".linfo");if(li)li.onclick=()=>toast(li.title);
  if(!bioData())$("#pw").focus();
}
const obCard=(id,ic,t,d,pri,off)=>`<button class="obc${pri?" pri":""}${off?" off":""}" id="${id}" ${off?'aria-disabled="true"':""}><span class="obi">${ic}</span><span><b>${t}</b><small>${d}</small></span><span class="obarr">›</span></button>`;
/* „Von diesem Gerät entfernen“ – löscht nur den lokalen Stand */
async function removeFromDevice(){
  const last=+ls.get(`${KENNUNG}.lastBackup`)||0,hasCloud=!!(await idbGet("main").catch(()=>null)),recent=last&&Date.now()-last<24*3600*1000;
  const warn=!hasCloud&&!recent?`<div style="background:var(--hon-l);border-left:3px solid var(--hon-b);padding:8px 12px;margin-top:10px;color:var(--ink)"><b>Achtung:</b> Auf diesem Gerät ist keine Cloud-Datei verbunden${last?` und die letzte Sicherung ist vom ${new Date(last).toLocaleDateString("de-DE")}`:" und es gibt keine Sicherung"}. Entsperre lieber erst und speichere eine Sicherung.</div>`:"";
  const ok=await askYesNo("Von diesem Gerät entfernen?",`<b>Was passiert:</b> ${NAME} löscht das verschlüsselte Notenbuch, die Biometrie-Entsperrung und die Verbindung zur Cloud-Datei <b>nur auf diesem Gerät</b>.<br><b>Was bleibt:</b> deine Cloud-Datei, alle Sicherungsdateien und ${NAME} auf anderen Geräten. Mit Passwort kannst du alles wieder einbinden.${warn}`,"Ja, von diesem Gerät entfernen",true);
  if(!ok)return;
  ls.del(STORE);ls.del(BIO);ls.del(`${KENNUNG}.savedAt`);ls.del(`${KENNUNG}.lastBackup`);ls.del(CK);C.st=null;try{await idbSet("main",null)}catch(e){}
  FS.h=null;FS.perm=false;FS.name="";OB=null;renderLock();toast(`${NAME} wurde von diesem Gerät entfernt`)}
/* Cloud-Datei einbinden (Erststart oder „Anderes Notenbuch laden“) */
async function obCloudConnect(){
  const err=t=>{const e=$("#oberr");if(e)e.textContent=t;else toast(t)};
  let h;try{[h]=await showOpenFilePicker({types:[{description:`${NAME}-Daten`,accept:{"application/json":[".notiq",".json"]}}]})}catch(e){return}
  try{if((await h.requestPermission({mode:"readwrite"}))!=="granted"){err(`Ohne Schreibzugriff kann ${NAME} nicht in die Datei speichern.`);return}}catch(e){}
  const txt=await (await h.getFile()).text();
  if(!isNotiqFile(txt)){err(`„${h.name}“ ist keine ${NAME}-Datei.`);return}
  if(isFremd(txt)){err("Diese Datei stammt aus NotiQ. Bitte über „Sicherung einlesen“ öffnen – das Original bleibt dabei unverändert.");return}
  dialog(`<h2>Passwort für „${esc(h.name)}“</h2><p style="margin:0;color:var(--mut)">Das Passwort, mit dem du ${NAME} auf dem anderen Gerät nutzt.</p><input type="password" id="cpw" autocomplete="current-password" style="border:1px solid var(--line2);border-radius:4px;padding:9px;background:var(--inp);color:var(--ink)"><div class="err" id="cpe"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="cpx">Abbrechen</button><button class="btn pri" id="cpo">Verbinden</button></div>`,d=>{d.classList.add("narrow");
    const go=async()=>{try{const r=await decryptStr(txt,d.querySelector("#cpw").value);DB=r.obj;KEY=r.key;SALT=r.salt;ls.set(STORE,txt);ls.del(BIO);
      FS.h=h;FS.name=h.name;FS.perm=true;FS.last=new Date();await idbSet("main",h);markBackup();d.close();start();toast(`Verbunden mit „${h.name}“ – ${NAME} speichert ab jetzt automatisch dort hinein`)}
      catch(e){d.querySelector("#cpe").textContent="Passwort falsch."}};
    d.querySelector("#cpx").onclick=()=>d.close();d.querySelector("#cpo").onclick=go;d.querySelector("#cpw").onkeydown=e=>{if(e.key==="Enter")go()};setTimeout(()=>d.querySelector("#cpw").focus(),50)})}
function renderOnboard(){
  const fsOk=fsSupported();
  $("#root").innerHTML=`<div class="lock"><div class="lockcard"><div class="topline"></div><div class="in">
  <div class="logo" style="padding:0">${wordmark(30)}</div>
  <div class="obgrp"><div class="rubric">Neu hier</div>
   ${obCard("obNew",I.plus,"Neues Notenbuch anlegen","Passwort festlegen, Klassen anlegen, loslegen.",true)}
   <button class="btn ghost obsmall" id="obDemo">Erst mal ansehen – Demo mit Musterdaten ›</button></div>
  <div class="obgrp"><div class="rubric">Schon in Benutzung</div>
   ${obCard("obCloud",I.cloud,"Cloud-Datei einbinden",fsOk?`Die .notiq-Datei in deinem OneDrive-, Google-Drive- oder Dropbox-Ordner. ${NAME} speichert ab jetzt automatisch hinein.`:"Geht in diesem Browser nicht (z. B. iPad, iPhone, Safari, Firefox). Nimm „Sicherung einlesen“ – über Dateien kommst du auch an OneDrive.",false,!fsOk)}
   ${cloudCards()}
   ${obCard("obFile",I.exp,"Sicherung einlesen","Eine .notiq-Sicherung einmalig öffnen, z. B. aus Dateien, Downloads oder OneDrive.")}
   <div class="err" id="oberr"></div></div>
  <p class="note" style="margin:0;text-align:center"><a data-about href="${CFG.ueberSeite}" style="color:var(--pet);font-weight:600">Was ist ${NAME}?</a></p>
  </div></div></div>`;
  const q=x=>document.querySelector(x);
  q("#obNew").onclick=()=>{OB="neu";renderLock()};
  q("#obDemo").onclick=startDemo;
  q("#obFile").onclick=()=>openBackup(true);
  document.querySelectorAll("[data-cl]").forEach(b=>b.onclick=()=>{if(!PROV[b.dataset.cl].key()){q("#oberr").textContent="Noch nicht eingerichtet – App-Schlüssel fehlt in config.js.";return}cloudLogin(b.dataset.cl,"open")});
  q("#obCloud").onclick=()=>{if(!fsOk){q("#oberr").textContent="Dieser Browser kann keine Datei dauerhaft einbinden. Bitte „Sicherung einlesen“ verwenden.";return}obCloudConnect()};
}
/* Korrektur-Timer beim Sperren: aktives Sperren hält ihn sofort an; bei automatischer Sperre läuft er weiter,
   wird aber angehalten, wenn die Sperre mindestens 2 Stunden dauert – die gesperrte Zeit zählt dann nicht. */
const TLOCK_MAX=2*3600*1000;
/* Sperren (von Hand oder automatisch): Timer läuft weiter; ab 2 Stunden Sperre wird er angehalten. Abmelden: Timer-Sitzung endet. */
function timerOnLock(mode){const t=DB&&DB.timer;if(!t)return;
  if(mode==="logout"){t.cur=null;t.on=false;delete t.lockedAt;delete t.pausedByLock;return}
  if(!t.cur||!t.cur.run)return;
  t.lockedAt=mode==="auto"?Math.min(Date.now(),lastAct+lockCfg().min*60000):Date.now()}
function timerOnUnlock(){const t=DB&&DB.timer;if(!t)return;
  if(t.lockedAt&&t.cur&&t.cur.run&&Date.now()-t.lockedAt>=TLOCK_MAX){t.cur.acc=t.cur.acc+Math.max(0,(t.lockedAt-t.cur.start)/1000);t.cur.run=false;t.pausedByLock=true}
  delete t.lockedAt;
  if(t.pausedByLock){delete t.pausedByLock;if(t.cur&&!t.cur.run)setTimeout(timerHint,400)}}
function timerHint(){const t=T();if(!BEREICH.timer||!t||!t.cur||t.cur.run||document.getElementById("thint"))return;
  const el=document.createElement("div");el.id="thint";el.className="ksync";el.style.borderTopColor="var(--pet)";
  el.innerHTML=`<div class="rubric">Korrektur-Timer</div><div>Timer wurde beim Sperren angehalten – fortsetzen?</div><div class="note">Stand: ${fmtMS(t.min*60-tNow())} übrig · Arbeit ${Math.min(t.total,t.done+1)} von ${t.total}</div>
  <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="thl">Später</button><button class="btn pri" id="thy">Fortsetzen</button></div>`;document.body.appendChild(el);
  el.querySelector("#thl").onclick=()=>el.remove();el.querySelector("#thy").onclick=()=>{el.remove();if(!T().on)openTimer();timerAct("resume")}}
function lock(auto){clearTimeout(saveT);if(DB&&!DEMO)timerOnLock(auto===true?"auto":auto==="logout"?"logout":"manual");if(KEY&&DB&&!DEMO){const k=KEY,sa=SALT,db=DB;encryptObj(db,k,sa).then(s=>{ls.set(STORE,s);if(typeof fileWrite==="function")fileWrite(s);if(typeof cloudPush==="function")cloudPush(s)})}
  document.querySelectorAll("dialog").forEach(d=>{try{d.close()}catch(e){}d.remove()});["ksync","thint","kremind","msheet"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});
  unmountTimer();KEY=null;DB=null;DEMO=false;renderLock()}
/* Sperre nach Nichtnutzung: jede Bewegung, jeder Klick, jedes Tippen oder Scrollen setzt die Zeit zurück */
let lastAct=Date.now();
function bumpLock(){lastAct=Date.now()}
function checkIdle(){if(!KEY||DEMO)return;const l=lockCfg();if(l.on&&Date.now()-lastAct>l.min*60000)lock(true)}
let _mv=0;["pointerdown","keydown","wheel","touchstart","scroll","input"].forEach(e=>addEventListener(e,()=>{if(KEY)lastAct=Date.now()},{capture:true,passive:true}));
addEventListener("pointermove",()=>{const n=Date.now();if(n-_mv>2000){_mv=n;if(KEY)lastAct=n}},{passive:true});
setInterval(checkIdle,15000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkIdle()});
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==="l"&&KEY){e.preventDefault();requestLock()}
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==="s"&&KEY){e.preventDefault();saveNow()}});
/* Abmelden: erst speichern, Timer beenden, Ansicht zurücksetzen, dann Sperrbildschirm */
async function logout(){
  if(DEMO){lock();return}
  const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);ls.set(`${KENNUNG}.savedAt`,String(Date.now()));
  if(FS.h){if(!FS.perm)await fileAllow();if(FS.perm){try{const w=await FS.h.createWritable();await w.write(s);await w.close();FS.last=new Date();markBackup()}catch(e){toast("Cloud-Datei konnte nicht gespeichert werden")}}}
  const last=+ls.get(`${KENNUNG}.lastBackup`)||0,changed=(+ls.get(`${KENNUNG}.savedAt`)||0)>last+3000;
  if(!(FS.h&&FS.perm)&&changed){
    const yes=await askYesNo("Sicherung herunterladen?","Seit der letzten Sicherung hast du etwas geändert. Auf diesem Gerät ist alles gespeichert – für ein anderes Gerät oder als Reserve lohnt sich eine Sicherungsdatei.","Sicherung speichern",false,"Ohne Sicherung abmelden");
    if(yes){download(new Blob([s],{type:"application/json"}),`${DATEI}_${new Date().toLocaleDateString("sv")}.notiq`);markBackup()}}
  view.mode="buch";view.kid=null;view.ksub=null;view.mopen=false;view.oneSid=null;view.cls=Y().classes[0]?.id;
  lock("logout");toast("Abgemeldet")}
/* Speichern: in die Cloud-Datei, sonst als Sicherungsdatei */
async function saveNow(){
  if(DEMO)return toast("In der Demo wird nichts gespeichert");
  if(!KEY)return;
  const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);ls.set(`${KENNUNG}.savedAt`,String(Date.now()));lastSaved=new Date();
  if(cloudOn()){clearTimeout(C.pushT);if(await cloudPushNow(s)){toast(`In ${cloudName()} gespeichert · ${hm(new Date())}`);return}if(C.err){toast(C.err);return}}
  if(FS.h){if(!FS.perm)await fileAllow();
    if(FS.perm){try{clearTimeout(fileT);const w=await FS.h.createWritable();await w.write(s);await w.close();FS.last=new Date();FS.err="";markBackup();renderStatus();toast("In Cloud-Datei gespeichert · "+hm(FS.last));return}
      catch(e){FS.err="Speichern in die Datei fehlgeschlagen";renderStatus();toast("Cloud-Datei nicht erreichbar – Sicherung wird heruntergeladen")}}}
  const name=`${DATEI}_${new Date().toLocaleDateString("sv")}.notiq`;download(new Blob([s],{type:"application/json"}),name);markBackup();renderStatus();if(!isIOS())toast("Sicherung gespeichert")}
