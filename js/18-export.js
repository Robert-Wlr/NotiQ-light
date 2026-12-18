"use strict";
/* ================== Export ================== */
const TPL={
  zl:{t:"Zeugnisliste",d:"Hochformat · Name, Schnitte, Tendenz, Zeugnis, Bemerkung",o:{einzel:false,schnitte:true,spiegel:true,sig:true,bem:true}},
  en:{t:"Alle Einzelnoten",d:"Hoch- oder Querformat · alle Noten beider Halbjahre plus Ergebnis",o:{einzel:true,schnitte:true,spiegel:false,sig:false,bem:true}},
  eb:{t:"Einzelblatt pro Schüler:in",d:"Eine Seite je Person · z. B. für Elterngespräche",o:{einzel:true,schnitte:true,spiegel:false,sig:true,bem:true}}
};
/* ---------- Seitenformat: messen statt raten ---------- */
const PAGE={hoch:{w:703,h:1032},quer:{w:1032,h:703}}; // A4 minus 12 mm Rand, in px (96 dpi)
function measurePrint(c,tpl,o,orient){
  const P=PAGE[orient],box=document.createElement("div");
  box.style.cssText=`position:absolute;left:-99999px;top:0;width:${P.w}px;visibility:hidden`;
  box.innerHTML=`<style>.mz .pp table{width:auto!important}</style><div class="mz">${printHTML(c,tpl,{...o,_zoom:1})}</div>`;
  document.body.appendChild(box);const t=box.querySelector("table"),sec=box.querySelector(".pp");
  const w=t?t.scrollWidth:0,h=sec?sec.scrollHeight:0;box.remove();
  let scale=w?Math.min(1,P.w/w):1;if(scale>0.99)scale=1;return {orient,scale,pages:Math.max(1,Math.ceil(h*scale/P.h)),need:w,avail:P.w};
}
function choosePage(c,tpl,o,fmt){
  if(fmt==="hoch"||fmt==="quer")return measurePrint(c,tpl,o,fmt);
  const h=measurePrint(c,tpl,o,"hoch");if(h.scale>=0.9)return h;
  const q=measurePrint(c,tpl,o,"quer");return q.scale>h.scale+0.05||h.scale<0.9?q:h;
}
function pageNote(m,fmt){
  const name=m.orient==="hoch"?"Hochformat":"Querformat",pct=Math.round(m.scale*100);
  const pg=`${m.pages} Seite${m.pages>1?"n":""}`;
  if(m.scale<0.75)return {cls:"bad",t:`${name}: Die Tabelle ist zu breit – nur auf ${pct} % verkleinert lesbar. ${m.orient==="hoch"?"Querformat empfohlen.":"Weniger Spalten wählen (z. B. ohne Schnitte)."}`};
  if(m.scale<0.999)return {cls:m.scale<0.9?"warn":"ok",t:`${fmt==="auto"?"Empfehlung: ":""}${name} · ${m.scale<0.9?"":"leicht "}verkleinert auf ${pct} % · ${pg}${m.scale<0.9&&m.orient==="hoch"?" – im Querformat wäre die Schrift größer.":""}`};
  return {cls:"ok",t:`${fmt==="auto"?"Empfehlung: ":""}${name} · passt in voller Größe · ${pg}`};
}
const FMTDEF={zl:"hoch",en:"auto"};
const fmtButtons=(cur)=>`<span class="seg">${[["auto","Automatisch"],["hoch","Hochformat"],["quer","Querformat"]].map(([k,l])=>`<button type="button" class="${k===cur?"on":""}" data-fmt="${k}">${l}</button>`).join("")}</span>`;
function openExport(c){
  let tpl="zl";
  dialog(`<h2>Export · ${esc(c.name)} ${esc(c.fach)}</h2>
  <div class="rubric">PDF-Vorlage</div>
  <div class="grid2" id="tpls">${Object.entries(TPL).map(([k,v])=>`<button class="tpl ${k===tpl?"on":""}" data-t="${k}"><b>${v.t}</b><span class="note">${v.d}</span></button>`).join("")}</div>
  <div class="row" id="opts"></div>
  <div class="row" id="fmtrow" style="align-items:center;gap:12px"></div>
  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px">
   <button class="btn" id="xl">${I.exp}Excel-Datei (.xlsx)</button>
   <div class="row"><button class="btn" id="ex">Schließen</button><button class="btn pri" id="pdf">Drucken / als PDF speichern</button></div>
  </div>
  <p class="note" style="margin:0">Tipp: Im Druckdialog „Als PDF speichern“ wählen. Leere Spalten (z. B. Bemerkung, KA 3) werden automatisch weggelassen.</p>`,d=>{
    let fmt=FMTDEF[tpl];
    const getO=()=>{const o={};d.querySelectorAll("[data-o]").forEach(x=>o[x.dataset.o]=x.checked);return o};
    const fmtUpd=()=>{const r=d.querySelector("#fmtrow");if(tpl==="eb"){r.innerHTML="";return}
      const m=choosePage(c,tpl,getO(),fmt),n=pageNote(m,fmt);
      r.innerHTML=`<span class="note" style="color:var(--ink)">Seitenformat</span>${fmtButtons(fmt)}<span class="fitnote ${n.cls}">${n.t}</span>`;
      r.querySelectorAll("[data-fmt]").forEach(b=>b.onclick=()=>{fmt=b.dataset.fmt;fmtUpd()})};
    const opts=()=>{const o=TPL[tpl].o;d.querySelector("#opts").innerHTML=[["einzel","Einzelnoten"],["schnitte","Schnitte"],["spiegel","Notenspiegel"],["bem","Bemerkungen"],["sig","Unterschriftszeile"]].map(([k,l])=>`<label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink);font-size:13px"><input type="checkbox" data-o="${k}" ${o[k]?"checked":""}>${l}</label>`).join("");
      d.querySelectorAll("[data-o]").forEach(x=>x.onchange=fmtUpd);fmtUpd()};
    opts();
    d.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tpl=b.dataset.t;fmt=FMTDEF[tpl]||"hoch";d.querySelectorAll("[data-t]").forEach(x=>x.classList.toggle("on",x===b));opts()});
    d.querySelector("#ex").onclick=()=>d.close();
    d.querySelector("#pdf").onclick=()=>{const o=getO();buildPrint(c,tpl,o,fmt);doPrint()};
    d.querySelector("#xl").onclick=()=>exportXlsx(c);
  });
}
function buildPrint(c,tpl,o,fmt){
  if(tpl==="eb"){$("#print").innerHTML=`<style>@page{size:A4 portrait;margin:12mm}</style>`+printHTML(c,tpl,o);return}
  const m=choosePage(c,tpl,o,fmt||FMTDEF[tpl]);
  $("#print").innerHTML=`<style>@page{size:A4 ${m.orient==="quer"?"landscape":"portrait"};margin:12mm}</style>`+printHTML(c,tpl,{...o,_zoom:m.scale})}
function printHTML(c,tpl,o){
  const s=c.set,jahr=s.ausgabe==="Jahresschnitt",date=new Date().toLocaleDateString("de-DE");
  const keysH=hj=>KEYS(s,hj).filter(k=>c.students.some(st=>k.t==="vok"?num(calc(st,s)["vok"+hj]):num(st.g[hj+k.k])));
  const rows=c.students.map(st=>({st,r:calc(st,s)}));
  const anyBem=o.bem!==false&&c.students.some(x=>x.bem);
  const B=(x)=>isBad(x,s.system)?"b":"";
  const head=(rub,title)=>`<div class="pl"></div><div class="ph"><div><div class="pr">${rub} · SCHULJAHR ${esc(Y().name)}</div><h3>${title}</h3></div><div class="pm">${kuerzelHTML()}Gewichtung ${esc(gewText(s))}<br>Stand ${date}</div></div>`;
  const zcell=(v,man)=>`<td class="z"><span class="${isBad(v,s.system)?"b":""}">${fmtG(v)}${man?"¹":""}</span></td>`;
  let html="";
  if(tpl==="eb"){
    html=rows.map(({st,r})=>{
      const part=hj=>`<table><thead><tr><th class="l">${hj}. Halbjahr</th><th>Note</th></tr></thead><tbody>${keysH(hj).map(k=>`<tr><td class="l">${k.l}</td><td class="${B(k.t==="vok"?r["vok"+hj]:st.g[hj+k.k])}">${k.t==="vok"?fmt2(r["vok"+hj]):fmtG(st.g[hj+k.k])||"–"}</td></tr>`).join("")}
      <tr><td class="l">Ø schriftlich · Ø mündlich</td><td>${fmt2(r["s"+hj])} · ${fmt2(r["m"+hj])}</td></tr>${artP(s).map(x=>`<tr><td class="l">Ø ${esc(x.l)}</td><td>${fmt2(r["p"+hj][x.c])}</td></tr>`).join("")}<tr><td class="l"><b>Ø ${hj}. Halbjahr</b></td><td><b>${fmt2(r["o"+hj])}</b></td></tr></tbody></table>`;
      const fin=jahr?r.fj:r.f2;
      return `<section class="pp">${head("NOTENÜBERSICHT · "+esc(c.name)+" "+esc(c.fach),esc(st.v)+" "+esc(st.n))}
      <div style="display:flex;gap:10pt;margin-bottom:12pt">
       ${jahr?`<div style="flex:1;background:#FCEFCF;padding:8pt;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div class="pr">TENDENZ 1. HJ</div><div style="font-size:16pt;font-weight:600">${fmt2(r.f1)}</div></div>`:""}
       <div style="flex:1;border:.75pt solid #DCE1E0;padding:8pt"><div class="pr" style="color:#3E5C5A">Ø SCHULJAHR</div><div style="font-size:16pt;font-weight:600">${fmt2(r.oj)}</div></div>
       <div style="flex:1;background:#3E5C5A;color:#fff;padding:8pt;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div style="font-size:8pt;font-weight:600;letter-spacing:.14em">${jahr?"ZEUGNIS":"NOTE 2. HJ"}</div><div style="font-size:20pt;font-weight:700">${fmtG(fin)}${s.system==="Dezimal"&&jahr?` <span style="font-size:11pt">(${fmtG(r.zjHalf)})</span>`:""}</div></div>
      </div>
      <div style="display:flex;gap:16pt">${o.einzel?`<div style="flex:1">${part(1)}</div><div style="flex:1">${part(2)}</div>`:""}</div>
      <div style="margin-top:10pt;break-inside:avoid"><div class="pr">NOTENVERLAUF <span style="letter-spacing:0;font-weight:400;color:#5E6766">· ● Klassenarbeit ○ mündlich · gestrichelt: laufender Schnitt</span></div>${sparkSVG(gradePts(s,st),s.system,700,105,true)}</div>
      <div style="margin-top:8pt;break-inside:avoid"><div class="pr" style="margin-bottom:3pt">WAS WIRD NOCH GEBRAUCHT?</div>${needTable(c,st)}</div>
      ${st.bem&&o.bem!==false?`<div style="margin-top:10pt;background:#FBF6EA;padding:8pt;font-size:9.5pt"><b>Bemerkung:</b> ${esc(st.bem)}</div>`:""}
      <div style="margin-top:12pt" class="pr">GESPRÄCHSNOTIZEN</div>${'<div style="height:18pt;border-bottom:.75pt solid #C9D0CF"></div>'.repeat(4)}
      ${o.sig?`<div class="foot"><div class="sig">Datum, Unterschrift Lehrkraft</div><div class="sig">Kenntnisnahme Erziehungsberechtigte</div></div>`:""}</section>`}).join("");
  }else{
    let th=`<th>Nr.</th><th class="l">Name</th>`;
    if(o.einzel)for(const hj of [1,2])keysH(hj).forEach((k,i)=>th+=`<th class="${i===0?"sp":""}">${k.l}<br><span style="color:#5E6766">${hj}. HJ</span></th>`);
    if(o.schnitte)th+=`<th class="sp">Ø schriftl.</th>${artP(s).map(x=>`<th>Ø ${esc(x.l)}</th>`).join("")}<th>Ø mdl.</th>`;
    th+=jahr?`<th class="t">Tendenz 1. HJ</th>${o.schnitte?"<th>Ø Jahr</th>":""}<th class="z">Zeugnis</th>${s.system==="Dezimal"?"<th class='z'>halbe Note</th>":""}`:`<th>Ø 1. HJ</th><th class="z">Note 1. HJ</th><th>Ø 2. HJ</th><th class="z">Note 2. HJ</th>`;
    if(anyBem)th+=`<th class="l">Bemerkung</th>`;
    const tb=rows.map(({st,r},i)=>{let t=`<td style="color:#8A9291">${i+1}</td><td class="l"><b>${esc(st.n)}</b>, ${esc(st.v)}</td>`;
      if(o.einzel)for(const hj of [1,2])keysH(hj).forEach((k,j)=>{const v=k.t==="vok"?r["vok"+hj]:st.g[hj+k.k];t+=`<td class="${j===0?"sp":""} ${B(v)}" ${k.t==="vok"?'style="font-style:italic"':""}>${k.t==="vok"?fmt2(v):fmtG(v)}</td>`});
      if(o.schnitte)t+=`<td class="sp" style="color:#5E6766">${fmt2(r.sj)}</td>${artP(s).map(x=>`<td style="color:#5E6766">${fmt2(r.pj[x.c])}</td>`).join("")}<td style="color:#5E6766">${fmt2(r.mj)}</td>`;
      t+=jahr?`<td class="t ${B(r.f1)}">${fmt2(r.f1)}</td>${o.schnitte?`<td class="${B(r.oj)}">${fmt2(r.oj)}</td>`:""}${zcell(r.fj,r.isManj)}${s.system==="Dezimal"?`<td class="z"><b>${fmtG(r.zjHalf)}</b></td>`:""}`:`<td>${fmt2(r.o1)}</td>${zcell(r.f1,r.isMan1)}<td>${fmt2(r.o2)}</td>${zcell(r.f2,r.isMan2)}`;
      if(anyBem)t+=`<td class="l bem" style="color:#5E6766;font-size:8pt">${esc(st.bem)}</td>`;
      return `<tr>${t}</tr>`}).join("");
    const fin=rows.map(({r})=>jahr?r.fj:r.f2).filter(num);
    const sp=s.system==="NP"?[]:[1,2,3,4,5,6].map(n=>fin.filter(x=>Math.round(x)===n).length);
    const mx=Math.max(1,...sp);
    const foot=`<div class="foot">${o.spiegel&&sp.length?`<div><div class="pr" style="color:#3E5C5A;margin-bottom:4pt">NOTENSPIEGEL</div><div class="bars">${sp.map((n,i)=>`<div><i style="height:${Math.max(1,n/mx*28)}pt;${i>3?"background:#B8483A":""}"></i><b>${i+1}</b>${n}×</div>`).join("")}</div></div>`:"<div></div>"}
    <div style="display:flex;flex-direction:column;gap:4pt;align-items:flex-end"><div>Klassenschnitt <b>${fmt2(avg(fin))}</b> · nicht ausreichend <b style="color:#8E1B1B">${fin.filter(x=>isBad(x,s.system)).length}</b></div>
    ${rows.some(({r})=>r.isManj||r.isMan1||r.isMan2)?"<div>¹ pädagogisch festgelegt</div>":""}${o.sig?`<div class="sig" style="margin-top:14pt">Datum, Unterschrift</div>`:""}</div></div>`;
    html=`<section class="pp">${head(tpl==="zl"?"ZEUGNISLISTE":"ALLE EINZELNOTEN",esc(c.name)+" "+esc(c.fach))}<table${o._zoom&&o._zoom<0.999?` style="zoom:${o._zoom.toFixed(3)}"`:""}><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table>${foot}</section>`;
  }
  return html;
}

/* ---------- Excel mit Formeln ---------- */
async function exportXlsx(c){
  if(!window.ExcelJS){toast("Excel-Modul lädt noch …");return}
  const wb=new ExcelJS.Workbook();wb.creator=NAME;
  await addSheet(wb,c);
  const buf=await wb.xlsx.writeBuffer();
  download(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),`${DATEI}_${c.name.replace(/\W+/g,"-")}_${short(c.fach)}.xlsx`);
}
async function addSheet(wb,c){
  const s=c.set;
  let sn=(c.name+" "+short(c.fach)).replace(/[\\/?*\[\]:]/g,"-").slice(0,31).trim(),k=2;while(wb.getWorksheet(sn))sn=sn.slice(0,28)+" "+(k++);
  const ws=wb.addWorksheet(sn,{views:[{state:"frozen",xSplit:3,ySplit:6}]});
  const L=n=>{let s="";while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
  const F={name:"Aptos",size:10};
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
  const keysH=hj=>KEYS(s,hj);
  ws.getCell("A1").value=`Notenbuch · ${c.name} ${c.fach} · ${Y().name}`;ws.getCell("A1").font={...F,size:14,bold:true,color:{argb:"FF3E5C5A"}};
  ws.getCell("A2").value="Gewichtung schriftlich (%)";ws.getCell("D2").value=s.gew;ws.getCell("D2").fill=fill("FFFBEB");ws.getCell("D2").protection={locked:false};
  ws.getCell("F2").value="Notensystem";ws.getCell("H2").value=s.system;ws.getCell("J2").value="Ausgabe";ws.getCell("L2").value=s.ausgabe;
  // eigene Anteile (z. B. Tests 20 %) stehen ab Spalte N in Zeile 2, mündlich ist der Rest
  const own=artP(s),WP={};own.forEach((o,i)=>{const c1=14+i*4;ws.getCell(2,c1).value=`${o.l} (%)`;const x=ws.getCell(2,c1+2);x.value=o.p;x.fill=fill("FFFBEB");x.protection={locked:false};WP[o.c]=`$${L(c1+2)}$2`});
  ws.getCell("A3").value="Gelbe/helle Felder = Eingabe · graue Felder = Formeln · Blattschutz ohne Passwort";ws.getCell("A3").font={...F,italic:true,color:{argb:"FF5E6766"}};
  const W="$D$2",WM=`(100-${W}${own.map(o=>"-"+WP[o.c]).join("")})`;
  // Spaltenplan
  const cols=[["Nr.",5],["Nachname",16],["Vorname",13]];const pos={};
  for(const hj of [1,2])for(const k of keysH(hj)){pos[hj+k.k]=cols.length+1;cols.push([`${k.l}\n${hj}. HJ`,k.t==="test"?6:7])}
  const add=(id,l,w)=>{pos[id]=cols.length+1;cols.push([l,w])};
  const addP=h=>own.forEach(o=>add(`p${h}${o.c}`,`Ø ${o.l}\n${h==="j"?"Jahr":h+". HJ"}`,8));
  add("s1","Ø schr.\n1. HJ",8);add("m1","Ø mdl.\n1. HJ",8);addP(1);add("o1","Ø\n1. HJ",8);add("n1",s.ausgabe==="Jahresschnitt"?"Tendenz\n1. HJ":"Note\n1. HJ",9);add("man1","manuell\n1. HJ",8);
  add("s2","Ø schr.\n2. HJ",8);add("m2","Ø mdl.\n2. HJ",8);addP(2);add("o2","Ø\n2. HJ",8);add("n2","Note\n2. HJ",8);add("man2","manuell\n2. HJ",8);
  add("sj","Ø schr.\nJahr",8);add("mj","Ø mdl.\nJahr",8);addP("j");add("oj","Ø Jahr",8);add("zj","Zeugnis\nberechnet",9);add("manj","manuell",8);add("fj","Zeugnis",9);add("bem","Bemerkung",30);
  const hr=6;cols.forEach(([t,w],i)=>{const cell=ws.getCell(hr,i+1);cell.value=t;cell.font={...F,bold:true,size:9,color:{argb:"FF3E5C5A"}};cell.alignment={wrapText:true,horizontal:"center",vertical:"bottom"};cell.border={bottom:{style:"medium",color:{argb:"FF3E5C5A"}}};ws.getColumn(i+1).width=w});
  ws.getRow(hr).height=30;
  const round=(x,p)=>p==="j"?(s.system==="Dezimal"?`ROUND(ROUND(${x},6),1)`:`ROUND(ROUND(${x},6),0)`):
    (s.system==="NP"||s.ausgabe!=="Jahresschnitt"?`ROUND(ROUND(${x},6),0)`:s.system==="Dezimal"?`ROUND(ROUND(${x},6),1)`:`ROUND(ROUND(${x},6)*4,0)/4`);
  // gewichteter Schnitt der Teile: nur vorhandene Teile zählen
  const mix=R=>h=>{const T=[[R("s"+h),W],[R("m"+h),WM],...own.map(o=>[R("p"+h+o.c),WP[o.c]])],all=T.map(x=>x[0]).join(","),w=T.map(x=>`${x[1]}*COUNT(${x[0]})`).join("+");
    return `IF(COUNT(${all})=0,"",IF((${w})=0,AVERAGE(${all}),(${T.map(x=>`${x[1]}*N(${x[0]})`).join("+")})/(${w})))`};
  // Schnitt einer Gruppe: [[Zelle, Faktor], …]
  const grp=a=>{if(!a.length)return null;const fs=[...new Set(a.map(x=>x[1]))];if(fs.length===1)return {formula:`IFERROR(AVERAGE(${a.map(x=>x[0]).join(",")}),"")`};
    const part=fn=>fs.map(f=>`${f}*${fn}(${a.filter(x=>x[1]===f).map(x=>x[0]).join(",")})`).join("+");return {formula:`IFERROR((${part("SUM")})/(${part("COUNT")}),"")`}};
  const cellsOf=(R,g,hs)=>hs.flatMap(h=>keysH(h).filter(k=>k.t!=="test").filter(k=>{const m=k.c==="ka"?"s":k.c==="m"?"m":artCfg(s,k.c).mode;return g.length>1?m==="p"&&k.c===g.slice(1):m===g}).map(k=>[R(h+k.k),k.c==="ka"||k.c==="m"||g.length>1?1:artCfg(s,k.c).f]));
  const tf=(R,h)=>{const n=artNH(s,"t",h),r=`${R(h+"t1")}:${R(h+"t"+n)}`,dr=artCfg(s,"t").drop;return dr?`IF(COUNT(${r})=0,"",IF(COUNT(${r})<${dr},AVERAGE(${r}),(SUM(${r})-${s.system==="NP"?"MIN":"MAX"}(${r}))/(COUNT(${r})-1)))`:`IFERROR(AVERAGE(${r}),"")`};
  c.students.forEach((st,i)=>{
    const r=hr+1+i,R=id=>L(pos[id])+r;
    ws.getCell(r,1).value=i+1;ws.getCell(r,2).value=st.n;ws.getCell(r,3).value=st.v;
    for(const hj of [1,2]){
      const keys=keysH(hj);
      for(const k of keys){const cell=ws.getCell(r,pos[hj+k.k]);
        if(k.t==="vok")cell.value={formula:tf(R,hj)};
        else{const v=st.g[hj+k.k];cell.value=num(v)?v:null;cell.protection={locked:false};cell.fill=fill(k.t==="test"?(hj===1?"F2D38A":"B9D9D2"):(hj===1?"FFF4D6":"E6F2EF"))}}
      ws.getCell(R("s"+hj)).value=grp(cellsOf(R,"s",[hj]));ws.getCell(R("m"+hj)).value=grp(cellsOf(R,"m",[hj]));
      own.forEach(o=>ws.getCell(R("p"+hj+o.c)).value=grp(cellsOf(R,"p"+o.c,[hj])));
      ws.getCell(R("o"+hj)).value={formula:mix(R)(hj)};
      ws.getCell(R("n"+hj)).value={formula:`IF(${R("man"+hj)}<>"",${R("man"+hj)},IF(${R("o"+hj)}="","",${round(R("o"+hj),hj)}))`};
      const mc=ws.getCell(R("man"+hj));mc.value=num(st.man[hj])?st.man[hj]:null;mc.protection={locked:false};mc.fill=fill("FFFBEB");
    }
    ws.getCell(R("sj")).value=grp(cellsOf(R,"s",[1,2]));ws.getCell(R("mj")).value=grp(cellsOf(R,"m",[1,2]));
    own.forEach(o=>ws.getCell(R("pj"+o.c)).value=grp(cellsOf(R,"p"+o.c,[1,2])));
    ws.getCell(R("oj")).value={formula:mix(R)("j")};
    ws.getCell(R("zj")).value={formula:`IF(${R("oj")}="","",${round(R("oj"),"j")})`};
    const mj=ws.getCell(R("manj"));mj.value=num(st.man.j)?st.man.j:null;mj.protection={locked:false};mj.fill=fill("FFFBEB");
    ws.getCell(R("fj")).value={formula:`IF(${R("manj")}<>"",${R("manj")},${R("zj")})`};
    const b=ws.getCell(R("bem"));b.value=st.bem||null;b.protection={locked:false};b.fill=fill("FFFBEB");
    [2,3].forEach(k=>{ws.getCell(r,k).protection={locked:false};ws.getCell(r,k).fill=fill("FFF0C2")});
    ws.getRow(r).eachCell({includeEmpty:true},(cell,cn)=>{if(cn>cols.length)return;cell.font={...F,...(cell.font||{})};
      cell.border={bottom:{style:"thin",color:{argb:"FFDCE1E0"}}};
      if(cell.value&&cell.value.formula&&!/^n|^f|^zj/.test(Object.keys(pos).find(k=>pos[k]===cn)||""))cell.fill=fill("EFEDE6");
      if(cn>3)cell.numFmt=/^(s[12j]|m[12j]|o[12j]|p[12j][a-z]+)$/.test(Object.keys(pos).find(k=>pos[k]===cn)||"")||/vok/.test(Object.keys(pos).find(k=>pos[k]===cn)||"")?"0.00":"General";});
    ["n1","fj"].forEach(id=>{const cell=ws.getCell(R(id));cell.fill=fill(id==="n1"?"FCEFCF":"F3D58D");cell.font={...F,bold:true}});
  });
  const last=hr+c.students.length;
  if(c.students.length){
    const gradeCols=Object.keys(pos).filter(k=>k!=="bem");
    const bad=s.system==="NP"?`<5`:`>4`;
    gradeCols.forEach(id=>{const col=L(pos[id]);ws.addConditionalFormatting({ref:`${col}${hr+1}:${col}${last}`,rules:[{type:"expression",formulae:[`AND(ISNUMBER(${col}${hr+1}),${col}${hr+1}${bad})`],style:{fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFF6C9C4"}},font:{color:{argb:"FF8E1B1B"},bold:true}}}]})});
    // Gültigkeitsprüfung
    const dv=s.system==="NP"?{type:"whole",operator:"between",formulae:[0,15]}:{type:"decimal",operator:"between",formulae:[1,6]};
    Object.keys(pos).filter(k=>/^[12](ka|gfs|t|m|pj|pk|x)\d?$/.test(k)||/^man/.test(k)).forEach(id=>{const col=L(pos[id]);for(let r=hr+1;r<=last;r++)ws.getCell(col+r).dataValidation={...dv,allowBlank:true,showErrorMessage:true,errorTitle:"Ungültige Note",error:s.system==="NP"?"Bitte ganze NP von 0 bis 15.":"Bitte eine Note von 1 bis 6."}});
  }
  await ws.protect("",{formatColumns:true,formatRows:true,selectLockedCells:true,selectUnlockedCells:true});
}
/* Datenschutz: Während Einzelansichten offen sind, ist der Hintergrund unscharf (auch wo ::backdrop-Filter fehlen, z. B. ältere iPads) */
function privacy(d){document.body.classList.add("privacy");
  d.addEventListener("close",()=>{setTimeout(()=>{if(!document.querySelector("dialog.onedlg[open],dialog.osheet[open]"))document.body.classList.remove("privacy")},0)})}
/* ---------- Drucken und Dateien – auch am iPad/iPhone (Safari und Home-Bildschirm-App) ---------- */
const isIOS=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isStandalone=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
/* Druckansicht als eigene Seite: für die Home-Bildschirm-App am iPhone/iPad (dort ist window.print gesperrt) und als Notlösung */
function printWindow(html){
  const css=[...document.querySelectorAll("style")].map(x=>x.textContent).join("\n");
  const doc=`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${location.href.replace(/[^/]*$/,"")}"><title>${NAME} – Druckansicht</title>
<style>${css}</style><style>body{background:#e9ecec;margin:0}#print{display:block!important;background:#fff;max-width:210mm;margin:0 auto;padding:12mm}
.pbar{position:sticky;top:0;z-index:5;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#3E5C5A;color:#fff;padding:10px 16px;font:14px "IBM Plex Sans",system-ui,sans-serif}
.pbar button{border:none;background:#E7B44F;color:#1E2524;font:600 14px "IBM Plex Sans",system-ui,sans-serif;border-radius:4px;padding:8px 14px}
@media print{.pbar{display:none}body{background:#fff}#print{padding:0;max-width:none}}</style></head><body>
<div class="pbar"><span>Druckansicht · über <b>Teilen → Drucken</b> drucken oder mit <b>„In Dateien sichern“</b> als PDF ablegen.</span><button onclick="window.print()">Drucken</button></div>
<div id="print">${html}</div></body></html>`;
  const url=URL.createObjectURL(new Blob([doc],{type:"text/html"}));
  const w=window.open(url,"_blank");
  if(!w){location.href=url}
  setTimeout(()=>URL.revokeObjectURL(url),120000);
}
/* Drucken direkt im Klick (ohne Verzögerung), damit iOS die Geste anerkennt */
function doPrint(){
  const html=$("#print").innerHTML;
  if(isIOS()&&isStandalone()){printWindow(html);return}
  try{window.print()}catch(e){printWindow(html)}
}
/* Datei speichern: am iPad/iPhone über das Teilen-Menü („In Dateien sichern“), sonst als Download */
function download(blob,name){
  const iosShare=isIOS()&&navigator.canShare&&typeof File==="function";
  if(iosShare){const f=new File([blob],name,{type:blob.type||"application/octet-stream"});
    if(navigator.canShare({files:[f]})){
      const tryShare=()=>navigator.share({files:[f],title:name}).then(()=>toast("Gespeichert bzw. geteilt")).catch(e=>{if(e&&e.name==="AbortError")return;if(e&&e.name==="NotAllowedError")return askShare();plainDownload(blob,name)});
      const askShare=()=>dialog(`<h2>Datei ist fertig</h2><p style="margin:0;color:var(--mut)">„${esc(name)}“ – über das Teilen-Menü in „Dateien“ sichern, per Mail senden oder AirDrop.</p>
        <div class="row" style="justify-content:flex-end"><button class="btn" id="dsx">Abbrechen</button><button class="btn pri" id="dsg">${I.exp}Teilen / Sichern</button></div>`,d=>{d.classList.add("narrow");
        d.querySelector("#dsx").onclick=()=>d.close();d.querySelector("#dsg").onclick=()=>{d.close();navigator.share({files:[f],title:name}).then(()=>toast("Gespeichert bzw. geteilt")).catch(e=>{if(e&&e.name!=="AbortError")plainDownload(blob,name)})}});
      if(navigator.userActivation&&!navigator.userActivation.isActive)return askShare();
      return tryShare();
    }
  }
  plainDownload(blob,name);
}
function plainDownload(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},60000);
  if(isIOS()&&isStandalone())toast(`Falls nichts passiert: ${NAME} in Safari öffnen und erneut speichern`)}
