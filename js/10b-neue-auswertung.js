"use strict";
/* ================== Neue Auswertung: kurze Fragen → passendes Raster ================== */
/* o.vorl = statt einer Auswertung eine Vorlage anlegen oder bearbeiten */
function openNewKorr(o={}){
  const V=o.vorl,cls=V?[]:Y().classes.filter(c=>c.students.length);
  if(!cls.length&&!LIGHT&&!V){toast("Lege zuerst im Notenbuch eine Klasse mit Schüler:innen an");return}
  const c0=cls.find(c=>c.id===view.cls)||cls[0]||null;
  const W={kurz:!V&&UI.schnell&&isMobile()&&!!c0,step:0,cid:c0?c0.id:"",fach:c0?c0.fach:"",n:25,hj:hjNowG(),art:"ka",artN:"",key:"",zw:"s1",zp:20,vor:"",sa:"",max:100,nA:6,st:.5,mdl:false,mkey:"",abz:false,abzN:"Abzug Sprache",nK:0,einzel:true,saG:"",maxG:100,ekey:"",name:"",touched:false,hilfen:{}};
  const C=()=>cls.find(c=>c.id===W.cid)||null;
  const setCls=()=>{const c=C();if(c)W.fach=c.fach;const pf=c&&/pflege/i.test(c.fach)&&VL("a").find(v=>/pflege/i.test(v.name));W.vor=pf?pf.id:"";W.key="";W.mkey="";W.ekey="";vorlage()};
  /* Vorschlag für den Schlüssel: der zuletzt in dieser Klasse benutzte, sonst passend zum Notensystem */
  const schluessel=c=>{const l=c&&KL().find(L=>L.cls===c.id&&scList().some(e=>e.name===kSc(L,kG(L)).name));return l?kSc(l,kG(l)).name:c?schulartFromClass(c):"BG: Eingangsklasse"};
  const kenn=n=>scList().some(e=>e.name===n);
  const vorlage=()=>{const v=VL("a").find(x=>x.id===W.vor);Object.assign(W,{nK:0,einzel:true,mdl:false,abz:false,abzN:"Abzug Sprache",nA:6,st:.5,max:100,maxG:100,hilfen:{}});W.sa=W.saG=schluessel(C());
    if(v){Object.assign(W,JSON.parse(JSON.stringify(v.cfg)));W.hilfen=W.hilfen||{};if(!kenn(W.sa))W.sa=schluessel(C());if(!kenn(W.saG))W.saG=W.sa;W.key="";if(W.mdl&&C())W.mkey=pickFree(colsFor("m",W.hj),"")}};
  const alsCfg=()=>({art:W.art,artN:W.art==="x"?W.artN:"",sa:W.sa,saG:W.saG,max:W.max,maxG:W.maxG,nA:W.nA,st:W.st,mdl:W.mdl,abz:W.abz&&!W.nK,abzN:W.abzN,nK:W.nK,einzel:W.einzel,hilfen:{...W.hilfen}});
  /* allein ↔ mit weiteren KuK: Punkte sinnvoll vorbelegen */
  const setKuK=n=>{const a=W.nK;W.nK=n;if(!a&&n){W.maxG=W.max||100;W.saG=W.sa;W.max=W.saG==="Pflege: 3BFP"&&W.maxG===45?21:Math.round(W.maxG/(n+1)*2)/2}else if(a&&!n){W.max=W.maxG;W.sa=W.saG}};
  /* Spalten der Klasse für eine Leistungsart; „__new“ legt beim Fertigstellen eine weitere an */
  const colsFor=(art,hj)=>{const c=C();if(!c)return [];const out=kTargetsFor(c,hj).filter(o=>o.c===art).map(o=>({...o,n:c.students.filter(s=>num(s.g[o.key])).length}));
    const t=JSON.parse(JSON.stringify(c.set));if(addColumn(t,art,hj)&&!RO())out.push({key:"__new",l:`neue Spalte anlegen (${art==="ka"?"Klassenarbeit":art==="m"?"mündliche Note":artName(c.set,art)})`,n:0});return out};
  const pickFree=(list,cur)=>list.some(o=>o.key===cur)?cur:((list.find(o=>!o.n)||list[0]||{}).key||"");
  const artNeu=()=>{const c=C();return !!c&&W.art!=="ka"&&!artOn(c.set,W.art)};
  const autoName=()=>{const c=C(),n=W.art==="x"?(W.artN||(c?artName(c.set,"x"):KARTEN.x)):KARTEN[W.art],o=c&&W.key&&W.key!=="__new"?kKeyLabel(c,W.key):n+(c?` · ${W.hj}. HJ`:"");return [c?`${c.name} ${short(c.fach)||c.fach}`.trim():W.fach,o].filter(Boolean).join(" · ")};
  const muster=()=>{const L=newKorr("",[],null,scGet(W.sa).base);Object.assign(L,{nA:W.nA,step:W.st,mdl:W.mdl,abz:W.abz,abzN:W.abzN,nK:W.nK,einzel:W.einzel});return L};
  const vorschau=()=>{const cs=kCols(muster());return `<div class="gridwrap wprev"><table class="g kg"><thead><tr class="cols"><th style="text-align:left;padding-left:10px">Name</th>${cs.map(x=>`<th class="${x.sep?"sep ":""}${x.lil?"lil ":""}${x.note?"nt ":""}">${x.h}</th>`).join("")}</tr></thead><tbody>${["Muster, Mia","Beispiel, Ben"].map(n=>`<tr><td style="text-align:left;padding-left:10px;white-space:nowrap">${n}</td>${cs.map(x=>`<td class="${x.sep?"sep ":""}${x.lil?"lil ":""}${x.note?"tend":""}"><span class="v">${x.in?"·":""}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`};
  if(V){vorlage();if(V.cfg)Object.assign(W,V.cfg);W.name=V.name||""}else if(c0)setCls();else vorlage();
  const T=V?["Vorlage","Punkte","Zusätze"]:["Arbeit","Punkte","Zusätze","Fertig"];
  const d=dialog(`<div id="wz"></div>`,()=>{});d.classList.add("wizd");
  const q=x=>d.querySelector(x);
  const draw=()=>{const c=C();let b="";
    const sel=(id,opts,v)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(v)?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
    const colSel=(id,list,v,none)=>sel(id,[...(none?[["","— nicht ins Notenbuch —"]]:[]),...list.map(o=>[o.key,o.l+(o.n?` · ${o.n} Noten vorhanden`:"")])],v);
    if(W.kurz){const L1=colsFor(W.art,W.hj);W.key=pickFree(L1,W.key);const arten=Object.keys(KARTEN).filter(a=>a==="ka"||a===W.art||(c&&artOn(c.set,a)));
      q("#wz").innerHTML=`<div class="dlg"><div class="ohead"><div style="flex:1"><h3 style="margin:0;font-size:22px">Neue Korrektur</h3></div><button class="ib" id="wx" aria-label="Schließen">✕</button></div>
      ${vPills("a",W.vor,"Vorlage",1)}
      <label>Klasse${sel("wc",cls.map(k=>[k.id,`${k.name} ${k.fach}`]),W.cid)}</label>
      ${arten.length>1?`<div class="wkl">${arten.map(a=>`<button class="pill2 ${W.art===a?"on":""}" data-wa="${a}">${a==="x"?esc(artName(c.set,"x")):KARTEN[a]}</button>`).join("")}</div>`:""}
      <label>Kommt ins Notenbuch als${colSel("wk",L1,W.key)}</label>
      <div class="wz2"><label>Gesamtpunkte<input type="text" inputmode="decimal" id="wm" value="${kf(+W.max)}"></label><label>Aufgaben${sel("wna",[...Array(MAXA)].map((_,i)=>[i+1,i+1]),W.nA)}</label></div>
      <label>Notenschlüssel<select id="wsa">${scOpts(W.sa)}</select></label><div class="err" id="we"></div>
      ${W.mdl||W.abz||W.nK||hilfenText(W.hilfen)?`<p class="note">Mit ${[W.mdl?"mündlicher Note":"",W.abz?"Notenabzug":"",W.nK?`${W.nK} weiteren KuK`:"",hilfenText(W.hilfen)].filter(Boolean).join(", ")}</p>`:""}
      <button class="btn pri breit" id="wg">Los geht’s</button><button class="btn ghost breit" id="wmehr">Weitere Optionen</button></div>`;bind();return}
    if(W.step===0){
      const L1=colsFor(W.art,W.hj);W.key=pickFree(L1,W.key);
      b=V?`<h3>${V.id?"Korrektur-Vorlage bearbeiten":"Neue Korrektur-Vorlage"}</h3><label>Name der Vorlage<input type="text" id="wname" value="${esc(W.name)}" placeholder="z. B. Vokabeltest 20 Punkte"></label><div class="warts">${Object.keys(KARTEN).map(a=>`<button class="tpl ${W.art===a?"on":""}" data-wa="${a}"><b>${KARTEN[a]}</b></button>`).join("")}</div>${W.art==="x"?`<label>Wie heißt die Leistung?<input type="text" id="wan" value="${esc(W.artN)}"></label>`:""}<p class="note">Klasse, Halbjahr und Spalte wählst du erst, wenn du die Vorlage benutzt.</p>`:`<h3>Was möchtest du auswerten?</h3>
      ${vPills("a",W.vor,"Vorlage")}
      <div class="row">${LIGHT?"":`<label class="g2">Klasse${sel("wc",[...cls.map(k=>[k.id,`${k.name} ${k.fach} (${k.students.length})`]),["","ohne Klasse – Namen selbst eintragen"]],W.cid)}</label>`}
       ${c?`<label>Halbjahr${sel("wh",[[1,"1. Halbjahr"],[2,"2. Halbjahr"]],W.hj)}</label>`:`<label class="g2">Fach<input type="text" id="wf" value="${esc(W.fach)}" placeholder="z. B. Mathematik"></label><label style="width:110px">Anzahl SuS<input type="number" id="wn" min="1" max="40" value="${W.n}"></label>`}</div>
      <div class="warts">${Object.keys(KARTEN).map(a=>`<button class="tpl ${W.art===a?"on":""}" data-wa="${a}"><b>${a==="x"&&c&&artOn(c.set,"x")?esc(artName(c.set,"x")):KARTEN[a]}</b>${c&&a!=="ka"&&!artOn(c.set,a)?`<span class="note">noch nicht im Notenbuch</span>`:""}</button>`).join("")}</div>
      ${W.art==="x"&&(!c||!artOn(c.set,"x"))?`<label>Wie heißt die Leistung?<input type="text" id="wan" value="${esc(W.artN)}" placeholder="z. B. Referat, Heft, Portfolio"></label>`:""}
      ${c?(artNeu()?`<div class="wnew"><span><b>${esc(W.art==="x"?W.artN||"Diese Leistung":KARTEN[W.art])}</b> gibt es in ${esc(c.name)} noch nicht. Die Spalte wird im ${W.hj}. Halbjahr angelegt. Wie soll sie zählen?</span>
        <div class="row"><label class="g2">Zählt ${sel("wz1",MODES,W.zw)}</label>${W.zw==="p"?`<label style="width:120px">Anteil in %<input type="number" id="wzp" min="1" max="${gewM(c.set)}" value="${W.zp}"></label><span class="note" style="flex:1">Der Anteil geht vom mündlichen Teil ab (jetzt ${fmtG(gewM(c.set))} %). Alles Weitere stellst du in den Klasseneinstellungen ein.</span>`:""}</div></div>`
        :`<label>Spalte im Notenbuch${colSel("wk",L1,W.key)}</label>`):""}`}
    if(W.step===1){const nk=W.nK,el=c?colsFor("ka",W.hj).filter(o=>o.key!==W.key&&o.key!=="__new"):[],sk=(id,v,l)=>`<label class="g2">${l}<span style="display:flex;gap:6px"><select id="${id}" style="flex:1;min-width:0">${scOpts(v)}</select><button type="button" class="btn" data-neusc="${id}" title="Neuen Notenschlüssel anlegen">${I.plus}Neu</button></span></label>`,
      pt=(id,v,l)=>`<label style="width:140px">${l}<input type="number" id="${id}" min="1" step="0.5" value="${v}"></label>`;
      b=`<h3>Wie wird gerechnet?</h3>
      <div class="wq"><span>Wer korrigiert die Arbeit?</span><span class="seg"><button data-kuk="0" class="${nk?"":"on"}">Ich allein</button><button data-kuk="1" class="${nk?"on":""}">Mehrere KuK</button></span></div>
      ${nk?`<div class="wq"><span>Wie viele weitere KuK?</span><span class="seg">${[1,2,3,4].map(n=>`<button data-nk="${n}" class="${n===nk?"on":""}">${n}</button>`).join("")}</span></div>
      <div class="wq"><span>Welche Noten soll es geben?</span><span class="seg"><button data-ei="0" class="${W.einzel?"":"on"}">Nur Gesamtnote</button><button data-ei="1" class="${W.einzel?"on":""}">Auch Einzelnote für meinen Teil</button></span></div>
      <div class="row">${sk("wsg",W.saG,"Notenschlüssel der Gesamtarbeit")}${pt("wmg",W.maxG,"Punkte gesamt")}</div>
      <div class="row">${W.einzel?sk("wsa",W.sa,"Notenschlüssel für meinen Teil"):""}${pt("wm",W.max,"Punkte mein Teil")}</div>
      ${W.einzel&&c?`<label>Note Einzel kommt in die Spalte${colSel("wek",el,W.ekey,1)}</label>`:""}`
      :`<div class="row">${sk("wsa",W.sa,"Notenschlüssel")}${pt("wm",W.max,"Gesamtpunkte")}</div>`}
      <div class="row"><label>${nk?"Aufgaben in meinem Teil":"Anzahl Aufgaben"}${sel("wna",[...Array(MAXA)].map((_,i)=>[i+1,i+1]),W.nA)}</label><label class="g2">Punkte vergeben in${sel("wst",[[.5,"halben Punkten"],[1,"ganzen Punkten"]],W.st)}</label></div>
      <p class="note">${nk?"Für deinen Teil trägst du Punkte je Aufgabe ein, für die anderen KuK nur ihre Endpunkte. Daraus entsteht die Gesamtnote.":"Nur eine Gesamtpunktzahl ohne Aufgaben? Dann wähle 1 Aufgabe. Alles lässt sich später ändern."}</p>${vorschau()}`}
    if(W.step===2){const ml=colsFor("m",W.hj);
      const card=(id,on,t,s,body)=>`<div class="wopt ${on?"on":""}"><label class="arth"><input type="checkbox" id="${id}" ${on?"checked":""}><span><b>${t}</b><small>${s}</small></span></label>${on&&body?`<div class="row">${body}</div>`:""}</div>`;
      b=`<h3>Was soll noch erfasst werden?</h3>
      ${card("wmd",W.mdl,"Mündliche Note","z. B. eine Präsentations- oder Gesprächsnote direkt neben den Punkten",c?`<label class="g2">kommt in die Spalte${colSel("wmk",ml,W.mkey,1)}</label>`:"")}
      ${W.nK?`<p class="note">Ein Notenabzug ist nur möglich, wenn du allein korrigierst.</p>`:card("wab",W.abz,"Notenabzug","wird von der Note abgezogen, z. B. für Sprache oder Form",`<label class="g2">Bezeichnung<input type="text" id="wabn" value="${esc(W.abzN)}"></label>`)}
      <div class="wopt hwz"><div class="arth" style="cursor:default"><span><b>Hilfen beim Korrigieren</b><small>erscheinen neben der Tabelle, später in den Einstellungen der Korrektur an- und abschaltbar</small></span></div><div class="hchks">${hilfenChecks(W.hilfen,"wh")}</div></div>
      ${vorschau()}`}
    if(W.step===3){if(!W.touched)W.name=autoName();
      const Z=[["Arbeit",`${W.art==="x"?W.artN||(c?artName(c.set,"x"):KARTEN.x):KARTEN[W.art]}${W.fach?" · "+W.fach:""}`],["Für",c?`${c.name} · ${c.students.length} Schüler:innen`:`${W.n} leere Zeilen`],["Notenbuch",c?(artNeu()?`neue Spalte · zählt ${MODES.find(m=>m[0]===W.zw)[1].replace("in %",`von ${W.zp} %`)}`:W.key==="__new"?"neue Spalte":kKeyLabel(c,W.key)):"nicht verknüpft"],["Punkte",`${W.nK?`${kf(+W.maxG)} gesamt, davon ${kf(+W.max)} in meinem Teil`:kf(+W.max)} · ${W.nA} Aufgabe${W.nA>1?"n":""}`],["Schlüssel",W.nK?W.saG+(W.einzel?` · mein Teil: ${W.sa}`:""):W.sa],["Korrektur",W.nK?`mit ${W.nK} weiteren KuK · ${W.einzel?"Gesamtnote und Einzelnote":"nur Gesamtnote"}`:"allein"],["Zusätze",[W.mdl?"mündliche Note":"",W.abz&&!W.nK?W.abzN:"",hilfenText(W.hilfen)].filter(Boolean).join(", ")||"keine"]];
      b=`<h3>Passt das so?</h3><label>Bezeichnung<input type="text" id="wname" value="${esc(W.name)}"></label><dl class="wsum">${Z.map(([a,v])=>`<dt>${a}</dt><dd>${esc(v)}</dd>`).join("")}</dl>${vorschau()}`}
    q("#wz").innerHTML=`<div class="dlg"><div class="ohead"><div style="flex:1"><div class="rubric">${V?"Korrektur-Vorlage":"Neue Auswertung"} · Schritt ${W.step+1} von ${T.length}</div></div><button class="ib" id="wx" aria-label="Schließen">✕</button></div>
      <div class="wsteps">${T.map((t,i)=>`<button class="${i===W.step?"on":i<W.step?"done":""}" data-ws="${i}" ${i>W.step?"disabled":""}>${t}</button>`).join("")}</div><div class="wbody">${b}</div><div class="err" id="we"></div>
      <div class="row" style="justify-content:space-between"><button class="btn" id="wb" ${W.step?"":"style=visibility:hidden"}>← Zurück</button><span class="row">${!V&&W.step===3?`<button class="btn" id="wvs">Als Vorlage speichern</button>`:""}${!V&&W.step===0&&W.vor&&!artNeu()?`<button class="btn" id="wdir">Direkt anlegen</button>`:""}<button class="btn pri" id="wg">${V&&W.step===2?"Vorlage speichern":W.step===3?"Auswertung anlegen":"Weiter →"}</button></span></div></div>`;
    bind()};
  const bind=()=>{
    const on=(id,fn,re=true)=>{const e=q("#"+id);if(e)e.onchange=()=>{fn(e.type==="checkbox"?e.checked:e.value);if(re)draw()}},txt=(id,fn)=>{const e=q("#"+id);if(e)e.oninput=()=>fn(e.value)};
    on("wc",v=>{W.cid=v;setCls()});on("wh",v=>{W.hj=+v;W.key=W.mkey=W.ekey=""});txt("wf",v=>W.fach=v.trim());txt("wn",v=>W.n=+v);txt("wan",v=>W.artN=v.trim());on("wk",v=>W.key=v,false);on("wz1",v=>W.zw=v);txt("wzp",v=>W.zp=+v);
    d.querySelectorAll("[data-wa]").forEach(b=>b.onclick=()=>{W.art=b.dataset.wa;W.key="";draw()});vBind(d,"a",v=>{W.vor=v?v.id:"";vorlage();draw()},draw);
    if(q("#wdir"))q("#wdir").onclick=async()=>{if(await anlegen())d.close()};
    if(q("#wvs"))q("#wvs").onclick=async()=>{const nm=await askText("Als Vorlage speichern","Name der Vorlage",vFrei("a",W.art==="x"?W.artN||KARTEN.x:KARTEN[W.art]));if(!nm)return;VL("a").push({id:uid(),name:vFrei("a",nm),cfg:alsCfg()});save();toast(`Vorlage „${nm}“ gespeichert`)};
    on("wsa",v=>W.sa=v,false);txt("wm",v=>W.max=NR.parseNum(v));on("wna",v=>W.nA=+v);on("wst",v=>W.st=+v);
    d.querySelectorAll("[data-wh],[data-whw]").forEach(x=>x.onchange=()=>{W.hilfen=hilfenRead(d,"wh")});on("wmd",v=>{W.mdl=v;if(v&&C())W.mkey=pickFree(colsFor("m",W.hj),W.mkey)});on("wmk",v=>W.mkey=v,false);on("wab",v=>W.abz=v);txt("wabn",v=>W.abzN=v.trim());const ab=q("#wabn");if(ab)ab.onchange=draw;
    d.querySelectorAll("[data-kuk]").forEach(b=>b.onclick=()=>{setKuK(+b.dataset.kuk?(W.nK||1):0);draw()});d.querySelectorAll("[data-nk]").forEach(b=>b.onclick=()=>{W.nK=+b.dataset.nk;draw()});d.querySelectorAll("[data-ei]").forEach(b=>b.onclick=()=>{W.einzel=b.dataset.ei==="1";draw()});
    d.querySelectorAll("[data-neusc]").forEach(b=>b.onclick=()=>openScaleEditor({neu:true,max:b.dataset.neusc==="wsg"?W.maxG:W.max,onDone:n=>{if(b.dataset.neusc==="wsg")W.saG=n;else W.sa=n;draw()}}));
    on("wsg",v=>W.saG=v,false);txt("wmg",v=>W.maxG=NR.parseNum(v));on("wek",v=>W.ekey=v,false);
    txt("wname",v=>{W.name=v;W.touched=true});
    q("#wx").onclick=()=>d.close();if(q("#wb"))q("#wb").onclick=()=>{W.step--;draw()};if(q("#wmehr"))q("#wmehr").onclick=()=>{W.kurz=false;draw()};d.querySelectorAll("[data-ws]").forEach(b=>b.onclick=()=>{W.step=+b.dataset.ws;draw()});
    q("#wg").onclick=async()=>{const err=t=>q("#we").textContent=t,c=C();
      if(W.kurz){if(artNeu()){W.kurz=false;return draw()}if(!(W.max>0))return err("Bitte die Gesamtpunktzahl eintragen.");if(await anlegen())d.close();return}
      if(W.step===0&&W.art==="x"&&!W.artN&&(!c||artNeu()))return err("Bitte der Leistung einen Namen geben.");
      if(W.step===0&&artNeu()&&W.zw==="p"&&!(W.zp>0&&W.zp<=gewM(c.set)))return err(`Möglich sind 1 bis ${fmtG(gewM(c.set))} %.`);
      if(W.step===1&&!(W.max>0))return err("Bitte die Gesamtpunktzahl eintragen.");
      if(W.step===1&&W.nK&&!(W.maxG>0))return err("Bitte die Punkte der Gesamtarbeit eintragen.");
      if(V&&W.step===0){const nm=W.name.trim();if(!nm)return err("Bitte einen Namen eingeben.");if(VL("a").some(x=>x.id!==V.id&&x.name===nm))return err("Diesen Vorlagennamen gibt es schon.")}
      if(V&&W.step===2){if(V.id){V.name=W.name.trim();V.cfg=alsCfg()}else VL("a").push({id:uid(),name:W.name.trim(),cfg:alsCfg()});save();d.close();if(o.fertig)o.fertig();return}
      if(W.step<3){W.step++;draw();return}
      if(await anlegen())d.close()}};
  const anlegen=async()=>{const c=C();
    if(c&&!artNeu()&&W.key!=="__new"){const n=c.students.filter(s=>num(s.g[W.key])).length;
      if(n&&!(await askYesNo("Spalte schon belegt",`In ${esc(c.name)} · ${esc(kKeyLabel(c,W.key))} stehen schon ${n} Noten. Trotzdem als Ziel verwenden? Überschrieben wird erst nach Rückfrage.`,"Ja, verwenden",false)))return false}
    const rows=c?kClassRows(c):Array.from({length:Math.max(1,Math.min(40,W.n||25))},()=>kRow()),se=scGet(W.sa);
    const L=newKorr(W.name.trim()||autoName()||"Neue Auswertung",rows,c&&c.id,se.base);L.sc=snap(se.name);
    Object.assign(L,{fach:W.fach,art:W.art,artN:W.art==="x"?(W.artN||(c?artName(c.set,"x"):"")):"",max:W.max,step:W.st,nA:W.nA,tasks:[W.nA],mdl:W.mdl,abz:W.abz&&!W.nK,abzN:W.abzN,nK:W.nK,einzel:W.einzel,hilfen:{...W.hilfen}});kTools(L);
    if(W.nK){const sg=scGet(W.saG);L.schulartG=sg.base;L.scG=snap(sg.name);L.maxG=W.maxG;L.stepG=W.st}
    if(c){let key=W.key;
      if(artNeu()){const a={...artCfg(c.set,W.art),n1:0,n2:0,...modeSet(W.zw),p:W.zp};if(W.art==="x")a.name=W.artN;c.set.arten={...(c.set.arten||{}),[W.art]:a};key=addColumn(c.set,W.art,W.hj)}
      else if(key==="__new")key=addColumn(c.set,W.art,W.hj);
      const mk=W.mdl&&W.mkey?(W.mkey==="__new"?addColumn(c.set,"m",W.hj):W.mkey):"";
      const keys={[kSrcMain(L)]:key};if(mk)keys.mdl=mk;if(W.nK&&W.einzel&&W.ekey)keys.note=W.ekey;L.tg={cid:c.id,keys};L.clsName=c.name;L.clsFach=c.fach}
    KL().unshift(L);save();view.kid=L.id;view.mode="erst";render();return true};
  draw();
}
