"use strict";
/* ================== Mündlich: Einträge pro Stunde, Einheiten, Vorschläge, Senden ================== */
const todayISO=()=>new Date().toLocaleDateString("sv");
const dDM=iso=>{const [y,m,d]=String(iso).split("-");return `${+d}.${+m}.`};
const dDMY=iso=>new Date(iso+"T12:00").toLocaleDateString("de-DE");
function ORAL(c){if(!c.oral)c.oral={units:[]};return c.oral}
const oRun=c=>ORAL(c).units.find(u=>!u.closed);
const oNP=c=>c.set.system==="NP";
/* 2+ = 1,75 · 2,5 · 2- = 2,25 ; Notenpunkte ganz */
function oLbl(v,np){if(!num(v))return "";if(np)return String(Math.round(v));const b=Math.floor(v+1e-9),f=Math.round((v-b)*100);
  return f===0?String(b):f===75?(b+1)+"+":f===25?b+"-":f===50?b+",5":fmtG(v)}
function oParse(s,np){s=gradeText(s);if(!s)return {v:null};
  if(np){const v=Number(s.replace(",","."));return Number.isInteger(v)&&v>=0&&v<=15?{v}:{err:1}}
  let m=s.match(/^([1-6])\s*([+-]|,5|\.5)?$/);if(m){const v=+m[1]+(m[2]==="+"?-.25:m[2]==="-"?.25:m[2]?.5:0);return v>=1&&v<=6?{v}:{err:1}}
  const v=Number(s.replace(",","."));if(isFinite(v)&&v>=1&&v<=6)return {v:Math.round(v*100)/100};return {err:1}}
const oEntries=(u,sid)=>u.e.filter(x=>x.sid===sid).sort((a,b)=>a.d.localeCompare(b.d)||a.at-b.at);
const oAvg=(u,sid)=>avg(oEntries(u,sid).map(x=>x.v));
function oRound(c,v){if(!num(v))return null;const how=(c.set.oralRound||"viertel");if(oNP(c))return rq(v,1);
  if(how==="buch")return c.set.system==="Dezimal"?rq(v,.1):rq(v,.25);return rq(v,.25)}
const oDates=u=>[...new Set(u.e.map(x=>x.d))].sort();
const oUnitHJ=u=>{const d=u.end||oDates(u).slice(-1)[0]||todayISO(),m=+d.slice(5,7);return m>=2&&m<=7?2:1};
const oWide=()=>matchMedia("(min-width:821px)").matches;
const O_LABELS=["gute Rückfrage","eigener Beitrag","unvorbereitet","Referat"];
const oLabels=()=>Array.isArray(DB.oralLabels)?DB.oralLabels:O_LABELS;
function oNewUnit(c){const o=ORAL(c),n=o.units.length+1;const u={id:uid(),name:"Einheit "+n,start:todayISO(),end:null,closed:false,e:[],final:{},sent:null};o.units.push(u);return u}

function renderOral(c){
  const o=ORAL(c),np=oNP(c);
  if(!view.ou||!o.units.some(u=>u.id===view.ou))view.ou=(oRun(c)||o.units[o.units.length-1]||{}).id;
  const u=o.units.find(x=>x.id===view.ou),wide=oWide();
  const tabs=[...o.units].reverse();
  const nLess=u?oDates(u).length:0,hint=+c.set.oralHint||0;
  let h=`<div class="head"><div style="min-width:0;flex:1 1 auto"><div class="rubric">Mündlich · Schuljahr ${esc(Y().name)}</div><h1>${esc(c.name)} ${esc(c.fach)}</h1></div>
   <div class="tools owide">${u?`<button class="btn" id="opaste">${I.paste}Aus Excel einfügen</button>`:""}${o.units.length?`<button class="btn" id="oprint">${I.print}Drucken / Excel</button>`:""}<button class="btn" id="oset">${I.cog}Einstellungen</button></div></div>
   ${RO()?`<div style="background:var(--hon-l);border-left:3px solid var(--hon-b);padding:10px 14px;font-size:13px"><b>Archiv ${esc(Y().name)}</b> · nur lesen.</div>`:""}
   <div class="otabs">${tabs.map(x=>`<button class="pill2 ${x.id===view.ou?"on":""} ${x.closed?"":"run"}" data-ou="${x.id}">${esc(x.name)}${x.closed?"":" · läuft"}</button>`).join("")}${!oRun(c)&&!RO()?`<button class="pill2 add" id="onew">${I.plus} Neue Einheit</button>`:""}</div>`;
  if(!u){h+=`<div class="empty"><b>Noch keine Einheit in ${esc(c.name)}.</b><span style="color:var(--mut);line-height:1.55">Lege eine Einheit an (z. B. „Kurzgeschichten“). In jeder Stunde tippst du auf den Namen und vergibst eine Note. Am Ende der Einheit rechnet ${NAME} Vorschläge aus den Einträgen.</span>${RO()?"":`<button class="btn pri" id="onew2">${I.plus}Erste Einheit anlegen</button>`}</div>`;
    $("#content").innerHTML=h;oBindTop(c);return}
  const sent=u.sent&&u.sent.to==="buch"?kKeyLabel(c,u.sent.key):u.sent&&u.sent.to==="korr"?"Korrektur „"+((KL().find(L=>L.id===u.sent.kid)||{}).name||"gelöscht")+"“":"";
  h+=`<div class="osub"><span><b class="oun" ${RO()?"":`id="oren" title="Umbenennen"`}>${esc(u.name)}</b> · ${dDMY(u.start)}${u.closed?"–"+dDMY(u.end):" bis heute"} · ${nLess} Stunde${nLess===1?"":"n"} mit Einträgen${u.closed?` · festgelegt${sent?" · → "+esc(sent):""}`:` · heute ${new Set(u.e.filter(x=>x.d===todayISO()).map(x=>x.sid)).size} bewertet`}</span></div>`;
  if(!u.closed&&hint&&nLess>=hint)h+=`<div class="kswarn" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span>Schon ${nLess} Stunden in dieser Einheit – Einheit beenden?</span><button class="btn" id="oend3">Einheit beenden …</button></div>`;
  const ds=oDates(u);if(!u.closed&&!ds.includes(todayISO()))ds.push(todayISO());
  const SN=shortNames(c.students);
  if(wide){
    h+=`<div class="gridwrap"><table class="g og"><thead><tr class="cols"><th class="name" style="padding-left:38px;text-align:left">Name</th>${ds.map((d,i)=>`<th class="${i===0?"sep ":""}${d===todayISO()&&!u.closed?"otoday":""}" title="${dDMY(d)}">${dDM(d)}${d===todayISO()&&!u.closed?"<div style='font-size:9px;letter-spacing:.08em'>heute</div>":""}</th>`).join("")}<th class="sep">Ø</th><th>Anz.</th><th style="text-align:center" class="${u.closed?"":"nt"}">${u.closed?"Note":"Vorschlag"}</th></tr></thead><tbody>`;
    c.students.forEach((st,ri)=>{const E=oEntries(u,st.id),a=avg(E.map(x=>x.v)),fin=u.closed?u.final[st.id]:oRound(c,a);
      h+=`<tr data-sid="${st.id}"><td class="name" title="${esc(st.n)}, ${esc(st.v)} – bewerten"><span class="nrr">${ri+1}</span><span class="nm">${esc(st.n)}</span>, ${esc(firstGiven(st.v))}</td>${ds.map((d,i)=>{const es=E.filter(x=>x.d===d);return `<td class="${i===0?"sep ":""}oc ${d===todayISO()&&!u.closed?"otoday":""}" data-d="${d}">${es.map(x=>`<button class="och" data-eid="${x.id}" title="${dDMY(x.d)}${x.n?" · "+esc(x.n):""}">${oLbl(x.v,np)}${x.n?"<sup>•</sup>":""}</button>`).join("")}</td>`}).join("")}
      <td class="sep"><span class="v" data-dec="2">${a==null?"":fmt2(a)}</span></td><td><span class="v" style="min-width:30px">${E.length||""}</span></td><td class="z"><span class="plak ${u.closed?"":"sug"} ${isBad(fin,c.set.system)?"bad":""}" ${u.closed&&!RO()?`data-fin="${st.id}" style="cursor:pointer"`:""}>${num(fin)?fmtG(fin):"–"}</span></td></tr>`});
    h+=`</tbody></table></div>`;
  }else{
    h+=`<div class="olist">${c.students.map(st=>{const E=oEntries(u,st.id),a=avg(E.map(x=>x.v)),fin=u.closed?u.final[st.id]:null;
      return `<div class="orow2" data-sid="${st.id}"><span class="on">${esc(SN[st.id])}</span><span class="ochips">${E.slice(-5).map(x=>`<i class="${x.d===todayISO()&&!u.closed?"t":""}">${oLbl(x.v,np)}</i>`).join("")}${E.length>5?`<i>+${E.length-5}</i>`:""}</span>${u.closed?`<span class="plak ${isBad(fin,c.set.system)?"bad":""}" ${RO()?"":`data-fin="${st.id}"`}>${num(fin)?fmtG(fin):"–"}</span>`:`<span class="oav">${a==null?"noch nichts":"Ø "+fmt2(a)}</span>`}</div>`}).join("")}</div>`;
  }
  h+=`<div class="tools" style="margin-top:2px">${u.closed?(RO()?"":`${oRun(c)?"":`<button class="btn" id="oreopen">Wieder öffnen</button>`}<button class="btn" id="oresend">${I.next}${u.sent?"Erneut senden …":"Senden …"}</button>`):(RO()?"":`<button class="btn pri" id="oend">Einheit beenden …</button>`)}<button class="btn ghost" id="odel" style="color:var(--red)">${RO()?"":"Einheit löschen"}</button></div>
   <div class="note">${wide?"Name anklicken = bewerten · Note in einer Zelle anklicken = ändern · • = mit Notiz":"Name antippen = bewerten"}${u.closed?" · festgelegte Note antippen = ändern":""}</div>`;
  $("#content").innerHTML=h;alignNums($("#content"));oBindTop(c);
  const q=x=>document.querySelector(x);
  document.querySelectorAll("[data-ou]").forEach(b=>b.onclick=()=>{view.ou=b.dataset.ou;renderOral(c)});
  if(q("#oren"))q("#oren").onclick=()=>{const n=prompt("Name der Einheit",u.name);if(n&&n.trim()){u.name=n.trim();save();renderOral(c)}};
  document.querySelectorAll(".og td.name,.orow2").forEach(el=>el.onclick=e=>{if(e.target.closest("[data-fin]"))return;const sid=el.closest("[data-sid]").dataset.sid;if(RO())return openOne(c,sid);oSheet(c,u,sid,null)});
  document.querySelectorAll(".og [data-eid]").forEach(b=>b.onclick=e=>{e.stopPropagation();if(RO())return;oSheet(c,u,b.closest("tr").dataset.sid,b.dataset.eid)});
  document.querySelectorAll(".og td.oc").forEach(td=>td.onclick=e=>{if(e.target.closest("[data-eid]")||RO())return;oSheet(c,u,td.closest("tr").dataset.sid,null,td.dataset.d)});
  document.querySelectorAll("[data-fin]").forEach(b=>b.onclick=e=>{e.stopPropagation();oEditFinal(c,u,b.dataset.fin)});
  if(q("#oend"))q("#oend").onclick=()=>oClose(c,u);if(q("#oend3"))q("#oend3").onclick=()=>oClose(c,u);
  if(q("#oresend"))q("#oresend").onclick=()=>oClose(c,u);
  if(q("#oreopen"))q("#oreopen").onclick=async()=>{if(!(await askYesNo("Einheit wieder öffnen?",`„${esc(u.name)}“ läuft dann wieder, du kannst weitere Einträge machen. Die festgelegten Noten bleiben als Ausgangswert erhalten${u.sent?" – im Notenbuch ändert sich erst etwas, wenn du erneut sendest":""}.`,"Ja, öffnen",false)))return;u.closed=false;u.end=null;save();renderOral(c)};
  if(q("#odel"))q("#odel").onclick=async()=>{if(RO())return;if(!(await askYesNo(`„${u.name}“ löschen?`,`Alle ${u.e.length} Einträge dieser Einheit gehen verloren. Noten, die schon im Notenbuch stehen, bleiben dort.`,"Ja, Einheit löschen")))return;o.units=o.units.filter(x=>x!==u);view.ou=null;save();renderOral(c)};
}
function oBindTop(c){const q=x=>document.querySelector(x);
  const nw=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");const n=prompt("Name der neuen Einheit (z. B. Thema)","Einheit "+(ORAL(c).units.length+1));if(n===null)return;const u=oNewUnit(c);if(n.trim())u.name=n.trim();view.ou=u.id;save();renderOral(c)};
  if(q("#onew"))q("#onew").onclick=nw;if(q("#onew2"))q("#onew2").onclick=nw;
  if(q("#oset"))q("#oset").onclick=()=>oSettings(c);
  if(q("#opaste"))q("#opaste").onclick=()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");oPaste(c)};
  if(q("#oprint"))q("#oprint").onclick=()=>oPrintDlg(c);
}
/* Bewerten: Pop-up mit 1–6 und + / ,5 / − (Notenpunkte: 0–15) */
function oSheet(c,u,sid,eid,date){
  const np=oNP(c);let cur=sid,edit=eid,base=null,mod="",d0=date||todayISO(),moreOpen=false,nt0="";
  const prevU=()=>{const us=ORAL(c).units;const i=us.indexOf(u);return us.slice(0,i).reverse().find(x=>x.closed)};
  const d=dialog(`<div id="osbox"></div>`,()=>{});d.classList.add("osheet");privacy(d);
  const load=()=>{nt0="";const e=edit&&u.e.find(x=>x.id===edit);if(e){d0=e.d;if(np){base=e.v;mod=""}else{const b=Math.round(e.v),f=Math.round((e.v-Math.floor(e.v+1e-9))*100);if(f===75){base=Math.floor(e.v)+1;mod="+"}else if(f===25){base=Math.floor(e.v);mod="-"}else if(f===50){base=Math.floor(e.v);mod="5"}else{base=b;mod=""}}}else{base=null;mod=""}};
  const val=()=>base==null?null:np?base:base+(mod==="+"?-.25:mod==="-"?.25:mod==="5"?.5:0);
  const okMod=m=>!(base===1&&m==="+")&&!(base===6&&(m==="-"||m==="5"));
  const draw=()=>{
    const i=c.students.findIndex(x=>x.id===cur),st=c.students[i],E=oEntries(u,cur),pu=prevU(),pf=pu&&pu.final[cur];
    const e=edit&&u.e.find(x=>x.id===edit);
    const us=ORAL(c).units,closed=us.filter(x=>x.closed&&x!==u),wideS=matchMedia("(min-width:700px)").matches;
    const tr=[...us.filter(x=>x.closed).map(x=>x.final[cur]),...(u.closed?[]:[avg(E.map(x=>x.v))])].filter(num);
    const trTxt=tr.length>1?(()=>{const dlt=tr[tr.length-1]-tr[tr.length-2],t=np?1:.25,w=np?(dlt>=t?"besser":dlt<=-t?"schlechter":"gleich"):(dlt<=-t?"besser":dlt>=t?"schlechter":"etwa gleich");return `Trend: ${tr.map(v=>fmtG(Math.round(v*100)/100)).join(" → ")} · ${w}`})():"";
    const opened=view.oOpen||(view.oOpen=new Set());
    const more=moreOpen||!!(e&&(e.n||e.d!==todayISO()))||d0!==todayISO();
    d.querySelector("#osbox").innerHTML=`<div class="dlg osh">
     <div class="ohead"><button class="ib onav" id="sp" ${i>0?"":"disabled"} aria-label="Vorherige Person">‹</button><div style="flex:1;text-align:center;min-width:0"><div class="oname" style="font-size:19px">${esc(st.v)} ${esc(st.n)}</div>
      <div class="note">${edit?`Eintrag vom ${dDMY(e.d)} ändern`:`${esc(u.name)}${u.closed?" · abgeschlossen":" · neuer Eintrag"}`}</div></div>
      <button class="ib onav" id="sn" ${i<c.students.length-1?"":"disabled"} aria-label="Nächste Person">›</button></div>
     ${np?`<div class="k6 np">${[...Array(16).keys()].reverse().map(n=>`<button class="ok ${base===n?"on":""}" data-b="${n}">${n}</button>`).join("")}</div>`
      :`<div class="k6">${[1,2,3,4,5,6].map(n=>`<button class="ok ${base===n?"on":""}" data-b="${n}">${n}</button>`).join("")}</div>
       <div class="k3">${[["+","+"],["5",",5"],["-","−"]].map(([m,l])=>`<button class="ok mod ${mod===m?"on2":""}" data-m="${m}" ${base!=null&&!okMod(m)?"disabled":""}>${l}</button>`).join("")}</div>`}
     <div class="obig">${val()==null?`<span class="note">Note wählen</span>`:`${oLbl(val(),np)}${np?" NP":""} <span class="note">${np?"":"= "+fmtG(val())}</span>`}</div>
     <button class="omore" id="smore">${I.cal}<span>${d0===todayISO()?"heute":dDMY(d0)}</span>·<span>${(e&&e.n)||nt0?esc((e&&e.n)||nt0):"Notiz +"}</span><b>${more?"▴":"▾"}</b></button>
     <div class="omorebox" ${more?"":"hidden"}><div class="row" style="gap:6px;align-items:center"><input type="date" id="sd" value="${d0}"><input type="text" id="snt" placeholder="Notiz (optional)" value="${esc(e?e.n||"":nt0)}" style="flex:1;min-width:120px"></div>
      <div class="row" style="gap:6px">${oLabels().map(t=>`<button class="pill2" data-nt="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>
     <div class="row" style="gap:8px">${edit?`<button class="btn" id="sdel" style="color:var(--red)">Löschen</button>`:`<button class="btn ghost" id="sx" title="Schließen ohne Eintrag">Abbrechen</button>${i<c.students.length-1?`<button class="btn" id="snx" title="Speichern und die nächste Person öffnen">Eintragen &amp; nächste ›</button>`:""}`}<button class="btn pri" id="sok" style="flex:1;justify-content:center" title="Speichern und zurück zur Liste">${edit?"Änderung speichern":"✓ Eintragen"}</button></div>
     <div class="ounits">
      <div class="ocard cur"><div class="ocardh"><b>${esc(u.name)}</b><span class="note">${E.length?`Ø ${fmt2(avg(E.map(x=>x.v)))} · ${E.length} Eintr${E.length===1?"ag":"äge"}`:"noch keine Einträge"}${u.closed?"":" · läuft"}</span></div>
       ${E.length?(wideS?`<div class="olist2">${[...E].reverse().map(x=>`<button class="olrow ${x.id===edit?"sel":""}" data-pick="${x.id}"><span class="note">${dDMY(x.d)}</span><b>${oLbl(x.v,np)}</b><span class="note">${esc(x.n||"")}</span><span class="note">›</span></button>`).join("")}</div>`
        :`<div class="ochips">${E.map(x=>`<button class="och ${x.id===edit?"sel":""}" data-pick="${x.id}">${oLbl(x.v,np)}<small> ${dDM(x.d)}</small>${x.n?"<sup>•</sup>":""}</button>`).join("")}</div>`):""}</div>
      ${[...closed].reverse().map(x=>{const XE=oEntries(x,cur),f=x.final[cur],op=opened.has(x.id);return `<div class="ocard"><button class="ocardh" data-uo="${x.id}"><b>${esc(x.name)}</b><span class="note">${XE.length} Eintr${XE.length===1?"ag":"äge"}</span><span class="plak ${isBad(f,c.set.system)?"bad":""}" style="margin-left:auto">${num(f)?fmtG(f):"–"}</span><span class="note">${op?"▴":"▾"}</span></button>
        ${op?`<div class="ochips">${XE.map(y=>`<span class="och ro" title="${esc(y.n||"")}">${oLbl(y.v,np)}<small> ${dDM(y.d)}</small>${y.n?"<sup>•</sup>":""}</span>`).join("")||`<span class="note">keine Einträge</span>`}</div>`:""}</div>`}).join("")}
      ${trTxt?`<div class="note" style="text-align:center">${trTxt}</div>`:""}
     </div></div>`;
    const q=x=>d.querySelector(x);
    q("#sp").onclick=()=>{cur=c.students[i-1].id;edit=null;load();draw()};q("#sn").onclick=()=>{cur=c.students[i+1].id;edit=null;load();draw()};
    d.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{edit=b.dataset.pick===edit?null:b.dataset.pick;load();draw()});
    d.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{base=+b.dataset.b;if(!okMod(mod))mod="";draw()});
    d.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mod=mod===b.dataset.m?"":b.dataset.m;draw()});
    d.querySelectorAll("[data-nt]").forEach(b=>b.onclick=()=>{const t=q("#snt");t.value=t.value?t.value+", "+b.dataset.nt:b.dataset.nt;nt0=t.value});
    q("#smore").onclick=()=>{moreOpen=!more;draw()};q("#snt").oninput=()=>{nt0=q("#snt").value};
    d.querySelectorAll("[data-uo]").forEach(b=>b.onclick=()=>{const id=b.dataset.uo;opened.has(id)?opened.delete(id):opened.add(id);draw()});
    q("#sd").onchange=()=>{d0=q("#sd").value||todayISO()};
    if(q("#sx"))q("#sx").onclick=()=>d.close();
    if(q("#sdel"))q("#sdel").onclick=()=>{u.e=u.e.filter(x=>x.id!==edit);edit=null;save();load();draw();renderOral(c)};
    const store=next=>{const v=val();if(v==null){toast("Bitte eine Note wählen");return}const n=q("#snt").value.trim(),dd=q("#sd").value||todayISO();
      if(edit){const e2=u.e.find(x=>x.id===edit);Object.assign(e2,{v,n,d:dd})}else u.e.push({id:uid(),sid:cur,d:dd,v,n,at:Date.now()});
      if(u.closed&&!u.end)u.end=dd;save();renderOral(c);
      if(edit){edit=null;load();draw();toast("Geändert");return}
      const who=c.students[i];
      if(next&&i<c.students.length-1){cur=c.students[i+1].id;load();draw();toast(`${who.v} ${who.n}: ${oLbl(v,oNP(c))} eingetragen`)}else{d.close();toast(`${who.v} ${who.n}: ${oLbl(v,oNP(c))} eingetragen`)}};
    q("#sok").onclick=()=>store(false);if(q("#snx"))q("#snx").onclick=()=>store(true);
  };
  d.addEventListener("keydown",e=>{if(e.target.matches("input"))return;if(/^[1-6]$/.test(e.key)&&!np){base=+e.key;draw()}if(e.key==="+"){mod=mod==="+"?"":"+";draw()}if(e.key==="-"){mod=mod==="-"?"":"-";draw()}if(e.key==="Enter")d.querySelector("#sok").click()});
  load();draw();
}
/* Einheit beenden / erneut senden: Vorschläge, anpassen, Ziel wählen */
function oClose(c,u){
  const np=oNP(c),hj=oUnitHJ(u),step=np?1:(c.set.oralRound==="buch"&&c.set.system==="Dezimal"?.1:.25);
  const fin={};c.students.forEach(st=>{fin[st.id]=num(u.final[st.id])?u.final[st.id]:oRound(c,oAvg(u,st.id))});
  const mKeys=targets(c).filter(t=>/^[12]m/.test(t[0]));
  const korr=KL().filter(L=>L.cls===c.id);
  const usedK=new Set(ORAL(c).units.filter(x=>x!==u&&x.sent&&x.sent.to==="buch").map(x=>x.sent.key));
  let to=u.sent?u.sent.to:"buch",key=u.sent&&u.sent.key||(mKeys.find(t=>+t[0][0]===hj&&!usedK.has(t[0])&&!c.students.some(s=>num(s.g[t[0]])))||mKeys.find(t=>+t[0][0]===hj&&!usedK.has(t[0]))||mKeys.find(t=>!usedK.has(t[0]))||mKeys[0]||[])[0],kid=u.sent&&u.sent.kid||(korr[0]&&korr[0].id);
  const d=dialog(`<div id="ocbox"></div>`,()=>{});d.classList.add("onedlg");privacy(d);
  const draw=()=>{
    const rows=c.students.map(st=>{const E=oEntries(u,st.id),a=avg(E.map(x=>x.v));return {st,E,a}});
    d.querySelector("#ocbox").innerHTML=`<div class="dlg">
     <div class="ohead"><div style="flex:1"><div class="rubric">${esc(c.name)} ${esc(c.fach)}</div><h2 style="margin:0">${u.closed?esc(u.name)+" · Noten":esc(u.name)+" beenden"}</h2></div><button class="ib" id="cx" aria-label="Schließen">✕</button></div>
     <p class="note" style="margin:0">${dDMY(u.start)}–${dDMY(u.end||todayISO())} · ${oDates(u).length} Stunden · Vorschlag = Ø der Einträge, ${np?"auf ganze Punkte":step===.1?"auf Zehntel":"auf Viertelnoten"} gerundet. Mit + (besser) / − (schlechter) oder direkt im Feld anpassen; leer = keine Note.</p>
     <div class="prev" style="max-height:min(52vh,460px)"><table style="width:100%"><thead><tr><th style="text-align:left">Name</th><th style="text-align:left" class="owide2">Einträge</th><th style="text-align:right">Ø (Anz.)</th><th style="text-align:center">Note</th></tr></thead><tbody>
     ${rows.map(({st,E,a})=>`<tr><td><b>${esc(st.n)}</b>, ${esc(firstGiven(st.v))}</td><td class="owide2"><span class="ochips">${E.map(x=>`<i title="${dDMY(x.d)}">${oLbl(x.v,np)}</i>`).join("")}</span></td><td style="text-align:right" class="note">${a==null?"–":fmt2(a)} (${E.length})</td>
       <td style="white-space:nowrap;text-align:center"><button class="ib ost" data-up="${st.id}" aria-label="schlechter" title="eine Stufe schlechter">−</button><input class="ofin ${num(fin[st.id])&&num(oRound(c,a))&&Math.abs(fin[st.id]-oRound(c,a))>1e-9?"chg":""}" data-fi="${st.id}" value="${num(fin[st.id])?fmtG(fin[st.id]):""}" inputmode="decimal" placeholder="–"><button class="ib ost" data-dn="${st.id}" aria-label="besser" title="eine Stufe besser">+</button></td></tr>`).join("")}</tbody></table></div>
     <div class="rubric">Senden an</div>
     <div class="row" style="gap:10px;align-items:center"><span class="seg"><button class="${to==="buch"?"on":""}" data-to="buch">Notenbuch</button><button class="${to==="korr"?"on":""}" data-to="korr">Korrektur</button><button class="${to==="none"?"on":""}" data-to="none">nur festlegen</button></span>
      ${to==="buch"?`<select id="ckey">${mKeys.map(([k,l])=>{const n=c.students.filter(s=>num(s.g[k])).length;return `<option value="${k}" ${k===key?"selected":""}>${l}${n?` (${n} belegt)`:""}</option>`}).join("")}</select>`:""}
      ${to==="korr"&&korr.length?`<select id="ckid">${korr.map(L=>`<option value="${L.id}" ${L.id===kid?"selected":""}>${esc(L.name)}</option>`).join("")}</select><span class="note">→ Spalte „mdl. Note“</span>`:""}</div>
     ${to==="korr"&&!korr.length?`<div class="kswarn">Für ${esc(c.name)} ist noch keine Korrektur erstellt – diese zuerst unter „Korrektur“ einrichten. Bis dahin kannst du die Noten „nur festlegen“ und später senden.</div>`:""}
     <div class="row" style="justify-content:flex-end"><button class="btn" id="cx2">Abbrechen</button><button class="btn pri" id="cgo">${to==="none"?"Festlegen":"Festlegen und senden"}</button></div></div>`;
    const q=x=>d.querySelector(x);
    q("#cx").onclick=q("#cx2").onclick=()=>d.close();
    d.querySelectorAll("[data-fi]").forEach(inp=>inp.onchange=()=>{const p=oParse(inp.value,np);if(p.err){inp.classList.add("err");toast("Keine gültige Note");return}fin[inp.dataset.fi]=p.v;draw()});
    const stepF=(sid,dir)=>{const v=fin[sid];const lo=np?0:1,hi=np?15:6;let x=num(v)?v:num(oAvg(u,sid))?oRound(c,oAvg(u,sid)):(np?8:3);x=Math.round((x+dir*step)*100)/100;fin[sid]=Math.max(lo,Math.min(hi,x));draw()};
    d.querySelectorAll("[data-dn]").forEach(b=>b.onclick=()=>stepF(b.dataset.dn,np?1:-1));d.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>stepF(b.dataset.up,np?-1:1));
    d.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{to=b.dataset.to;draw()});
    if(q("#ckey"))q("#ckey").onchange=()=>key=q("#ckey").value;if(q("#ckid"))q("#ckid").onchange=()=>kid=q("#ckid").value;
    q("#cgo").onclick=async()=>{
      if(to==="korr"&&!korr.length){toast("Noch keine Korrektur – erst einrichten oder „nur festlegen“");return}
      if(to==="buch"&&!key){toast("Die Klasse hat keine Spalte für mündliche Noten");return}
      const vals={};c.students.forEach(st=>{if(num(fin[st.id]))vals[st.id]=fin[st.id]});
      u.final=vals;u.closed=true;if(!u.end)u.end=oDates(u).slice(-1)[0]||todayISO();
      let msg=`${u.name} festgelegt`;
      if(to==="buch"){const occ=c.students.filter(st=>num(vals[st.id])&&num(st.g[key])&&Math.abs(st.g[key]-vals[st.id])>1e-9&&!(u.sent&&u.sent.to==="buch"&&u.sent.key===key&&u.sent.vals&&Math.abs((u.sent.vals[st.id]??-9)-st.g[key])<1e-9));
        let over=true;if(occ.length)over=await askYesNo("Spalte schon belegt",`In ${esc(c.name)} · ${esc(kKeyLabel(c,key))} stehen bei <b>${occ.length}</b> Schüler:in${occ.length>1?"nen":""} andere Noten (${occ.slice(0,4).map(st=>esc(st.v)+" "+fmtG(st.g[key])).join(", ")}${occ.length>4?" …":""}). Überschreiben?`,"Ja, überschreiben",false,"Nein, nur leere Felder");
        let n=0;c.students.forEach(st=>{const v=vals[st.id];if(!num(v))return;if(num(st.g[key])&&!over&&occ.includes(st))return;let w=v;if(!np&&c.set.system==="Noten")w=rq(v,.25);st.g[key]=w;n++});
        u.sent={to:"buch",key,at:Date.now(),vals:{...vals}};msg+=` · ${n} Noten nach ${c.name} · ${kKeyLabel(c,key)}`}
      else if(to==="korr"){const L=KL().find(x=>x.id===kid);kSyncStudents(L);let n=0,keep=0;
        L.rows.forEach((r,i)=>{if(!r.sid||!num(vals[r.sid]))return;if(r.mdl!=null&&Math.abs(r.mdl-vals[r.sid])>1e-9&&!(u.sent&&u.sent.kid===kid)){keep++}r.mdl=vals[r.sid];n++});
        u.sent={to:"korr",kid,at:Date.now(),vals:{...vals}};msg+=` · ${n} mdl. Noten in „${L.name}“`;if(L.sents&&L.sents.mdl)msg+=" – Übernahme ins Notenbuch dort bestätigen"}
      save();d.close();renderOral(c);toast(msg)};
  };
  draw();
}
async function oEditFinal(c,u,sid){
  const np=oNP(c),st=c.students.find(x=>x.id===sid),old=u.final[sid];
  const v=prompt(`${st.v} ${st.n} · ${u.name}\nFestgelegte Note (leer = keine):`,num(old)?fmtG(old):"");if(v===null)return;
  const p=oParse(v,np);if(p.err)return toast("Keine gültige Note");
  if(p.v==null)delete u.final[sid];else u.final[sid]=p.v;
  if(u.sent&&num(p.v)){const where=u.sent.to==="buch"?`${c.name} · ${kKeyLabel(c,u.sent.key)}`:`Korrektur „${(KL().find(L=>L.id===u.sent.kid)||{}).name||"?"}“`;
    if(await askYesNo("Auch dort ändern?",`Die Note war schon gesendet an <b>${esc(where)}</b>. Dort ebenfalls ${fmtG(p.v)} eintragen?`,"Ja, ändern",false)){
      if(u.sent.to==="buch")st.g[u.sent.key]=p.v;else{const L=KL().find(x=>x.id===u.sent.kid);const r=L&&L.rows.find(r=>r.sid===sid);if(r)r.mdl=p.v}u.sent.vals[sid]=p.v}}
  save();renderOral(c)}
function oSettings(c){
  dialog(`<h2>Mündlich · ${esc(c.name)}</h2><div class="grid2">
   <label>Vorschlag runden<select id="or"><option value="viertel" ${(c.set.oralRound||"viertel")==="viertel"?"selected":""}>auf Viertelnoten</option><option value="buch" ${c.set.oralRound==="buch"?"selected":""}>wie im Notenbuch (${({Noten:"Viertel",Dezimal:"Zehntel",NP:"ganze NP"})[c.set.system]})</option></select></label>
   <label>Hinweis „Einheit beenden?“<select id="oh">${[0,4,6,8,10,12,15,20].map(n=>`<option value="${n}" ${n===(+c.set.oralHint||0)?"selected":""}>${n?"nach "+n+" Stunden":"aus"}</option>`).join("")}</select></label></div>
   <p class="note" style="margin:0">Gezählt werden Stunden, an denen mindestens ein Eintrag gemacht wurde.</p>
   <div class="rubric">Notiz-Labels · für alle Klassen</div><div id="olab"></div>
   <div class="row" style="gap:6px"><input type="text" id="olnew" placeholder="Neues Label, z. B. Hausaufgabe vergessen" style="flex:1;min-width:160px;border:1px solid var(--line2);border-radius:4px;padding:7px 9px;background:var(--inp);color:var(--ink)"><button class="btn" id="oladd">${I.plus}Hinzufügen</button></div>
   <p class="note" style="margin:0">Labels sind nur Schnelltasten für die Notiz. Bereits gespeicherte Notizen ändern sich nicht.</p>
   <div class="row" style="justify-content:flex-end"><button class="btn" id="ox">Abbrechen</button><button class="btn pri" id="oo">Speichern</button></div>`,d=>{
    const q=x=>d.querySelector(x);let L=[...oLabels()];
    const drawL=()=>{q("#olab").innerHTML=L.length?L.map((t,i)=>`<div class="olab"><input value="${esc(t)}" data-li="${i}" aria-label="Label ${i+1}"><button class="ib" data-lu="${i}" ${i?"":"disabled"} aria-label="nach oben">↑</button><button class="ib" data-ld="${i}" ${i<L.length-1?"":"disabled"} aria-label="nach unten">↓</button><button class="ib" data-lx="${i}" aria-label="Label löschen" style="color:var(--red)">✕</button></div>`).join(""):`<div class="note">Keine Labels – die Notiz wird dann frei getippt.</div>`;
      d.querySelectorAll("[data-li]").forEach(x=>x.oninput=()=>L[+x.dataset.li]=x.value);
      d.querySelectorAll("[data-lu]").forEach(x=>x.onclick=()=>{const i=+x.dataset.lu;[L[i-1],L[i]]=[L[i],L[i-1]];drawL()});
      d.querySelectorAll("[data-ld]").forEach(x=>x.onclick=()=>{const i=+x.dataset.ld;[L[i+1],L[i]]=[L[i],L[i+1]];drawL()});
      d.querySelectorAll("[data-lx]").forEach(x=>x.onclick=()=>{L.splice(+x.dataset.lx,1);drawL()})};
    const add=()=>{const t=q("#olnew").value.trim();if(!t)return;if(L.some(x=>x.trim().toLowerCase()===t.toLowerCase()))return toast("Label gibt es schon");L.push(t);q("#olnew").value="";drawL()};
    q("#oladd").onclick=add;q("#olnew").onkeydown=e=>{if(e.key==="Enter")add()};drawL();
    q("#ox").onclick=()=>d.close();q("#oo").onclick=()=>{c.set.oralRound=q("#or").value;c.set.oralHint=+q("#oh").value;DB.oralLabels=[...new Set(L.map(x=>x.trim()).filter(Boolean))];save();d.close();renderOral(c)}});
}
/* Aus Excel einfügen: Kopfzeile mit Daten (TT.MM. oder TT.MM.JJJJ), dann Nachname, Vorname, Noten */
function oDate(s,u){s=String(s||"").trim();let m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})?$/);if(m){let y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):null;
  if(!y){const sy=+u.start.slice(0,4),sm=+u.start.slice(5,7);y=+m[2]<sm&&sm>=8?sy+1:sy}return `${y}-${String(m[2]).padStart(2,"0")}-${String(m[1]).padStart(2,"0")}`}
  m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?s:null}
function oPaste(c){
  const u=oRun(c)||ORAL(c).units.find(x=>x.id===view.ou);const np=oNP(c);
  dialog(`<h2>Aus Excel einfügen · ${esc(u.name)}</h2>
  <p style="margin:0;color:var(--mut)">Markiere in Excel die Tabelle <b>mit Kopfzeile</b>: Spalte A Nachname, B Vorname, ab C je Stunde eine Spalte mit dem Datum oben (z. B. 17.12.). Erlaubt sind 2, 2+, 2-, 2,5 oder 2,25. Formel- und Ø-Spalten werden übersprungen.</p>
  <textarea id="opt" placeholder="Hier einfügen …"></textarea><div id="opp"></div>
  <div class="row" style="justify-content:space-between"><span class="note" id="opi"></span><span class="row"><button class="btn" id="opx">Abbrechen</button><button class="btn pri" id="opg">Einfügen</button></span></div>`,d=>{
    const q=x=>d.querySelector(x);let P=[];
    const parse=()=>{const rows=q("#opt").value.replace(/\r/g,"").replace(/\n+$/,"").split("\n").map(l=>l.split("\t"));P=[];if(rows.length<2){q("#opp").innerHTML="";q("#opi").textContent="";return}
      const hd=rows[0],cols=hd.map((h,i)=>i>=2?oDate(h,u):null);const list=c.students.map(s=>({id:s.id,n:s.n,v:s.v})),used=new Set();let bad=0,miss=0;
      rows.slice(1).forEach(r=>{if(!r.some(x=>x&&x.trim()))return;const M=kMatch(list,r[0],r[1],used);if(M.s)used.add(M.s.id);else{miss++;return}
        cols.forEach((dt,i)=>{if(!dt)return;const x=(r[i]||"").trim();if(!x)return;const p=oParse(x,np);if(p.err){bad++;return}P.push({sid:M.s.id,d:dt,v:p.v,n:M.s.n+", "+M.s.v})})});
      const dates=[...new Set(P.map(p=>p.d))].sort();
      q("#opp").innerHTML=P.length?`<div class="note">${dates.length} Datumsspalten: ${dates.map(dDM).join(" · ")}</div>`:`<div class="kswarn">Keine Noten erkannt – ist die Kopfzeile mit den Daten mit markiert?</div>`;
      q("#opi").textContent=`${P.length} Noten${miss?` · ${miss} Namen nicht gefunden`:""}${bad?` · ${bad} ungültige Werte übersprungen`:""}`};
    q("#opt").addEventListener("input",parse);q("#opx").onclick=()=>d.close();
    q("#opg").onclick=()=>{if(!P.length)return;let n=0,dup=0;P.forEach(p=>{if(u.e.some(x=>x.sid===p.sid&&x.d===p.d&&Math.abs(x.v-p.v)<1e-9)){dup++;return}u.e.push({id:uid(),sid:p.sid,d:p.d,v:p.v,n:"",at:Date.now()});n++});
      const ds=oDates(u);if(ds[0]&&ds[0]<u.start)u.start=ds[0];save();d.close();renderOral(c);toast(`${n} Noten eingefügt${dup?` · ${dup} schon vorhanden`:""}`)};
  });
}
/* Drucken / Excel: eine, mehrere oder alle Einheiten */
function oPrintDlg(c){
  const us=ORAL(c).units;const sel=new Set([view.ou||us[us.length-1].id]);
  dialog(`<h2>Mündlich drucken / exportieren · ${esc(c.name)}</h2>
  <div class="row" style="justify-content:space-between"><div class="rubric">Einheiten</div><span><button class="btn ghost" id="pa" style="padding:3px 6px">alle</button><button class="btn ghost" id="pn" style="padding:3px 6px">keine</button></span></div>
  <div style="border:1px solid var(--line);border-radius:4px">${us.map(u=>`<label style="flex-direction:row;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid var(--line);color:var(--ink);font-size:13px"><input type="checkbox" data-pu="${u.id}" ${sel.has(u.id)?"checked":""}><b style="font-weight:600">${esc(u.name)}</b><span class="note">${dDMY(u.start)}${u.end?"–"+dDMY(u.end):" · läuft"} · ${u.e.length} Einträge</span></label>`).join("")}</div>
  <label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="pe" checked> bei mehreren Einheiten Einzelnoten klein mit anzeigen</label>
  <p class="note" style="margin:0">Eine Einheit: je Stunde eine Spalte mit Datum. Mehrere: je Einheit die Note (bzw. der Schnitt, solange sie läuft), darunter klein die Einzelnoten mit Datum.</p>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="px">Schließen</button><button class="btn" id="pxl">${I.exp}Excel</button><button class="btn pri" id="pgo">${I.print}Drucken / PDF</button></div>`,d=>{
    const q=x=>d.querySelector(x),cb=()=>d.querySelectorAll("[data-pu]");
    cb().forEach(x=>x.onchange=()=>x.checked?sel.add(x.dataset.pu):sel.delete(x.dataset.pu));
    q("#pa").onclick=()=>cb().forEach(x=>{x.checked=true;sel.add(x.dataset.pu)});q("#pn").onclick=()=>cb().forEach(x=>{x.checked=false;sel.delete(x.dataset.pu)});
    q("#px").onclick=()=>d.close();
    const chosen=()=>us.filter(u=>sel.has(u.id));
    q("#pgo").onclick=()=>{const L=chosen();if(!L.length)return toast("Keine Einheit gewählt");const html=oPrintHTML(c,L,q("#pe").checked);
      const m=measureHTML(html,"hoch"),orient=m.scale<0.9?"quer":"hoch",m2=orient==="quer"?measureHTML(html,"quer"):m;
      $("#print").innerHTML=`<style>@page{size:A4 ${orient==="quer"?"landscape":"portrait"};margin:12mm}</style>`+oPrintHTML(c,L,q("#pe").checked,m2.scale);d.close();doPrint()};
    q("#pxl").onclick=()=>{const L=chosen();if(!L.length)return toast("Keine Einheit gewählt");oExcel(c,L)};
  });
}
function oPrintHTML(c,us,small,zoom){
  const np=oNP(c),date=new Date().toLocaleDateString("de-DE"),z=zoom&&zoom<0.999?` style="zoom:${zoom.toFixed(3)}"`:"";
  const head=(t)=>`<div class="pl"></div><div class="ph"><div><div class="pr">MÜNDLICHE NOTEN · ${esc(c.name)} ${esc(c.fach).toUpperCase()} · SCHULJAHR ${esc(Y().name)}</div><h3>${t}</h3></div><div class="pm">${kuerzelHTML()}Stand ${date}</div></div>`;
  const val=(u,st)=>u.closed?u.final[st.id]:oAvg(u,st.id);
  if(us.length===1){const u=us[0],ds=oDates(u);
    return `<section class="pp">${head(esc(u.name)+` <span style="font-size:11pt;font-weight:400;color:#5E6766">${dDMY(u.start)}–${u.end?dDMY(u.end):"läuft"}</span>`)}<table${z}><thead><tr><th>Nr.</th><th class="l">Name</th>${ds.map((d,i)=>`<th class="${i===0?"sp":""}">${dDM(d)}</th>`).join("")}<th class="sp">Ø</th><th>Anz.</th><th class="z">${u.closed?"Note":"Vorschlag"}</th></tr></thead><tbody>
     ${c.students.map((st,i)=>{const E=oEntries(u,st.id),a=avg(E.map(x=>x.v)),f=u.closed?u.final[st.id]:oRound(c,a);return `<tr><td style="color:#8A9291">${i+1}</td><td class="l"><b>${esc(st.n)}</b>, ${esc(st.v)}</td>${ds.map((d,j)=>`<td class="${j===0?"sp":""}">${E.filter(x=>x.d===d).map(x=>oLbl(x.v,np)).join(" / ")}</td>`).join("")}<td class="sp" style="color:#5E6766">${a==null?"":fmt2(a)}</td><td style="color:#5E6766">${E.length||""}</td><td class="z">${num(f)?`<span class="${isBad(f,c.set.system)?"b":""}">${fmtG(f)}</span>`:""}</td></tr>`}).join("")}</tbody></table>
     <div class="foot"><div>${u.closed?`Festgelegt am ${dDMY(u.end)}`:"Einheit läuft – Vorschlag = gerundeter Schnitt"}${u.sent?` · gesendet an ${u.sent.to==="buch"?esc(kKeyLabel(c,u.sent.key)):"Korrektur"}`:""}</div></div></section>`}
  return `<section class="pp">${head(us.length===ORAL(c).units.length?"Alle Einheiten":us.length+" Einheiten")}<table${z}><thead><tr><th>Nr.</th><th class="l">Name</th>${us.map((u,i)=>`<th class="${i===0?"sp":""}" style="text-align:left">${esc(u.name)}<br><span style="color:#5E6766;font-weight:400">${dDM(u.start)}–${u.end?dDM(u.end):"…"}${u.closed?"":" · Ø"}</span></th>`).join("")}<th class="sp t">Ø Einheiten</th></tr></thead><tbody>
   ${c.students.map((st,i)=>{const vs=us.map(u=>val(u,st));return `<tr><td style="color:#8A9291">${i+1}</td><td class="l"><b>${esc(st.n)}</b>, ${esc(st.v)}</td>${us.map((u,j)=>{const v=vs[j],E=oEntries(u,st.id);return `<td class="${j===0?"sp":""}" style="vertical-align:top;text-align:left"><b class="${isBad(v,c.set.system)?"b":""}">${num(v)?(u.closed?fmtG(v):fmt2(v)):""}</b>${small&&E.length?`<div style="font-size:6.5pt;color:#5E6766;white-space:normal;max-width:110pt;line-height:1.3">${E.map(x=>`${oLbl(x.v,np)}<span style="color:#8A9291"> ${dDM(x.d)}</span>`).join(" · ")}</div>`:""}</td>`}).join("")}<td class="sp t">${fmt2(avg(vs))}</td></tr>`}).join("")}</tbody></table>
   <div class="foot"><div>Laufende Einheiten zeigen den Schnitt der bisherigen Einträge.</div></div></section>`;
}
async function oExcel(c,us){
  if(!window.ExcelJS)return toast("Excel-Modul lädt noch …");const np=oNP(c);
  const wb=new ExcelJS.Workbook();wb.creator=NAME;const F={name:"Aptos",size:10};
  for(const u of us){let sn=u.name.replace(/[\\/?*\[\]:]/g,"-").slice(0,31)||"Einheit",k=2;while(wb.getWorksheet(sn))sn=sn.slice(0,28)+" "+(k++);
    const ws=wb.addWorksheet(sn,{views:[{state:"frozen",xSplit:2,ySplit:3}]}),ds=oDates(u);
    ws.getCell("A1").value=`Mündlich · ${c.name} ${c.fach} · ${u.name} (${dDMY(u.start)}–${u.end?dDMY(u.end):"läuft"})`;ws.getCell("A1").font={...F,size:13,bold:true,color:{argb:"FF3E5C5A"}};
    const hd=["Nachname","Vorname",...ds.map(d=>dDMY(d)),"Ø","Anzahl",u.closed?"Note":"Vorschlag"];hd.forEach((t,i)=>{const x=ws.getCell(3,i+1);x.value=t;x.font={...F,bold:true,color:{argb:"FF3E5C5A"}};x.border={bottom:{style:"medium",color:{argb:"FF3E5C5A"}}}});
    c.students.forEach((st,i)=>{const r=4+i,E=oEntries(u,st.id);ws.getCell(r,1).value=st.n;ws.getCell(r,2).value=st.v;
      ds.forEach((d,j)=>{const es=E.filter(x=>x.d===d);if(es.length)ws.getCell(r,3+j).value=es.length===1?es[0].v:avg(es.map(x=>x.v))});
      const c1=ws.getCell(r,3).address,c2=ws.getCell(r,2+Math.max(1,ds.length)).address;
      ws.getCell(r,3+ds.length).value=ds.length?{formula:`IFERROR(AVERAGE(${c1}:${c2}),"")`}:null;ws.getCell(r,3+ds.length).numFmt="0.00";
      ws.getCell(r,4+ds.length).value=E.length;const f=u.closed?u.final[st.id]:oRound(c,oAvg(u,st.id));ws.getCell(r,5+ds.length).value=num(f)?f:null;ws.getCell(r,5+ds.length).font={...F,bold:true};
      ws.getRow(r).eachCell(x=>{x.font={...F,...(x.font||{})}})});
    ws.getColumn(1).width=18;ws.getColumn(2).width=14;for(let j=0;j<ds.length+3;j++)ws.getColumn(3+j).width=9}
  const buf=await wb.xlsx.writeBuffer();download(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${DATEI}_muendlich_${c.name.replace(/\W+/g,"-")}_${new Date().toLocaleDateString("sv")}.xlsx`);
}
