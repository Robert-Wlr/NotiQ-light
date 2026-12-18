"use strict";
/* ================== Sicherung ================== */
function openBackup(fromLock){
  dialog(`<h2>Sicherung</h2>
  ${fromLock?"":`<div class="rubric">Cloud-Konto · Computer, iPad und Handy</div>
  <div class="row" style="justify-content:space-between;align-items:center;gap:10px"><span class="note" style="flex:1;min-width:200px">${cloudOn()?`Verbunden mit <b>${cloudName()}</b> – jede Änderung wird dort verschlüsselt gespeichert.`:"Dropbox oder OneDrive direkt verbinden. Funktioniert auch auf iPad und Handy."}</span><button class="btn ${cloudOn()?"":"pri"}" id="cloudb">${I.cloud}${cloudOn()?"Cloud-Konto …":"Cloud-Konto verbinden …"}</button></div>`}
  ${fromLock?"":fsSupported()?`<div class="rubric">Cloud-Datei · automatisch speichern</div>
  <p style="margin:0;color:var(--mut);line-height:1.5">Verbinde einmal pro Gerät eine Datei in deinem OneDrive-, Google-Drive- oder Dropbox-Ordner. ${NAME} speichert jede Änderung verschlüsselt hinein, der Cloud-Ordner lädt sie hoch. Beim nächsten Start genügt ein Klick auf „Zugriff erlauben“.</p>
  ${FS.h?`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--pet-l);padding:10px 14px;border-left:3px solid var(--pet)"><span><b>Verbunden: ${esc(FS.name)}</b><br><span class="note">${FS.perm?(FS.last?"zuletzt gespeichert "+FS.last.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):"bereit"):"Zugriff in dieser Sitzung noch nicht erlaubt"}</span></span><span class="row" style="gap:6px">${FS.perm?`<button class="btn" id="fchk">Auf neueren Stand prüfen</button>`:`<button class="btn pri" id="fallow">Zugriff erlauben</button>`}<button class="btn" id="fdis">Trennen</button></span></div>`
  :`<div class="row"><button class="btn pri" id="fnew">${I.cloud}Neue Datei im Cloud-Ordner anlegen …</button><button class="btn" id="fold">Vorhandene Datei verbinden …</button></div>`}
  <div class="rubric">Sicherungsdatei</div>`:`<p class="note" style="margin:0;line-height:1.5">Dieser Browser kann keine Datei dauerhaft verbinden (z. B. Safari, Firefox, iPad/iPhone). Mit „Sicherung teilen“ legst du sie über „In Dateien sichern“ in OneDrive ab.</p>`}
  <p style="margin:0;color:var(--mut);line-height:1.5">Die Sicherungsdatei ist mit deinem Passwort verschlüsselt – in der Cloud ist sie ohne Passwort unlesbar.</p>
  <div class="row">${fromLock?"":`<button class="btn ${fsSupported()?"":"pri"}" id="bs">${I.exp}${fsSupported()?"Sicherung herunterladen":"Sicherung teilen / sichern"}</button>`}
  <label class="btn" style="flex-direction:row;color:var(--ink)">Sicherung öffnen …<input type="file" id="bf" hidden></label></div>
  <div id="bpw"></div><div class="err" id="be"></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="bx">Schließen</button></div>`,d=>{
    d.querySelector("#bx").onclick=()=>d.close();
    const cb=d.querySelector("#cloudb");if(cb)cb.onclick=()=>{if(DEMO)return toast("In der Demo nicht verfügbar");d.close();openCloud()};
    const bs=d.querySelector("#bs");if(bs)bs.onclick=async()=>{if(DEMO){toast("In der Demo gibt es keine Sicherung");return}if(!fsSupported())return shareBackup();const s=await encryptObj(DB,KEY,SALT);download(new Blob([s],{type:"application/json"}),`${DATEI}_${new Date().toLocaleDateString("sv")}.notiq`);markBackup()};
    const on=(id,f)=>{const b=d.querySelector(id);if(b)b.onclick=()=>{if(DEMO)return toast("In der Demo nicht verfügbar");d.close();f()}};
    on("#fnew",()=>fileConnect(false));on("#fold",()=>fileConnect(true));on("#fallow",fileAllow);on("#fchk",()=>fileCheckNewer(true));on("#fdis",fileDisconnect);
    d.querySelector("#bf").onchange=async e=>{const f=e.target.files[0];if(!f)return;const txt=await f.text();d.querySelector("#be").textContent="";
      const pd=!isNotiqFile(txt)&&plainDB(txt);
      if(pd){if(fromLock||!KEY){d.querySelector("#be").textContent="Diese Datei aus einer alten Version ist nicht verschlüsselt. Lege zuerst ein Notenbuch mit Passwort an (oder entsperre deins) und lies sie dann unter „Sicherung“ ein.";e.target.value="";return}
        const n=(pd.years?pd.years.reduce((a,y)=>a+(y.classes||[]).length,0):pd.classes.length);
        if(!(await askYesNo("Alte Daten übernehmen?",`„${esc(f.name)}“ enthält ${n} Klasse${n===1?"":"n"} aus einer älteren Version. Sie ersetzen den Stand in diesem Browser und werden mit deinem jetzigen Passwort verschlüsselt. Deine Vorlagen bleiben.`,"Ja, übernehmen",false)))return;
        const vorl=DB.vorl,teacher=DB.teacher;DB=JSON.parse(JSON.stringify(pd));if(!DB.vorl&&vorl)DB.vorl=vorl;if(!DB.teacher&&teacher)DB.teacher=teacher;migrate();save();d.close();start();toast("Alte Daten übernommen");return}
      if(!isNotiqFile(txt)){d.querySelector("#bpw").innerHTML="";d.querySelector("#be").textContent=`„${f.name}“ ist keine ${NAME}-Sicherung. Gesucht ist eine Datei wie ${DATEI}_2026-12-17.notiq (oder .json).`;e.target.value="";return}
      d.querySelector("#bpw").innerHTML=`<label>Passwort der Sicherung<input type="password" id="bp"></label><button class="btn pri" id="bo" style="margin-top:8px">Öffnen und übernehmen</button>`;
      d.querySelector("#bo").onclick=async()=>{try{const r=await decryptStr(txt,d.querySelector("#bp").value);
        if(!fromLock&&!confirm("Aktuelle Daten in diesem Browser durch die Sicherung ersetzen?"))return;
        const vorl=DB&&DB.vorl;DB=r.obj;if(!DB.vorl&&vorl)DB.vorl=vorl;KEY=r.key;SALT=r.salt;migrate();ls.set(STORE,await encryptObj(DB,KEY,SALT));d.close();start();toast("Sicherung geladen")}catch(err){d.querySelector("#be").textContent="Passwort falsch oder Datei beschädigt."}}};
  });
}

/* ================== Cloud-Datei (OneDrive/Google Drive/Dropbox-Ordner) über die Dateiverbindung des Browsers ================== */
const FS={h:null,perm:false,last:null,name:"",err:"",busy:false};
const fsSupported=()=>"showSaveFilePicker" in window&&"showOpenFilePicker" in window;
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open(`${KENNUNG}-fs`,1);r.onupgradeneeded=()=>r.result.createObjectStore("h");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(k){const db=await idb();return new Promise(res=>{const t=db.transaction("h").objectStore("h").get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>res(null)})}
async function idbSet(k,v){const db=await idb();return new Promise(res=>{const t=db.transaction("h","readwrite").objectStore("h");(v==null?t.delete(k):t.put(v,k)).onsuccess=()=>res()})}
const markBackup=()=>ls.set(`${KENNUNG}.lastBackup`,String(Date.now()));
/* Dateien aus NotiQ lassen sich einlesen, aber nicht dauerhaft verbinden: beim Speichern entstünde eine Datei, die NotiQ nicht mehr versteht */
const isFremd=txt=>{try{return JSON.parse(txt).app==="NotiQ"}catch(e){return false}};
/* verschlüsselte Sicherungen aus allen Versionen (NotiQ, NotiQ base, Notenwerk …) */
const isNotiqFile=txt=>{try{const o=JSON.parse(txt);return !!(o&&o.data&&o.salt&&o.iv)}catch(e){return false}};
/* unverschlüsselte Daten aus alten Versionen: Notenbuch-Stand mit years oder classes */
const plainDB=txt=>{try{const o=JSON.parse(txt);const d=o&&(o.years||o.classes)?o:o&&o.db&&(o.db.years||o.db.classes)?o.db:null;return d&&(Array.isArray(d.years)||Array.isArray(d.classes))?d:null}catch(e){return null}};
let fileT=null;
function fileWrite(str){if(!FS.h||!FS.perm||DEMO)return;clearTimeout(fileT);fileT=setTimeout(async()=>{try{const w=await FS.h.createWritable();await w.write(str);await w.close();FS.last=new Date();FS.err="";markBackup();renderStatus()}catch(e){FS.err="Speichern in die Datei fehlgeschlagen";FS.perm=false;renderStatus()}},1500)}
async function decryptWithKey(str){const o=JSON.parse(str);if(!SALT||o.salt!==b64(SALT))return null;
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(o.iv)},KEY,unb64(o.data));return JSON.parse(new TextDecoder().decode(pt))}
async function fileInit(){if(!fsSupported()||DEMO)return;try{const h=await idbGet("main");if(!h)return;FS.h=h;FS.name=h.name;
  FS.perm=(await h.queryPermission({mode:"readwrite"}))==="granted";renderStatus();render();if(FS.perm)fileCheckNewer(false)}catch(e){}}
async function fileAllow(){if(!FS.h)return;try{FS.perm=(await FS.h.requestPermission({mode:"readwrite"}))==="granted"}catch(e){FS.perm=false}
  renderStatus();render();if(FS.perm)fileCheckNewer(false);else toast("Zugriff nicht erlaubt")}
async function fileLoadText(txt){ // Stand aus der Datei übernehmen
  let obj=null;try{obj=await decryptWithKey(txt)}catch(e){obj=null}
  if(obj){DB=obj;ls.set(STORE,txt);start();toast("Stand aus der Cloud-Datei geladen");return true}
  return new Promise(res=>dialog(`<h2>Passwort der Cloud-Datei</h2><p style="margin:0;color:var(--mut)">Die Datei wurde auf einem anderen Gerät gespeichert. Gib das Passwort ein, mit dem sie verschlüsselt ist.</p><input type="password" id="fp" style="border:1px solid var(--line2);border-radius:4px;padding:8px;background:var(--inp);color:var(--ink)"><div class="err" id="fe"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="fx">Abbrechen</button><button class="btn pri" id="fo">Laden</button></div>`,d=>{d.classList.add("narrow");
      d.querySelector("#fx").onclick=()=>{d.close();res(false)};
      d.querySelector("#fo").onclick=async()=>{try{const r=await decryptStr(txt,d.querySelector("#fp").value);DB=r.obj;KEY=r.key;SALT=r.salt;ls.set(STORE,txt);d.close();start();toast("Stand aus der Cloud-Datei geladen");res(true)}catch(e){d.querySelector("#fe").textContent="Passwort falsch."}}}))
}
async function fileCheckNewer(ask){
  if(!FS.h||!FS.perm||FS.busy)return;FS.busy=true;
  try{const f=await FS.h.getFile(),txt=await f.text(),local=ls.get(STORE);
    if(!txt.trim()){fileWrite(local);return}
    if(txt===local){FS.last=new Date(f.lastModified);renderStatus();return}
    const savedAt=+ls.get(`${KENNUNG}.savedAt`)||0,newer=f.lastModified>savedAt+2000;
    if(newer||ask){const when=new Date(f.lastModified).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"});
      const yes=await askYesNo(newer?"Neuerer Stand in der Cloud-Datei":"Cloud-Datei weicht ab",`„${esc(FS.name)}“ wurde am <b>${when}</b> gespeichert${newer?" – später als dein Stand auf diesem Gerät":""}. Welchen Stand willst du verwenden?`,"Stand aus der Datei laden",false,"Stand auf diesem Gerät behalten");
      if(yes){if(await fileLoadText(txt))return}
    }
    fileWrite(local);
  }catch(e){FS.err="Datei nicht lesbar";renderStatus()}finally{FS.busy=false}
}
async function fileConnect(existing){
  try{let h;
    if(existing){[h]=await showOpenFilePicker({types:[{description:`${NAME}-Daten`,accept:{"application/json":[".notiq"]}}]});if((await h.requestPermission({mode:"readwrite"}))!=="granted")return toast("Zugriff nicht erlaubt");if(isFremd(await (await h.getFile()).text()))return toast("Datei aus NotiQ – bitte über „Sicherung einlesen“ öffnen")}
    else h=await showSaveFilePicker({suggestedName:`${DATEI}-Notenbuch.notiq`,types:[{description:`${NAME}-Daten`,accept:{"application/json":[".notiq"]}}]});
    FS.h=h;FS.name=h.name;FS.perm=true;await idbSet("main",h);renderStatus();
    if(existing)await fileCheckNewer(true);else{const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);fileWrite(s)}
    toast(`Verbunden mit „${h.name}“`);render();
  }catch(e){if(e&&e.name!=="AbortError")toast("Verbinden nicht möglich")}
}
async function fileDisconnect(){await idbSet("main",null);FS.h=null;FS.perm=false;FS.name="";FS.last=null;renderStatus();render();toast("Dateiverbindung getrennt")}
async function shareBackup(){const s=await encryptObj(DB,KEY,SALT),name=`${DATEI}_${new Date().toLocaleDateString("sv")}.notiq`;
  download(new Blob([s],{type:"application/json"}),name);markBackup();if(!isIOS())toast("Sicherung heruntergeladen")}

/* ---------- Erinnerung zum Sichern ---------- */
const remindMin=()=>DB&&DB.remind!==undefined?DB.remind:60;
const backupDue=()=>{const m=remindMin();if(!m||DEMO||!KEY)return false;const last=+ls.get(`${KENNUNG}.lastBackup`)||0;return Date.now()-last>m*60000};
let remindSnooze=0;
setInterval(()=>{if(!KEY||DEMO||!backupDue()||Date.now()<remindSnooze||document.getElementById("kremind"))return;
  const el=document.createElement("div");el.id="kremind";el.className="ksync";el.style.borderTopColor="var(--pet)";
  const last=+ls.get(`${KENNUNG}.lastBackup`);el.innerHTML=`<div class="rubric">Sicherung</div><div>Seit <b>${last?Math.round((Date.now()-last)/60000)+" Minuten":"Beginn der Sitzung"}</b> nicht in der Cloud bzw. als Datei gesichert.</div>
  <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" id="krl">Später</button><button class="btn pri" id="krs">Jetzt sichern</button></div>`;document.body.appendChild(el);
  el.querySelector("#krl").onclick=()=>{remindSnooze=Date.now()+remindMin()*60000;el.remove()};
  el.querySelector("#krs").onclick=()=>{el.remove();quickBackup()};
},30000);
async function quickBackup(){if(FS.h){if(!FS.perm)await fileAllow();if(FS.perm){const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);fileWrite(s);toast("In die Cloud-Datei gespeichert");return}}
  if(fsSupported())openBackup(false);else shareBackup()}
function requestLock(){
  if(!backupDue()||FS.perm){lock();return}
  dialog(`<h2>Vor dem Sperren sichern?</h2><p style="margin:0;color:var(--mut)">Deine Daten sind auf diesem Gerät gespeichert, aber seit über ${remindMin()} Minuten nicht in der Cloud bzw. als Sicherungsdatei.</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="ql">Ohne Sicherung sperren</button><button class="btn pri" id="qs">Jetzt sichern</button></div>`,d=>{
    d.querySelector("#ql").onclick=()=>{d.close();lock()};d.querySelector("#qs").onclick=()=>{d.close();quickBackup()}});
}
