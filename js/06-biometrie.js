"use strict";
/* ================== Biometrie (Passkey mit PRF) ================== */
/* Face ID, Touch ID, Fingerabdruck oder Windows Hello schalten ein gerätegebundenes Geheimnis frei.
   Damit wird nur dein Passwort verschlüsselt auf diesem Gerät abgelegt; ohne Biometrie ist es nicht lesbar. */
const BIO=`${KENNUNG}.bio`;
const bioLabel=()=>{const u=navigator.userAgent;return /iPhone|iPad|Macintosh/.test(u)?"Face ID / Touch ID":/Windows/.test(u)?"Windows Hello":"Fingerabdruck / Gesicht"};
const bioData=()=>{try{return JSON.parse(ls.get(BIO)||"null")}catch(e){return null}};
async function bioAvailable(){
  try{if(!window.PublicKeyCredential||!crypto?.subtle||!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()))return false;
    if(PublicKeyCredential.getClientCapabilities){const c=await PublicKeyCredential.getClientCapabilities();if(c&&c["extension:prf"]===false)return false}
    return true}catch(e){return false}
}
async function bioKey(prf){const base=await crypto.subtle.importKey("raw",prf,"HKDF",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new TextEncoder().encode("NotiQ-bio-v1"),info:new TextEncoder().encode("Passwort-Schluessel")},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function bioGet(credId,salt){
  const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rpId:location.hostname,userVerification:"required",timeout:60000,
    allowCredentials:[{type:"public-key",id:credId}],extensions:{prf:{eval:{first:salt}}}}});
  const r=a&&a.getClientExtensionResults().prf;if(!r||!r.results||!r.results.first)throw new Error("noprf");return r.results.first;
}
/* Einrichtung in Schritten – jeder Schritt mit eigenem Antippen, weil iOS/Android Passkeys nur direkt nach einer Geste erlauben */
let BIOERR=null;
async function bioCreate(){
  const salt=crypto.getRandomValues(new Uint8Array(32));
  let uidB=ls.get(`${KENNUNG}.bioUser`);if(!uidB){uidB=b64(crypto.getRandomValues(new Uint8Array(16)));ls.set(`${KENNUNG}.bioUser`,uidB)}
  const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:NAME,id:location.hostname},
    user:{id:unb64(uidB),name:NAME,displayName:`${NAME} – Notenbuch`},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
    authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"required",requireResidentKey:true},hints:["client-device"],timeout:120000,attestation:"none",
    extensions:{prf:{eval:{first:salt}}}}});
  const ext=cred.getClientExtensionResults().prf;
  if(ext&&ext.enabled===false)throw new Error("noprf");
  return {id:cred.rawId,salt,prf:ext&&ext.results&&ext.results.first||null};
}
async function bioStore(pw,id,salt,prf){
  const k=await bioKey(prf),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(pw));
  ls.set(BIO,JSON.stringify({id:b64(id),salt:b64(salt),iv:b64(iv),ct:b64(ct),at:Date.now(),label:bioLabel()}));
}
async function bioUnlock(){
  const b=bioData();if(!b)throw new Error("none");
  const prf=await bioGet(unb64(b.id),unb64(b.salt));
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(b.iv)},await bioKey(prf),unb64(b.ct));
  return new TextDecoder().decode(pt);
}
const bioErr=e=>{BIOERR=e?`${e.name||"Error"}: ${e.message||""}`:null;
  return e&&e.name==="NotAllowedError"?"Abgebrochen, Zeit abgelaufen oder vom Gerät abgelehnt. Bitte noch einmal antippen.":e&&e.message==="noprf"?"Dieses Gerät bzw. dieser Browser kann das noch nicht. Nötig: iPhone/iPad ab iOS 18 mit iCloud-Schlüsselbund oder Android mit aktuellem Chrome und Google Passwortmanager.":e&&e.name==="InvalidStateError"?`Auf diesem Gerät ist schon ein Zugang eingerichtet – in den Passwort-Einstellungen den alten ${NAME}-Passkey löschen und neu einrichten.`:e&&e.name==="SecurityError"?"Biometrie geht nur über https (z. B. GitHub Pages), nicht über eine lokale Datei.":"Hat nicht geklappt"+(e&&e.name?` (${e.name})`:"")+"."};
async function bioDiag(){const o={Gerät:navigator.userAgent,Plattform:navigator.platform,"Home-Bildschirm-App":isStandalone(),Adresse:location.hostname};
  try{o.Plattformauthentifizierung=window.PublicKeyCredential?await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable():"keine WebAuthn-Unterstützung"}catch(e){o.Plattformauthentifizierung="Fehler "+e.name}
  try{o.Fähigkeiten=PublicKeyCredential.getClientCapabilities?JSON.stringify(await PublicKeyCredential.getClientCapabilities()):"nicht abfragbar"}catch(e){o.Fähigkeiten="Fehler "+e.name}
  o.Eingerichtet=!!bioData();o["Letzter Fehler"]=BIOERR||"–";return Object.entries(o).map(([k,v])=>k+": "+v).join("\n")}
function openBio(){
  const b=bioData();let step=b?"done":"pw",pw="",cr=null;
  const d=dialog(`<div id="biobox"></div>`,()=>{});d.classList.add("narrow");
  const draw=(err)=>{const L=bioLabel();
    d.querySelector("#biobox").innerHTML=`<h2>Entsperren mit ${L}</h2>
    ${step==="done"?`<p style="margin:0;color:var(--mut);line-height:1.55">Auf <b>diesem Gerät</b> entsperrst du ${NAME} mit Gesicht oder Fingerabdruck. Das Passwort bleibt der Hauptschlüssel.</p>
      <div style="background:var(--pet-l);padding:10px 14px;font-size:13px;border-left:3px solid var(--pet)"><b>Eingerichtet</b> seit ${new Date((bioData()||{}).at||Date.now()).toLocaleDateString("de-DE")} · ${esc((bioData()||{}).label||L)}</div>
      <div class="row" style="justify-content:space-between"><button class="btn" id="bdel" style="color:var(--red)">Auf diesem Gerät entfernen</button><button class="btn pri" id="bx">Fertig</button></div>`
    :`<p style="margin:0;color:var(--mut);line-height:1.55">Statt das Passwort zu tippen, entsperrst du ${NAME} auf <b>diesem Gerät</b> mit Gesicht oder Fingerabdruck. Dafür legt ${NAME} einen Passkey an; dein Passwort wird damit verschlüsselt auf dem Gerät abgelegt. Gesicht und Fingerabdruck gelangen nie in die App.</p>
      <ol class="biosteps"><li class="${step==="pw"?"on":"ok"}">Passwort bestätigen</li><li class="${step==="create"?"on":step==="confirm"?"ok":""}">${L} einrichten</li><li class="${step==="confirm"?"on":""}">einmal bestätigen</li></ol>
      ${step==="pw"?`<label>Dein Passwort<input type="password" id="bpw" autocomplete="current-password"></label>`
       :step==="create"?`<p style="margin:0">Tippe auf den Knopf – dein Gerät fragt nach ${L}.</p>`
       :`<p style="margin:0">Fast fertig: Einmal bestätigen, damit ${NAME} den Schlüssel bekommt.</p>`}
      <div class="err" id="berr">${err?esc(err):""}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn" id="bx">Abbrechen</button><button class="btn pri" id="bgo">${step==="pw"?"Weiter":step==="create"?`Mit ${L} einrichten`:"Einmal bestätigen"}</button></div>
      <p class="note" style="margin:0">iPhone/iPad: ab iOS 18, in Safari und in der Home-Bildschirm-App jeweils getrennt einrichten. Android: aktuelles Chrome mit Google Passwortmanager.</p>`}
    <details class="biodiag"><summary>Diagnose</summary><pre id="bdg">wird ermittelt …</pre><button class="btn" id="bcp">Kopieren</button></details>`;
    const q=x=>d.querySelector(x);
    q("#bx").onclick=()=>d.close();
    bioDiag().then(t=>{const e=q("#bdg");if(e)e.textContent=t});
    q("#bcp").onclick=async()=>{const t=q("#bdg").textContent;try{await navigator.clipboard.writeText(t);toast("Diagnose kopiert")}catch(e){const r=document.createRange();r.selectNodeContents(q("#bdg"));getSelection().removeAllRanges();getSelection().addRange(r);toast("Markiert – bitte kopieren")}};
    if(step==="done"){q("#bdel").onclick=()=>{ls.del(BIO);d.close();toast("Biometrische Entsperrung entfernt");renderStatus()};return}
    const go=q("#bgo");
    if(step==="pw"){const f=async()=>{pw=q("#bpw").value;go.disabled=true;try{await decryptStr(ls.get(STORE),pw)}catch(e){go.disabled=false;return draw("Passwort falsch.")}step="create";draw()};
      go.onclick=f;q("#bpw").onkeydown=e=>{if(e.key==="Enter")f()};setTimeout(()=>q("#bpw")&&q("#bpw").focus(),50)}
    else if(step==="create")go.onclick=async()=>{let r;try{r=await bioCreate()}catch(e){return draw(bioErr(e))}
      cr=r;if(r.prf){try{await bioStore(pw,r.id,r.salt,r.prf)}catch(e){return draw(bioErr(e))}step="done";draw();toast(`${L} eingerichtet`);renderStatus()}else{step="confirm";draw()}};
    else go.onclick=async()=>{let prf;try{prf=await bioGet(cr.id,cr.salt)}catch(e){return draw(bioErr(e))}
      try{await bioStore(pw,cr.id,cr.salt,prf)}catch(e){return draw(bioErr(e))}step="done";draw();toast(`${L} eingerichtet`);renderStatus()};
  };
  draw();
}
