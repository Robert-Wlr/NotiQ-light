"use strict";
/* ================== Einzelansicht Notenbuch (mit Verlauf, Zielnote, Schülerakte) ================== */
function gradeSteps(sys){return sys==="NP"?[...Array(16).keys()]:sys==="Dezimal"?[...Array(51).keys()].map(i=>Math.round((1+i/10)*10)/10):[...Array(21).keys()].map(i=>1+i/4)}
/* Welche Note braucht es in der nächsten offenen Klassenarbeit für eine Zielnote? (übrige Noten unverändert) */
function needFor(c,st,target){
  const s=c.set,jahr=s.ausgabe==="Jahresschnitt",hn=hjNowG();
  const free=h=>KEYS(s,h).filter(k=>k.t==="ka").map(k=>h+k.k).find(k=>!num(st.g[k]));
  const key=free(hn)||(hn===1?free(2):null);if(!key)return {msg:"Keine offene Klassenarbeit-Spalte mehr."};
  const h=+key[0],fin=r=>jahr?r.zj:r["n"+h],ok=v=>num(v)&&(s.system==="NP"?v>=target-1e-9:v<=target+1e-9);
  const steps=gradeSteps(s.system),worstFirst=s.system==="NP"?steps:[...steps].reverse();
  let need=null;for(const x of worstFirst){const r=calc({...st,g:{...st.g,[key]:x},man:{}},s);if(ok(fin(r))){need=x;break}}
  const lab=`${KEYS(s,h).find(k=>h+k.k===key).l} · ${h}. HJ`,what=jahr?"Zeugnis":`Note ${h}. HJ`;
  if(need===null)return {key,lab,msg:`${what} ${fmtG(target)} ist mit einer Klassenarbeit allein nicht mehr erreichbar.`,cls:"bad"};
  if(need===worstFirst[0])return {key,lab,msg:`${what} ${fmtG(target)} ist schon sicher – egal, wie ${lab} ausfällt.`,cls:"ok"};
  return {key,lab,need,msg:`In <b>${esc(lab)}</b> reicht eine <b>${fmtG(need)}</b>${s.system==="NP"?" NP":""} für ${what} ${fmtG(target)}.`,cls:"ok"};
}
function gradePts(s,st){const pts=[];for(const hj of [1,2])for(const k of KEYS(s,hj)){if(k.t==="vok")continue;const v=st.g[hj+k.k];if(num(v))pts.push({v,t:k.t==="m"?"m":"ka",l:`${k.l} · ${hj}. HJ`})}return pts}
/* Tabelle „Was wird noch gebraucht?“ für den Druck */
function needTable(c,st){const s=c.set,jahr=s.ausgabe==="Jahresschnitt";
  const T=s.system==="NP"?[15,13,10,7,5]:[1,2,3,4];
  const rs=T.map(t=>({t,r:needFor(c,st,t)}));
  if(!rs[0].r.key)return `<div style="font-size:9pt;color:#5E6766">Keine offene Klassenarbeit-Spalte mehr – die Endnote hängt nur noch an den vorhandenen Noten.</div>`;
  const lab=rs[0].r.lab,what=jahr?"Zeugnis":`Note ${rs[0].r.key[0]}. HJ`;
  return `<table style="width:auto;min-width:60%"><thead><tr><th class="l">${what}</th><th class="l">nötig in ${esc(lab)}</th></tr></thead><tbody>${rs.map(({t,r})=>`<tr><td class="l"><b>${fmtG(t)}</b>${s.system==="NP"?" NP":""}</td><td class="l">${r.need!==undefined&&r.need!==null?`mindestens <b>${fmtG(r.need)}</b>${s.system==="NP"?" NP":""}`:/sicher/.test(r.msg)?"schon sicher":"nicht mehr erreichbar"}</td></tr>`).join("")}</tbody></table>
  <div style="font-size:7.5pt;color:#5E6766;margin-top:3pt">Annahme: alle übrigen Noten bleiben unverändert.</div>`}
function sparkSVG(pts,sys,w,h,pr){ // pts:[{v,t,l}] · pr: schwarz-weiß für den Druck
  if(!pts.length)return `<div class="note">Noch keine Noten.</div>`;
  const C=pr?{line:"#D5DAD9",faint:"#6B7473",pet:"#1E2524",hon:"#1E2524",bg:"#FFFFFF",bad:"#EEEEEE"}:{line:"var(--line)",faint:"var(--faint)",pet:"var(--pet)",hon:"var(--hon-b)",bg:"var(--bg)",bad:"var(--red-l)"};
  const np=sys==="NP",lo=np?0:1,hi=np?15:6,Yp=v=>np?6+(hi-v)/(hi-lo)*(h-16):6+(v-lo)/(hi-lo)*(h-16);
  const X=i=>pts.length===1?w/2:14+i*(w-28)/(pts.length-1);
  let acc=[],run=[];pts.forEach(p=>{acc.push(p.v);run.push(acc.reduce((a,b)=>a+b,0)/acc.length)});
  const grid=(np?[15,10,5,0]:[1,2,3,4,5,6]).map(g=>`<line x1="0" x2="${w}" y1="${Yp(g)}" y2="${Yp(g)}" stroke="${C.line}" stroke-width="1"/><text x="2" y="${Yp(g)-2}" font-size="9" fill="${C.faint}">${g}</text>`).join("");
  const bad=np?Yp(5):Yp(4.5);
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Notenverlauf"><rect x="0" y="${np?bad:bad}" width="${w}" height="${np?h-bad:h-bad}" fill="${C.bad}" opacity="${pr?1:.55}"/>${grid}
  <polyline fill="none" stroke="${C.hon}" stroke-width="${pr?1.2:2}" stroke-dasharray="4 3" points="${run.map((v,i)=>X(i)+","+Yp(v)).join(" ")}"/>
  <polyline fill="none" stroke="${C.pet}" stroke-width="1.5" points="${pts.map((p,i)=>X(i)+","+Yp(p.v)).join(" ")}"/>
  ${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Yp(p.v)}" r="${p.t==="ka"?4.5:3.5}" fill="${p.t==="ka"?C.pet:C.bg}" stroke="${C.pet}" stroke-width="1.5"><title>${esc(p.l)}: ${fmtG(p.v)}</title></circle>`).join("")}</svg>`;
}
function openOne(c,sid){
  const s=c.set,jahr=s.ausgabe==="Jahresschnitt";view.oneSid=sid;
  const old=document.getElementById("onedlg");if(old)old.remove();
  const d=dialog(`<div id="onebox"></div>`,()=>{});d.id="onedlg";d.classList.add("onedlg");privacy(d);
  const draw=()=>{
    const i=c.students.findIndex(x=>x.id===view.oneSid),st=c.students[i],r=calc(st,s),risk=riskOf(st,s,r);
    const pts=gradePts(s,st);
    const tile=(lab,val,cls)=>`<div class="otile ${cls||""}"><span>${lab}</span><b>${val}</b></div>`;
    const tgOpts=(s.system==="NP"?[15,13,10,7,5,4]:[1,2,3,4]);
    const fz=jahr?r.zj:r.n2,dflt=num(fz)?(s.system==="NP"?tgOpts.filter(g=>g>fz).pop():tgOpts.filter(g=>g<fz).pop()):undefined;
    const tg=view.oneTarget&&tgOpts.includes(view.oneTarget)?view.oneTarget:(dflt!==undefined?dflt:(s.system==="NP"?5:4));
    const nd=needFor(c,st,tg);
    const list=hj=>KEYS(s,hj).map(k=>{const v=k.t==="vok"?r["vok"+hj]:st.g[hj+k.k],ms=k.t!=="vok"&&missOpen(st,hj+k.k);
      return `<div class="orow"><span>${k.l}</span><b class="${isBad(v,s.system)?"bad":""} ${ms?"miss":""}">${ms?"fehlt":k.t==="vok"?fmt2(v)||"–":fmtG(v)||"–"}</b></div>`}).join("")+`<div class="orow sum"><span>Ø ${hj}. HJ</span><b>${fmt2(r["o"+hj])||"–"}</b></div>`;
    const notes=(st.notes||[]).slice().sort((a,b)=>b.d.localeCompare(a.d));
    d.querySelector("#onebox").innerHTML=`<div class="dlg onewrap">
     <div class="ohead"><button class="ib onav" id="op" aria-label="Vorherige Person" ${i>0?"":"disabled"}>‹</button>
      <div style="flex:1;min-width:0"><div class="rubric">${esc(c.name)} ${esc(c.fach)} · ${i+1} von ${c.students.length}</div><h2 class="oname">${esc(st.v)} ${esc(st.n)}${risk?` <span class="obadge">gefährdet</span>`:""}</h2></div>
      <button class="ib onav" id="on" aria-label="Nächste Person" ${i<c.students.length-1?"":"disabled"}>›</button><button class="ib" id="ox" aria-label="Schließen">✕</button></div>
     <div class="otiles">${jahr?tile("Ø Jahr",fmt2(r.oj)||"–",isBad(r.oj,s.system)?"bad":"")+tile("Tendenz 1. HJ",fmt2(r.f1)||"–","hon")+tile("Zeugnis",fmtG(r.fj)||"–","pet"+(isBad(r.fj,s.system)?" bad":"")):tile("Note 1. HJ",fmtG(r.f1)||"–","hon")+tile("Ø 2. HJ",fmt2(r.o2)||"–")+tile("Note 2. HJ",fmtG(r.f2)||"–","pet")}</div>
     <div class="ocols"><section><div class="rubric">1. Halbjahr</div>${list(1)}</section><section><div class="rubric">2. Halbjahr</div>${list(2)}</section></div>
     <section><div class="rubric">Notenverlauf <span class="note" style="letter-spacing:0;text-transform:none;font-weight:400">· ● Klassenarbeit ○ mündlich · gestrichelt: laufender Schnitt</span></div>${sparkSVG(pts,s.system,700,130)}</section>
     <section class="oneed"><div class="rubric">Was braucht ${esc(firstGiven(st.v))} noch?</div>
      <div class="row" style="gap:8px;align-items:center"><span class="note">Ziel ${jahr?"Zeugnis":"Halbjahresnote"}</span><span class="seg">${tgOpts.map(g=>`<button class="${g===tg?"on":""}" data-tg="${g}">${g}</button>`).join("")}</span></div>
      <div class="fitnote ${nd.cls||"warn"}" style="margin-top:6px">${nd.msg}</div><span class="note">Annahme: alle anderen Noten bleiben, wie sie sind.</span></section>
     <section><div class="rubric">Bemerkung (Zeugnisliste)</div><input type="text" id="obem" value="${esc(st.bem)}" placeholder="—" ${RO()?"readonly":""}></section>
     <section><div class="rubric">Schülerakte · Notizen <span class="note" style="letter-spacing:0;text-transform:none;font-weight:400">· verschlüsselt gespeichert, nicht im Export</span></div>
      ${RO()?"":`<div class="row" style="gap:6px;align-items:flex-end"><input type="date" id="ond" value="${new Date().toLocaleDateString("sv")}"><input type="text" id="ont" placeholder="Beobachtung, Gespräch, Absprache …" style="flex:1;min-width:180px"><button class="btn" id="ona">${I.plus}Notiz</button></div>`}
      <div class="onotes">${notes.length?notes.map(n=>`<div class="onote"><span class="note">${new Date(n.d).toLocaleDateString("de-DE")}</span><span>${esc(n.t)}</span>${RO()?"":`<button class="ib" data-nd="${n.id}" aria-label="Notiz löschen">✕</button>`}</div>`).join(""):`<div class="note">Noch keine Notizen.</div>`}</div></section>
     <div class="row" style="justify-content:space-between"><span class="note">← → blättern</span><span class="row"><button class="btn" id="opr">${I.print}Einzelblatt drucken</button><button class="btn pri" id="ox2">Fertig</button></span></div></div>`;
    const q=x=>d.querySelector(x);
    q("#ox").onclick=q("#ox2").onclick=()=>d.close();
    q("#op").onclick=()=>{view.oneSid=c.students[i-1].id;draw()};q("#on").onclick=()=>{view.oneSid=c.students[i+1].id;draw()};
    d.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{view.oneTarget=+b.dataset.tg;draw()});
    q("#obem").onchange=()=>{if(RO())return;st.bem=q("#obem").value.trim();save()};
    const add=()=>{const t=q("#ont").value.trim();if(!t)return;st.notes=st.notes||[];st.notes.push({id:uid(),d:q("#ond").value||new Date().toLocaleDateString("sv"),t});save();draw();setTimeout(()=>q("#ont")&&q("#ont").focus(),0)};
    if(q("#ona")){q("#ona").onclick=add;q("#ont").onkeydown=e=>{if(e.key==="Enter")add()}}
    d.querySelectorAll("[data-nd]").forEach(b=>b.onclick=async()=>{if(!(await askYesNo("Notiz löschen?","Die Notiz wird aus der Schülerakte entfernt.","Ja, löschen")))return;st.notes=st.notes.filter(n=>n.id!==b.dataset.nd);save();draw()});
    q("#opr").onclick=()=>{$("#print").innerHTML=`<style>@page{size:A4 portrait;margin:12mm}</style>`+printHTML({...c,students:[st]},"eb",{einzel:true,bem:true,sig:true});doPrint()};
  };
  d.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select"))return;if(e.key==="ArrowLeft"){const b=d.querySelector("#op");if(!b.disabled)b.click()}if(e.key==="ArrowRight"){const b=d.querySelector("#on");if(!b.disabled)b.click()}});
  d.addEventListener("close",()=>{if(view.mode==="buch"&&cur()===c)renderBook(c)});
  draw();
}
/* ================== Einzelansicht Korrektur ================== */
function openKOne(L,i0){
  let i=i0;const d=dialog(`<div id="kobox"></div>`,()=>{});d.classList.add("onedlg");privacy(d);
  const draw=()=>{
    const C=kCompute(L),r=L.rows[i],c=C.rows[i],fg=(g,t)=>NR.fmtGrade(g,t),pf=kG(L);
    const nm=(r.v||r.k)?`${esc(r.v)} ${esc(r.k)}`:`Zeile ${i+1}`;
    const nextUp=(lim,sum,type)=>{if(sum==null)return "";const better=lim.filter(x=>x.lim>sum+1e-9).sort((a,b)=>a.lim-b.lim)[0];
      return better?`noch <b>${kf(better.lim-sum)}</b> Punkte bis ${fg(better.g,type)}`:"beste Note erreicht"};
    const mx=[...Array(L.nA)].map((_,j)=>Math.max(1e-9,...L.rows.map(x=>x.a[j]).filter(v=>v!=null)));
    const tile=(lab,val,sub,cls)=>`<div class="otile ${cls||""}"><span>${lab}</span><b>${val}</b>${sub?`<small>${sub}</small>`:""}</div>`;
    d.querySelector("#kobox").innerHTML=`<div class="dlg onewrap">
     <div class="ohead"><button class="ib onav" id="op" ${i>0?"":"disabled"} aria-label="Vorherige">‹</button><div style="flex:1;min-width:0"><div class="rubric">${esc(L.name)} · ${i+1} von ${L.rows.length}</div><h2 class="oname">${nm}${r.miss?` <span class="obadge">fehlt</span>`:""}</h2></div>
      <button class="ib onav" id="on" ${i<L.rows.length-1?"":"disabled"} aria-label="Nächste">›</button><button class="ib" id="ox" aria-label="Schließen">✕</button></div>
     ${r.miss?`<div style="background:var(--bg2);border-left:3px solid var(--faint);padding:8px 12px;font-size:13px">Arbeit fehlt – zählt nicht in Ø, Verteilung und Zähler. Sobald sie vorliegt, einfach Punkte eintragen.</div>`:""}
     <div class="otiles">${tile("Punkte",c.sum==null?"–":kf(c.sum),`von ${kf(L.max)}`)}${pf&&!kEinz(L)?"":tile(pf?"Note Einzel":"Note",fg(c.note,L.schulart)||"–",nextUp(C.lim,c.sum,L.schulart),"hon"+(kFail(c.note,L.schulart,L.tie)?" bad":""))}
      ${kAbz(L)?tile("Note final",fg(c.fin,L.schulart)||"–",r.abz!=null?`Abzug ${kf(r.abz)}`:"Abzug fehlt","pet"+(kFail(c.fin,L.schulart,L.tie)?" bad":"")):""}
      ${pf?tile("Note gesamt",fg(c.noteG,L.schulartG)||"–",c.tot!=null?`${kf(c.tot)} von ${kf(L.maxG)} P. · ${nextUp(C.limG,c.tot,L.schulartG)}`:"KuK-Punkte fehlen","pet"+(kFail(c.noteG,L.schulartG,L.tie)?" bad":"")):""}
      ${L.mdl&&r.mdl!=null?tile("mdl. Note",kf(r.mdl),"","lil"):""}</div>
     <section><div class="rubric">Aufgaben <span class="note" style="letter-spacing:0;text-transform:none;font-weight:400">· Balken im Vergleich zur besten Leistung der Klasse</span></div>
      <div class="obars">${[...Array(L.nA)].map((_,j)=>{const v=r.a[j];return `<div class="obar"><span>A${j+1}</span><i><em style="width:${v==null?0:Math.min(100,v/mx[j]*100)}%"></em></i><b>${v==null?"–":kf(v)}</b></div>`}).join("")}</div></section>
     ${pf&&kNK(L)?`<section><div class="rubric">Gesamtwertung</div><div class="row" style="gap:16px">${["mein Teil "+kf(c.own),...KK.slice(0,kNK(L)).map((k,j)=>`KuK ${j+1}: ${r[k]==null?"–":kf(r[k])}`)].map(t=>`<span>${t}</span>`).join("")}</div></section>`:""}
     <div class="row" style="justify-content:space-between"><span class="note">← → blättern</span><span class="row"><button class="btn" id="opr">${I.print}Einzelblatt drucken</button><button class="btn pri" id="ox2">Fertig</button></span></div></div>`;
    const q=x=>d.querySelector(x);q("#ox").onclick=q("#ox2").onclick=()=>d.close();
    q("#op").onclick=()=>{i--;draw()};q("#on").onclick=()=>{i++;draw()};
    q("#opr").onclick=()=>{const L1={...L,rows:[L.rows[i]],sus:1,name:L.name+" · "+((r.v||"")+" "+(r.k||"")).trim()};$("#print").innerHTML=`<style>@page{size:A4 portrait;margin:12mm}</style>`+kPrintHTML(L1,{key:true,dist:false,bem:false,sig:false,alle:true});doPrint()};
  };
  d.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select"))return;if(e.key==="ArrowLeft"&&i>0){i--;draw()}if(e.key==="ArrowRight"&&i<L.rows.length-1){i++;draw()}});
  draw();
}
