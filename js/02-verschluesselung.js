"use strict";
/* ================== Verschlüsselung (AES-GCM, PBKDF2) ================== */
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function deriveKey(pw,salt){
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encryptObj(obj,key,salt){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj)));
  return JSON.stringify({app:NAME,v:1,kdf:"PBKDF2-SHA256-310000",salt:b64(salt),iv:b64(iv),data:b64(ct)});
}
async function decryptStr(str,pw){
  const o=JSON.parse(str);const salt=unb64(o.salt);const key=await deriveKey(pw,salt);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(o.iv)},key,unb64(o.data));
  return {obj:JSON.parse(new TextDecoder().decode(pt)),key,salt};
}
let saveT=null,lastSaved=null;
function save(){if(LIGHT){LDIRTY=true;lightPersist();return}clearTimeout(saveT);saveT=setTimeout(async()=>{if(!KEY)return;const s=await encryptObj(DB,KEY,SALT);if(ls.set(STORE,s)){ls.set(`${KENNUNG}.savedAt`,String(Date.now()));lastSaved=new Date();renderStatus();if(typeof fileWrite==="function")fileWrite(s);if(typeof cloudPush==="function")cloudPush(s)}},300)}
