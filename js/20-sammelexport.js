"use strict";
/* ================== Sammel-Export ================== */
let XS={sel:null,tpl:"zl",o:null,fmt:"hoch"};
function renderExport(){
  const y=Y();if(!XS.sel||XS.year!==y.id){XS.sel=new Set(y.classes.filter(c=>c.students.length).map(c=>c.id));XS.year=y.id}
  if(!XS.o)XS.o={...TPL[XS.tpl].o};
  const cls=y.classes;
  $("#content").innerHTML=`<div class="head"><div><div class="rubric">Export · Schuljahr ${esc(y.name)}</div><h1>Mehrere Klassen auf einmal</h1>
    <p class="note" style="margin:0">Für Notenkonferenzen: Klassen auswählen, Vorlage wählen, alles in einem Druckauftrag oder einer Excel-Datei.</p></div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:24px;align-items:start">
   <section style="display:flex;flex-direction:column;gap:10px">
    <div style="display:flex;justify-content:space-between;align-items:center"><div class="rubric">1 · Klassen</div><span><button class="btn ghost" id="xa" style="padding:4px 6px">alle</button><button class="btn ghost" id="xn" style="padding:4px 6px">keine</button></span></div>
    <div style="border:1px solid var(--line);border-radius:4px">${cls.map(c=>`<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--line);cursor:pointer;${c.students.length?"":"opacity:.5"}"><input type="checkbox" data-x="${c.id}" ${XS.sel.has(c.id)?"checked":""} ${c.students.length?"":"disabled"}><b style="font-weight:600;min-width:80px">${esc(c.name)}</b><span style="color:var(--mut);flex:1">${esc(c.fach)}</span><span class="note">${c.students.length?c.students.length+" SuS":"leer"}</span></label>`).join("")}</div>
   </section>
   <section style="display:flex;flex-direction:column;gap:10px">
    <div class="rubric">2 · Vorlage</div>
    <div class="grid2" style="grid-template-columns:1fr">${Object.entries(TPL).map(([k,v])=>`<button class="tpl ${k===XS.tpl?"on":""}" data-t="${k}"><b>${v.t}</b><span class="note">${v.d}</span></button>`).join("")}</div>
    <div class="row" style="display:flex;gap:14px;flex-wrap:wrap">${[["einzel","Einzelnoten"],["schnitte","Schnitte"],["spiegel","Notenspiegel"],["bem","Bemerkungen"],["sig","Unterschriftszeile"]].map(([k,l])=>`<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" data-o="${k}" ${XS.o[k]?"checked":""}>${l}</label>`).join("")}</div>
    <div id="xfmt" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"></div>
    <div class="rubric" style="margin-top:8px">3 · Ausgabe</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="xp">Drucken / als PDF speichern</button><button class="btn" id="xx">${I.exp}Excel-Datei (ein Blatt je Klasse)</button></div>
    <p class="note" id="xinfo" style="margin:0"></p>
   </section>
  </div>`;
  const plan=()=>{const l=cls.filter(c=>XS.sel.has(c.id));if(XS.tpl==="eb"||!l.length)return null;
    let orient=XS.fmt;const ms={};
    if(orient==="auto"){const hs=l.map(c=>[c,measurePrint(c,XS.tpl,XS.o,"hoch")]);orient=hs.every(([,m])=>m.scale>=0.9)?"hoch":"quer";
      if(orient==="hoch")hs.forEach(([c,m])=>ms[c.id]=m)}
    l.forEach(c=>{if(!ms[c.id])ms[c.id]=measurePrint(c,XS.tpl,XS.o,orient)});
    const worst=l.reduce((a,c)=>ms[c.id].scale<ms[a.id].scale?c:a,l[0]);return {orient,ms,worst,l}};
  const info=()=>{const n=XS.sel.size,sus=cls.filter(c=>XS.sel.has(c.id)).reduce((a,c)=>a+c.students.length,0);
    $("#xinfo").textContent=n?`${n} Klasse${n>1?"n":""} · ${sus} Schüler:innen · ${XS.tpl==="eb"?sus+" Seiten (je Person eine)":"jede Klasse beginnt auf einer neuen Seite"}`:"Bitte mindestens eine Klasse auswählen.";
    const f=$("#xfmt");if(XS.tpl==="eb"){f.innerHTML="";return}
    const P=plan();let note={cls:"ok",t:""};
    if(P){const m=P.ms[P.worst.id],name=P.orient==="hoch"?"Hochformat":"Querformat",pct=Math.round(m.scale*100);
      note=m.scale<0.75?{cls:"bad",t:`${name}: ${P.worst.name} ist zu breit (nur ${pct} %). ${P.orient==="hoch"?"Querformat empfohlen.":"Weniger Spalten wählen."}`}
        :m.scale<0.999?{cls:m.scale<0.9?"warn":"ok",t:`${XS.fmt==="auto"?"Empfehlung: ":""}${name} für alle · ${P.worst.name} ${m.scale<0.9?"":"leicht "}verkleinert (${pct} %)`}
        :{cls:"ok",t:`${XS.fmt==="auto"?"Empfehlung: ":""}${name} für alle · alles in voller Größe`};
      if(XS.fmt==="auto"&&P.orient==="quer")note.t+=` · Querformat, weil ${P.l.filter(c=>measurePrint(c,XS.tpl,XS.o,"hoch").scale<0.9).map(c=>c.name).join(", ")} im Hochformat nicht passt`}
    f.innerHTML=`<span class="note" style="color:var(--ink)">Seitenformat</span>${fmtButtons(XS.fmt)}${note.t?`<span class="fitnote ${note.cls}">${note.t}</span>`:""}`;
    f.querySelectorAll("[data-fmt]").forEach(b=>b.onclick=()=>{XS.fmt=b.dataset.fmt;info()})};
  info();
  document.querySelectorAll("[data-x]").forEach(cb=>cb.onchange=()=>{cb.checked?XS.sel.add(cb.dataset.x):XS.sel.delete(cb.dataset.x);info()});
  $("#xa").onclick=()=>{cls.filter(c=>c.students.length).forEach(c=>XS.sel.add(c.id));renderExport()};
  $("#xn").onclick=()=>{XS.sel.clear();renderExport()};
  document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{XS.tpl=b.dataset.t;XS.o={...TPL[XS.tpl].o};XS.fmt=FMTDEF[XS.tpl]||"hoch";renderExport()});
  document.querySelectorAll("[data-o]").forEach(cb=>cb.onchange=()=>{XS.o[cb.dataset.o]=cb.checked;info()});
  const chosen=()=>cls.filter(c=>XS.sel.has(c.id));
  $("#xp").onclick=()=>{const l=chosen();if(!l.length)return toast("Keine Klasse ausgewählt");
    const P=plan();
    $("#print").innerHTML=`<style>@page{size:A4 ${P&&P.orient==="quer"?"landscape":"portrait"};margin:12mm}</style>`+l.map(c=>printHTML(c,XS.tpl,{...XS.o,_zoom:P?P.ms[c.id].scale:1})).join("");doPrint()};
  $("#xx").onclick=async()=>{const l=chosen();if(!l.length)return toast("Keine Klasse ausgewählt");if(!window.ExcelJS)return toast("Excel-Modul lädt noch …");
    const wb=new ExcelJS.Workbook();wb.creator=NAME;for(const c of l)await addSheet(wb,c);
    const buf=await wb.xlsx.writeBuffer();download(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${DATEI}_${y.name.replace(/\W+/g,"-")}_${l.length}_Klassen.xlsx`)};
}
