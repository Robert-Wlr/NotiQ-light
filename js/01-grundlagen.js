"use strict";
/* ================== Grundlagen ================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const STORE=`${KENNUNG}.v1`;
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
/* Angabe oben rechts auf Ausdrucken: eigener Eintrag aus den App-Einstellungen, sonst ein Hinweis, wo man ihn ändert */
const kuerzelHTML=()=>`Lehrkraft: ${DB.teacher?esc(DB.teacher):"<i>Eintrag ändern: Zahnrad → App-Einstellungen</i>"}<br>`;
let DEMO=false,KEY=null,SALT=null,DB=null,view={mode:"buch",cls:null,showTests:false},lockTimer=null;
/* speicher:"keiner" (wie NotiQ light): nur Korrektur + Timer, ohne Passwort, Schülerdaten nur im Arbeitsspeicher */
const LIGHT=CFG.speicher==="keiner";let LDIRTY=false;
const LKEY=`${KENNUNG}.settings`;
function lightDB(){let st={};try{st=JSON.parse(ls.get(LKEY)||"{}")||{}}catch(e){}
  const y={id:uid(),name:"",classes:[],locked:false,korr:[]};
  return {v:2,years:[y],cur:y.id,teacher:st.teacher||"",theme:ls.get(`${KENNUNG}.theme`)||"auto",lock:{on:false,min:10},scales:{over:{},own:{}},
    timer:{on:false,view:"big",total:25,stack:5,min:15,done:0,cur:null,vol:.4,tickS:"regen",endS:"klingel",...(st.timer||{}),cur:null,done:0,on:false}}}
function lightPersist(){if(!LIGHT||!DB)return;const t=DB.timer||{};
  ls.set(LKEY,JSON.stringify({teacher:DB.teacher||"",timer:{view:t.view,stack:t.stack,min:t.min,vol:t.vol,tickS:t.tickS,endS:t.endS,total:t.total}}))}
function startLight(){DEMO=false;KEY=null;SALT=null;DB=lightDB();view={mode:"erst",cls:null,showTests:false};document.body.classList.add("light");start()}
const lightUsed=()=>LIGHT&&DB&&KL().some(L=>L.rows.some(r=>kUsed(r)||r.miss));
addEventListener("beforeunload",e=>{if(LIGHT&&LDIRTY&&lightUsed()){e.preventDefault();e.returnValue="Export nicht vergessen – ohne Export gehen die Punkte verloren."}});
const lockCfg=()=>({on:DB?.lock?.on!==false,min:DB?.lock?.min||10});
