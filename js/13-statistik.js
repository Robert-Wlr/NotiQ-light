"use strict";
/* ================== Statistik: Notenspiegel, Gefährdung, Klassenvergleich ================== */
function openStats(c){
  const s=c.set,jahr=s.ausgabe==="Jahresschnitt";
  const cols=[["fin",jahr?"Zeugnis":"Note 2. HJ"],["ten",jahr?"Tendenz 1. HJ":"Note 1. HJ"],["oj","Ø Jahr"]];
  for(const hj of [1,2])KEYS(s,hj).forEach(k=>{if(k.t!=="vok")cols.push([hj+k.k,`${k.l} · ${hj}. HJ`])});
  let col=view.statCol&&cols.some(x=>x[0]===view.statCol)?view.statCol:"fin",all=false;
  const val=(st,r,k)=>k==="fin"?(jahr?r.fj:r.f2):k==="ten"?r.f1:k==="oj"?r.oj:st.g[k];
  const bin=v=>s.system==="NP"?(v>=13?1:v>=10?2:v>=7?3:v>=4?4:v>=1?5:6):Math.max(1,Math.min(6,Math.round(v+1e-9)));
  const d=dialog(`<div id="stbox"></div>`,()=>{});d.classList.add("onedlg");privacy(d);
  const draw=()=>{
    const rs=c.students.map(st=>({st,r:calc(st,s)})),vals=rs.map(({st,r})=>val(st,r,col)).filter(num);
    const dist=[1,2,3,4,5,6].map(g=>vals.filter(v=>bin(v)===g).length),mx=Math.max(1,...dist);
    const sorted=[...vals].sort((a,b)=>a-b),med=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):null;
    const bad=vals.filter(v=>isBad(v,s.system)).length;
    const years=Y().classes.filter(k=>k.students.length);
    const riskList=(all?years:[c]).flatMap(k=>k.students.map(st=>({k,st,v:riskOf(st,k.set)})).filter(x=>x.v!=null));
    const cmp=years.map(k=>{const r=k.students.map(st=>calc(st,k.set));return {k,av:avg(r.map(x=>x.oj)),n:k.students.filter(st=>riskOf(st,k.set)).length}});
    const npC=s.system==="NP";
    d.querySelector("#stbox").innerHTML=`<div class="dlg">
     <div class="ohead"><div style="flex:1"><div class="rubric">Statistik · ${esc(c.name)} ${esc(c.fach)}</div><h2 style="margin:0">Notenspiegel</h2></div><button class="ib" id="sx" aria-label="Schließen">✕</button></div>
     <label style="max-width:320px">Spalte<select id="scol">${cols.map(([k,l])=>`<option value="${k}" ${k===col?"selected":""}>${l}</option>`).join("")}</select></label>
     <div class="ocols" style="align-items:center"><div class="sbars">${dist.map((n,g)=>`<div><em>${n}</em><i style="height:${n/mx*110}px;${g>=4?"background:var(--red)":""}"></i><b>${npC?["15–13","12–10","9–7","6–4","3–1","0"][g]:g+1}</b></div>`).join("")}</div>
      <div class="otiles" style="grid-template-columns:1fr 1fr">${[["Noten",vals.length],["Ø",vals.length?fmt2(avg(vals)):"–"],["Median",med==null?"–":fmtG(Math.round(med*100)/100)],["nicht ausreichend",bad]].map(([l,v],j)=>`<div class="otile ${j===3&&bad?"bad":""}"><span>${l}</span><b>${v}</b></div>`).join("")}</div></div>
     <section><div class="row" style="justify-content:space-between;align-items:center"><div class="rubric" style="color:var(--red)">Gefährdet · Ø ${npC?"unter "+riskCfg().np+" NP":"ab "+fmtG(riskCfg().noten)}</div><label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" id="sall" ${all?"checked":""}> alle Klassen ${esc(Y().name)}</label></div>
      ${riskCfg().on?riskList.length?`<div class="prev"><table style="width:100%"><thead><tr><th style="text-align:left">Name</th>${all?`<th style="text-align:left">Klasse</th>`:""}<th>Ø</th><th style="text-align:left">Bemerkung</th></tr></thead><tbody>${riskList.map(x=>`<tr><td><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td>${all?`<td>${esc(x.k.name)} ${esc(short(x.k.fach))}</td>`:""}<td style="text-align:right;color:var(--red);font-weight:600">${fmt2(x.v)}</td><td class="note">${esc(x.st.bem)}</td></tr>`).join("")}</tbody></table></div>`:`<div class="note">Niemand liegt über der Schwelle.</div>`:`<div class="note">Markierung ist in den App-Einstellungen ausgeschaltet.</div>`}</section>
     <section><div class="rubric">Vergleich der Klassen · Ø Jahr</div><div class="scmp">${cmp.map(x=>{const w=x.av==null?0:x.k.set.system==="NP"?x.av/15*100:(6-x.av)/5*100;return `<div class="${x.k===c?"on":""}"><span>${esc(x.k.name)} ${esc(short(x.k.fach))}</span><i><em style="width:${Math.max(0,w)}%"></em></i><b>${x.av==null?"–":fmt2(x.av)}${x.k.set.system==="NP"?" NP":""}</b><small>${x.n?x.n+" gef.":""}</small></div>`}).join("")}</div><span class="note">Balken: je länger, desto besser (Noten 1–6 bzw. 0–15 NP).</span></section>
     <div class="row" style="justify-content:flex-end"><button class="btn" id="spr">${I.print}Gefährdete drucken</button><button class="btn pri" id="sx2">Fertig</button></div></div>`;
    const q=x=>d.querySelector(x);q("#sx").onclick=q("#sx2").onclick=()=>d.close();
    q("#scol").onchange=()=>{col=view.statCol=q("#scol").value;draw()};q("#sall").onchange=()=>{all=q("#sall").checked;draw()};
    q("#spr").onclick=()=>{const dt=new Date().toLocaleDateString("de-DE");
      $("#print").innerHTML=`<style>@page{size:A4 portrait;margin:14mm}</style><section class="pp"><div class="pl"></div><div class="ph"><div><div class="pr">GEFÄHRDUNGSLISTE · SCHULJAHR ${esc(Y().name)}</div><h3>${all?"Alle Klassen":esc(c.name+" "+c.fach)}</h3></div><div class="pm">${kuerzelHTML()}Schwelle Ø ${npC?"unter "+riskCfg().np+" NP":"ab "+fmtG(riskCfg().noten)}<br>Stand ${dt}</div></div>
      <table><thead><tr><th>Nr.</th><th class="l">Name</th>${all?`<th class="l">Klasse</th>`:""}<th>Ø Jahr</th><th class="l">Bemerkung</th></tr></thead><tbody>${riskList.map((x,j)=>`<tr><td>${j+1}</td><td class="l"><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td>${all?`<td class="l">${esc(x.k.name)} ${esc(x.k.fach)}</td>`:""}<td class="b">${fmt2(x.v)}</td><td class="l bem">${esc(x.st.bem)}</td></tr>`).join("")||`<tr><td colspan="5" class="l">Niemand gefährdet.</td></tr>`}</tbody></table></section>`;doPrint()};
  };
  draw();
}
