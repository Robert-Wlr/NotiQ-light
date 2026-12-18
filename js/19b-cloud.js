"use strict";
/* ================== Cloud-Konto: Dropbox oder OneDrive ==================
   NotiQ spricht direkt mit dem Dienst (OAuth mit PKCE, ohne Server). Es landet nur die verschlüsselte .notiq-Datei
   in einem eigenen App-Ordner. Funktioniert am Computer, iPad und Handy gleich.
   App-Schlüssel stehen in config.js: cloud.dropbox.appKey · cloud.onedrive.clientId */
const CLOUDCFG=(CFG.cloud||{});
const CLOUD_FILE=`${DATEI}.notiq`;
const CK=`${KENNUNG}.cloud`;
const PROV={
  dropbox:{name:"Dropbox",key:()=>CLOUDCFG.dropbox&&CLOUDCFG.dropbox.appKey,
    auth:"https://www.dropbox.com/oauth2/authorize",token:"https://api.dropboxapi.com/oauth2/token",
    extra:{token_access_type:"offline"},scope:""},
  onedrive:{name:"OneDrive",key:()=>CLOUDCFG.onedrive&&CLOUDCFG.onedrive.clientId,
    auth:"https://login.microsoftonline.com/common/oauth2/v2.0/authorize",token:"https://login.microsoftonline.com/common/oauth2/v2.0/token",
    extra:{response_mode:"query"},scope:"Files.ReadWrite.AppFolder offline_access"}
};
const C={st:null,busy:false,err:"",last:null,pushT:null,needLogin:false};
const cloudLoad=()=>{try{C.st=JSON.parse(ls.get(CK)||"null")}catch(e){C.st=null}return C.st};
const cloudSave=()=>{if(C.st)ls.set(CK,JSON.stringify(C.st));else ls.del(CK)};
const cloudOn=()=>!!(cloudLoad()&&C.st.rt);
const cloudName=()=>C.st&&PROV[C.st.p]?PROV[C.st.p].name:"";
const redirectUri=()=>location.origin+location.pathname;
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");

/* ---------- Anmeldung (Weiterleitung) ---------- */
async function cloudLogin(p,action){
  const P=PROV[p];if(!P||!P.key()){toast(`${P?P.name:"Dienst"} ist noch nicht eingerichtet – App-Schlüssel fehlt in config.js`);return}
  if(KEY&&DB&&!DEMO){clearTimeout(saveT);try{const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);ls.set(`${KENNUNG}.savedAt`,String(Date.now()))}catch(e){}}
  const ver=b64u(crypto.getRandomValues(new Uint8Array(48))),ch=b64u(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ver))),state=b64u(crypto.getRandomValues(new Uint8Array(16)));
  ls.set(`${CK}.pkce`,JSON.stringify({p,ver,state,action,at:Date.now()}));
  const q=new URLSearchParams({client_id:P.key(),response_type:"code",redirect_uri:redirectUri(),code_challenge:ch,code_challenge_method:"S256",state,...P.extra});
  if(P.scope)q.set("scope",P.scope);
  location.href=`${P.auth}?${q}`;
}
/* Rückkehr von der Anmeldung: Code gegen Tokens tauschen. Liefert die Aktion („connect“ oder „open“) oder null. */
async function cloudHandleRedirect(){
  const u=new URL(location.href),code=u.searchParams.get("code"),state=u.searchParams.get("state"),err=u.searchParams.get("error");
  if(!code&&!err)return null;
  let pk=null;try{pk=JSON.parse(ls.get(`${CK}.pkce`)||"null")}catch(e){}
  history.replaceState(null,"",u.pathname+u.hash);ls.del(`${CK}.pkce`);
  if(err){C.err="Anmeldung abgebrochen";return null}
  if(!pk||pk.state!==state){C.err="Anmeldung passt nicht zu dieser Seite – bitte noch einmal";return null}
  const P=PROV[pk.p];
  try{const body=new URLSearchParams({code,grant_type:"authorization_code",client_id:P.key(),redirect_uri:redirectUri(),code_verifier:pk.ver});if(P.scope)body.set("scope",P.scope);
    const r=await fetch(P.token,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});const j=await r.json();
    if(!r.ok||!j.access_token)throw new Error(j.error_description||j.error||r.status);
    C.st={p:pk.p,at:j.access_token,exp:Date.now()+((j.expires_in||3600)-60)*1000,rt:j.refresh_token||"",rev:null,dirty:false,last:null};cloudSave();C.needLogin=false;C.err="";
    return pk.action||"connect"}
  catch(e){C.err=`Anmeldung bei ${P.name} fehlgeschlagen (${e.message})`;return null}
}
async function cloudToken(){
  if(!cloudLoad())throw new Error("nicht verbunden");
  if(C.st.at&&Date.now()<C.st.exp)return C.st.at;
  const P=PROV[C.st.p];if(!C.st.rt){C.needLogin=true;throw new Error("login")}
  const body=new URLSearchParams({grant_type:"refresh_token",refresh_token:C.st.rt,client_id:P.key()});if(P.scope)body.set("scope",P.scope);
  const r=await fetch(P.token,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.access_token){C.needLogin=true;throw new Error("login")}
  C.st.at=j.access_token;C.st.exp=Date.now()+((j.expires_in||3600)-60)*1000;if(j.refresh_token)C.st.rt=j.refresh_token;cloudSave();C.needLogin=false;return C.st.at;
}
/* ---------- Datei lesen und schreiben ---------- */
const DBX_ARG=o=>JSON.stringify(o).replace(/[\u007f-\uffff]/g,c=>"\\u"+("000"+c.charCodeAt(0).toString(16)).slice(-4));
const GRAPH=`https://graph.microsoft.com/v1.0/me/drive/special/approot:/${encodeURIComponent(CLOUD_FILE)}`;
/* Stand in der Cloud: {rev, at} oder null, wenn es noch keine Datei gibt */
async function cloudMeta(){const t=await cloudToken();
  if(C.st.p==="dropbox"){const r=await fetch("https://api.dropboxapi.com/2/files/get_metadata",{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify({path:"/"+CLOUD_FILE})});
    if(r.status===409)return null;if(!r.ok)throw new Error("meta "+r.status);const j=await r.json();return {rev:j.rev,at:Date.parse(j.server_modified)}}
  const r=await fetch(GRAPH,{headers:{Authorization:`Bearer ${t}`}});if(r.status===404)return null;if(!r.ok)throw new Error("meta "+r.status);const j=await r.json();
  return {rev:j.eTag,at:Date.parse(j.lastModifiedDateTime),url:j["@microsoft.graph.downloadUrl"]}}
async function cloudDownload(){const t=await cloudToken();
  if(C.st.p==="dropbox"){const r=await fetch("https://content.dropboxapi.com/2/files/download",{method:"POST",headers:{Authorization:`Bearer ${t}`,"Dropbox-API-Arg":DBX_ARG({path:"/"+CLOUD_FILE})}});
    if(r.status===409)return null;if(!r.ok)throw new Error("download "+r.status);let rev=null;try{rev=JSON.parse(r.headers.get("Dropbox-API-Result")).rev}catch(e){}return {txt:await r.text(),rev}}
  const m=await cloudMeta();if(!m)return null;const r=await fetch(m.url||`${GRAPH}:/content`,m.url?{}:{headers:{Authorization:`Bearer ${t}`}});if(!r.ok)throw new Error("download "+r.status);return {txt:await r.text(),rev:m.rev}}
/* Hochladen. force=true überschreibt; sonst nur, wenn die Cloud noch auf dem bekannten Stand ist (sonst Fehler „conflict“) */
async function cloudUpload(txt,force){const t=await cloudToken();
  if(C.st.p==="dropbox"){const mode=force||!C.st.rev?(force?"overwrite":"add"):{".tag":"update",update:C.st.rev};
    const r=await fetch("https://content.dropboxapi.com/2/files/upload",{method:"POST",headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/octet-stream","Dropbox-API-Arg":DBX_ARG({path:"/"+CLOUD_FILE,mode,autorename:false,mute:true})},body:txt});
    if(r.status===409)throw new Error("conflict");if(!r.ok)throw new Error("upload "+r.status);const j=await r.json();return j.rev}
  const h={Authorization:`Bearer ${t}`,"Content-Type":"text/plain"};if(!force){if(C.st.rev)h["If-Match"]=C.st.rev;else h["If-None-Match"]="*"}
  const r=await fetch(`${GRAPH}:/content`,{method:"PUT",headers:h,body:txt});if(r.status===412||r.status===409)throw new Error("conflict");if(!r.ok)throw new Error("upload "+r.status);const j=await r.json();return j.eTag}
/* ---------- Abgleich ---------- */
/* nach jedem lokalen Speichern: kurz warten, dann hochladen */
function cloudPush(txt){if(DEMO||LIGHT||!cloudOn())return;C.st.dirty=true;cloudSave();clearTimeout(C.pushT);C.pushT=setTimeout(()=>cloudPushNow(txt),2500)}
async function cloudPushNow(txt,force){if(!cloudOn())return false;C.busy=true;renderStatus();
  try{const rev=await cloudUpload(txt||ls.get(STORE),force);C.st.rev=rev;C.st.dirty=false;C.st.last=Date.now();cloudSave();C.err="";C.busy=false;renderStatus();markBackup();return true}
  catch(e){C.busy=false;if(e.message==="conflict"){C.err="";renderStatus();await cloudSync(true);return false}
    C.err=e.message==="login"?`${cloudName()}: bitte neu anmelden`:`${cloudName()} nicht erreichbar – lokal gespeichert`;renderStatus();return false}}
/* beim Entsperren, beim Zurückkehren in die App und nach einem Konflikt: Cloud-Stand prüfen */
async function cloudSync(conflict){if(DEMO||LIGHT||!cloudOn()||!KEY||C.busy)return;
  let m;try{m=await cloudMeta()}catch(e){C.err=e.message==="login"?`${cloudName()}: bitte neu anmelden`:`${cloudName()} nicht erreichbar`;renderStatus();return}
  if(!m){await cloudPushNow(ls.get(STORE),true);return}
  if(m.rev===C.st.rev&&!conflict){if(C.st.dirty)await cloudPushNow(ls.get(STORE));else{C.err="";renderStatus()}return}
  /* Cloud hat einen anderen Stand */
  let d;try{d=await cloudDownload()}catch(e){C.err=`${cloudName()} nicht erreichbar`;renderStatus();return}
  if(!d)return;
  let obj=null;try{obj=await cloudDecrypt(d.txt)}catch(e){obj=null}
  const useRemote=async()=>{DB=obj;migrate();const s=await encryptObj(DB,KEY,SALT);ls.set(STORE,s);C.st.rev=d.rev;C.st.dirty=false;C.st.last=Date.now();cloudSave();C.err="";render();renderStatus();toast(`Neuester Stand aus ${cloudName()} geladen`)};
  if(!obj){C.err=`Datei in ${cloudName()} hat ein anderes Passwort`;renderStatus();
    const ok=await askYesNo(`Anderes Passwort in ${cloudName()}`,`Die Datei „${esc(CLOUD_FILE)}“ in ${cloudName()} ist mit einem anderen Passwort verschlüsselt als dieses Notenbuch. Mit dem Stand dieses Geräts überschreiben?`,"Ja, überschreiben",true,"Nein, so lassen");
    if(ok){await cloudPushNow(ls.get(STORE),true)}return}
  if(!C.st.dirty){await useRemote();return}
  const ok=await askYesNo("Zwei verschiedene Stände",`Auf diesem Gerät und in ${cloudName()} wurde seit dem letzten Abgleich geändert.<br><b>Dieses Gerät:</b> zuletzt ${new Date(+ls.get(`${KENNUNG}.savedAt`)||Date.now()).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"})}<br><b>${cloudName()}:</b> ${new Date(m.at).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"})}<br>Welcher Stand soll gelten? Der andere geht verloren – lade vorher eine Sicherung herunter, wenn du unsicher bist.`,"Stand dieses Geräts behalten",false,`Stand aus ${cloudName()} laden`);
  if(ok){C.st.rev=d.rev;cloudSave();await cloudPushNow(ls.get(STORE),true)}else await useRemote();
}
/* Datei mit dem Schlüssel dieses Notenbuchs öffnen (gleiches Passwort, gleiches Salz) */
async function cloudDecrypt(txt){const o=JSON.parse(txt);if(!SALT||o.salt!==b64(SALT))throw new Error("salt");
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(o.iv)},KEY,unb64(o.data));return JSON.parse(new TextDecoder().decode(pt))}
function cloudDisconnect(){C.st=null;cloudSave();C.err="";renderStatus();toast("Cloud-Konto auf diesem Gerät getrennt – die Datei in der Cloud bleibt")}
addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&KEY&&cloudOn())cloudSync()});

/* ---------- Oberfläche ---------- */
function cloudStatusHTML(){if(DEMO||LIGHT||!cloudLoad())return "";
  const t=C.busy?"speichert …":C.err?esc(C.err):C.st.last?`gespeichert ${hm(new Date(C.st.last))}`:"verbunden";
  return `<span class="bks" style="color:${C.err?"var(--red)":"var(--pet)"}">${I.cloud}${cloudName()} · ${t}</span>${C.needLogin||/anmelden/.test(C.err)?`<button class="btn" id="crel" style="justify-content:center;font-size:12px;padding:5px 8px;background:var(--hon-l);border-color:var(--hon-b);color:var(--ink);font-weight:600">Neu anmelden</button>`:""}`}
function cloudBindStatus(){const b=document.getElementById("crel");if(b)b.onclick=e=>{e.stopPropagation();cloudLogin(C.st.p,"relogin")}}
function cloudCards(pre){return Object.entries(PROV).map(([k,P])=>`<button class="obc${P.key()?"":" off"}" data-cl="${k}" ${P.key()?"":'aria-disabled="true"'}><span class="obi">${I.cloud}</span><span><b>Mit ${P.name} verbinden</b><small>${P.key()?(k==="dropbox"?"Anmelden, fertig. Gespeichert wird in „Apps/…“ deiner Dropbox.":"Anmelden mit dem Microsoft-Konto. Gespeichert wird im App-Ordner deines OneDrive."):"Noch nicht eingerichtet – App-Schlüssel in config.js eintragen (siehe README)."}</small></span><span class="obarr">›</span></button>`).join("")}
function openCloud(){
  cloudLoad();
  dialog(`<h2>Cloud-Konto</h2>
   <p style="margin:0;color:var(--mut);line-height:1.55">${NAME} speichert jede Änderung verschlüsselt in deinem Cloud-Konto und holt beim Öffnen den neuesten Stand – am Computer, iPad und Handy. Ohne dein Passwort ist die Datei unlesbar.</p>
   ${C.st?`<div style="background:var(--pet-l);border-left:3px solid var(--pet);padding:10px 14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span><b>Verbunden mit ${cloudName()}</b><br><span class="note">${C.err?esc(C.err):C.st.last?"zuletzt gespeichert "+new Date(C.st.last).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short"}):"bereit"}</span></span>
     <span class="row" style="gap:6px"><button class="btn" id="cnow">Jetzt abgleichen</button><button class="btn" id="cre">Neu anmelden</button><button class="btn" id="coff" style="color:var(--red)">Trennen</button></span></div>
     ${C.st.p==="onedrive"?`<p class="note" style="margin:0">Hinweis OneDrive: Microsoft lässt Web-Apps nur 24 Stunden angemeldet. Danach genügt ein Tipp auf „Neu anmelden“ – bis dahin speichert ${NAME} lokal weiter.</p>`:""}`
   :`<div class="obgrp">${cloudCards()}</div>`}
   <div class="row" style="justify-content:flex-end"><button class="btn" id="cx">Schließen</button></div>`,d=>{d.classList.add("narrow");
    const q=x=>d.querySelector(x);q("#cx").onclick=()=>d.close();
    d.querySelectorAll("[data-cl]").forEach(b=>b.onclick=()=>{if(DEMO)return toast("In der Demo nicht verfügbar");if(!PROV[b.dataset.cl].key())return toast("App-Schlüssel fehlt in config.js – Anleitung im README");save();cloudLogin(b.dataset.cl,"connect")});
    if(q("#cnow"))q("#cnow").onclick=async()=>{d.close();await cloudSync();if(!C.err)toast(`Mit ${cloudName()} abgeglichen`)};
    if(q("#cre"))q("#cre").onclick=()=>cloudLogin(C.st.p,"relogin");
    if(q("#coff"))q("#coff").onclick=async()=>{if(await askYesNo("Cloud-Konto trennen?",`${NAME} speichert auf diesem Gerät nicht mehr in ${cloudName()}. Die Datei dort und deine Daten auf diesem Gerät bleiben.`,"Ja, trennen",false)){d.close();cloudDisconnect()}};
  })}
/* Notenbuch aus der Cloud öffnen (Erststart oder anderes Notenbuch): Passwort abfragen */
async function cloudOpenRemote(){let d;try{d=await cloudDownload()}catch(e){toast(`${cloudName()} nicht erreichbar`);return}
  if(!d){const ok=ls.get(STORE)?false:true;toast(`In ${cloudName()} liegt noch kein Notenbuch.${ok?" Lege eins an – es wird dann dort gespeichert.":""}`);if(ok){OB="neu";renderLock()}return}
  dialog(`<h2>Notenbuch aus ${cloudName()}</h2><p style="margin:0;color:var(--mut)">Gib das Passwort ein, mit dem du ${NAME} auf dem anderen Gerät nutzt.${ls.get(STORE)?" Der Stand auf diesem Gerät wird ersetzt.":""}</p><input type="password" id="cpw" autocomplete="current-password" style="border:1px solid var(--line2);border-radius:4px;padding:9px;background:var(--inp);color:var(--ink)"><div class="err" id="cpe"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="cpx">Abbrechen</button><button class="btn pri" id="cpo">Öffnen</button></div>`,dd=>{dd.classList.add("narrow");
    const go=async()=>{try{const r=await decryptStr(d.txt,dd.querySelector("#cpw").value);DB=r.obj;KEY=r.key;SALT=r.salt;ls.set(STORE,d.txt);ls.del(BIO);C.st.rev=d.rev;C.st.dirty=false;C.st.last=Date.now();cloudSave();dd.close();start();toast(`Notenbuch aus ${cloudName()} geöffnet`)}
      catch(e){dd.querySelector("#cpe").textContent="Passwort falsch."}};
    dd.querySelector("#cpx").onclick=()=>dd.close();dd.querySelector("#cpo").onclick=go;dd.querySelector("#cpw").onkeydown=e=>{if(e.key==="Enter")go()};setTimeout(()=>dd.querySelector("#cpw").focus(),50)})}
/* nach der Rückkehr von der Anmeldung: was war geplant? */
let CLOUD_ACTION=null;
function cloudAfterUnlock(){if(DEMO||LIGHT||!cloudOn())return;const a=CLOUD_ACTION;CLOUD_ACTION=null;
  if(a==="connect")toast(`Mit ${cloudName()} verbunden – Abgleich läuft`);cloudSync()}
