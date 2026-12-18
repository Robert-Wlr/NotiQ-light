"use strict";
/* ================== Oberfläche: aufgeräumt am Desktop, schnell am Handy ==================
   Jede Verbesserung lässt sich in config.js unter „oberflaeche“ einzeln abschalten.
   Desktop: leiste (ruhige Werkzeugleiste), panel (Ergebnisse rechts), schublade (Einstellungen rechts)
   Handy:   liste (kompakte Korrektur-Liste), einzeln (eine Person nach der anderen), spalte (Noten spaltenweise), schnell (kurzer Start) */
const UI=CFG.oberflaeche;
/* kleines Aufklappmenü aus vorhandenen Knöpfen: sie behalten ihre Funktion */
function menue(label,btns,cls){const w=document.createElement("div");w.className="mnu "+(cls||"");w.innerHTML=`<button class="btn" aria-haspopup="true" aria-expanded="false">${label}</button><div class="mnb" hidden></div>`;
  const b=w.firstChild,box=w.lastChild,zu=()=>{box.hidden=true;b.setAttribute("aria-expanded","false");removeEventListener("pointerdown",aussen,true);removeEventListener("keydown",esc1,true)},aussen=e=>{if(!w.contains(e.target))zu()},esc1=e=>{if(e.key==="Escape"){zu();b.focus()}};
  btns.filter(Boolean).forEach(x=>{x.classList.remove("pri");box.appendChild(x);x.addEventListener("click",zu)});
  b.onclick=()=>{if(!box.hidden)return zu();box.hidden=false;b.setAttribute("aria-expanded","true");addEventListener("pointerdown",aussen,true);addEventListener("keydown",esc1,true)};return w}
const mkBtn=(html,fn,cls)=>{const b=document.createElement("button");b.className="btn "+(cls||"");b.innerHTML=html;b.onclick=fn;return b};

/* ---------- Notenbuch ---------- */
function uiBuch(c){const root=$("#content");
  if(!isMobile()){if(!UI.leiste)return;root.classList.add("ruhig");
    const t=root.querySelector(".head .tools"),ch=root.querySelector(".chips"),p=document.createElement("p");p.className="uz";p.textContent=[...ch.querySelectorAll(".chip")].slice(0,-1).map(x=>x.textContent).join(" · ");ch.replaceWith(p);
    const set=mkBtn(I.cog+"Einstellungen der Klasse",()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openSettings(c)});
    t.insertBefore(menue("Klasse verwalten ▾",[$("#stud"),$("#paste"),$("#trans"),set,mkBtn(I.paste+"Klassen-Vorlagen",()=>openVorlagen("k"))]),$("#exp"));return}
  if(UI.spalte&&c.students.length&&!RO()){const r=root.querySelector(".mhjrow"),b=mkBtn(I.plus+"Noten eintragen",()=>openSpalte(c),"pri breit");r.before(b)}}

/* ---------- Korrektur: Liste und Editor ---------- */
function uiListe(){const root=$("#content"),t=root.querySelector(".head .tools");if(!t)return;
  if(isMobile()){if(!UI.liste)return;root.classList.add("klein");const nw=$("#knew");nw.classList.add("breit");t.innerHTML===""||t.before(nw);nw.lastChild.textContent="Neue Korrektur";
    t.appendChild(menue("Mehr ▾",[$("#ktm0"),$("#kall"),$("#kkey"),$("#kvor"),$("#klight")]))}
  else if(UI.leiste)t.insertBefore(menue("Mehr ▾",[$("#kall"),$("#klight")]),$("#knew"))}
function uiEditor(L){const root=$("#content");
  if(isMobile()){if(UI.einzeln&&!RO())uiPersonen(L);return}
  if(UI.leiste){root.classList.add("ruhig");const t=root.querySelector(".head .tools"),ch=root.querySelector(".chips"),p=document.createElement("p");p.className="uz";p.textContent=[...ch.querySelectorAll(".chip")].slice(0,-1).map(x=>x.textContent).join(" · ");ch.replaceWith(p);
    const set=mkBtn(I.cog+"Einstellungen",()=>{if(RO())return toast("Archiv – erst Bearbeitung freigeben");openKSettings(L)}),km=$("#kmore");km.textContent="Duplizieren, löschen …";
    t.insertBefore(set,$("#ktr")||null);t.insertBefore(menue("Mehr ▾",[$("#kpaste"),$("#kxl"),km]),$("#ktr")||null)}
  if(UI.panel){const g=document.createElement("div");g.className="kzwei";const li=document.createElement("div"),re=document.createElement("aside");li.className="kli";re.className="kre";re.setAttribute("aria-label","Ergebnisse");
    const st=$("#kstrip");st.before(g);g.append(li,re);re.append(st);let n=g.nextElementSibling;while(n){const x=n.nextElementSibling;(n.classList.contains("kpanels")?re:li).append(n);n=x}}}

/* Handy: Personenliste statt breiter Tabelle */
function uiPersonen(L){const root=$("#content"),gw=root.querySelector(".gridwrap"),C=kCompute(L),mk=kMainKey(L),tp=kG(L)?L.schulartG:L.schulart,f=kCols(L).filter(c=>c.in);
  const sw=document.createElement("div");sw.className="pkopf";sw.innerHTML=`<button class="btn pri breit" id="pgo"></button><span class="seg"><button class="${view.ktab?"":"on"}" data-pt="0">Liste</button><button class="${view.ktab?"on":""}" data-pt="1">Tabelle</button></span>`;gw.before(sw);
  const offen=L.rows.findIndex((r,i)=>!r.miss&&f.some(c=>c.k[0]==="a"&&c.k!=="abz"&&kGet(r,c.k)===null));
  sw.querySelector("#pgo").textContent=offen<0?"Noch einmal durchgehen":offen===0&&!L.rows.some(r=>r.a.some(x=>x!==null))?"Punkte eintragen":"Weiter mit "+(firstGiven(L.rows[offen].v)||L.rows[offen].k||`Zeile ${offen+1}`);sw.querySelector("#pgo").onclick=()=>openEinzeln(L,Math.max(0,offen));
  sw.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{view.ktab=b.dataset.pt==="1";renderKEditor(L)});
  if(view.ktab)return;gw.hidden=true;const tl=gw.nextElementSibling;if(tl&&tl.classList.contains("tools"))tl.hidden=true;
  const l=document.createElement("div");l.className="pliste";l.innerHTML=L.rows.map((r,i)=>{const c=C.rows[i],n=f.filter(x=>x.k[0]==="a"&&x.k!=="abz"&&kGet(r,x.k)!==null).length,g=c[mk];
    return `<button data-pi="${i}"><b>${esc(r.v||r.k?`${firstGiven(r.v)} ${r.k}`.trim():`Zeile ${i+1}`)}</b><span class="note">${r.miss?"fehlt":n===0?"offen":n<L.nA?`${n} von ${L.nA} Aufgaben`:`${kf(c.sum)} Punkte`}</span><i class="${g==null?"leer":kFail(g,tp,L.tie)?"bad":""}">${g==null?"–":NR.fmtGrade(g,tp)}</i></button>`}).join("");
  gw.before(l);l.querySelectorAll("[data-pi]").forEach(b=>b.onclick=()=>openEinzeln(L,+b.dataset.pi))}

/* Handy: eine Person, große Felder, eigenes Ziffernfeld (die Bildschirmtastatur verdeckt nichts) */
function openEinzeln(L,i){const cols=kCols(L).filter(c=>c.in),d=dialog(`<div id="ezb"></div>`,()=>{});d.classList.add("voll");let k=0,neu=true,buf="";
  const r=()=>L.rows[i],name=x=>x.v||x.k?`${x.v} ${x.k}`.trim():`Zeile ${i+1}`,erst=()=>{const j=cols.findIndex(c=>kGet(r(),c.k)===null);k=j<0?0:j;neu=true};erst();
  const draw=()=>{const C=kCompute(L).rows[i],mk=kMainKey(L),tp=kG(L)?L.schulartG:L.schulart,g=C[mk];
    d.querySelector("#ezb").innerHTML=`<div class="ezk"><button class="ib onav" data-x="prev" ${i?"":"disabled"} aria-label="Vorherige Person">‹</button><div><b>${esc(name(r()))}</b><span class="note">${i+1} von ${L.rows.length} · ${esc(L.name)}</span></div><button class="ib onav" data-x="next" ${i<L.rows.length-1?"":"disabled"} aria-label="Nächste Person">›</button><button class="ib" data-x="zu" aria-label="Schließen">✕</button></div>
     <div class="ezf">${cols.map((c,j)=>{const v=kGet(r(),c.k);return `<button class="${j===k?"on":""} ${c.lil?"lil":""}" data-k="${j}"><span>${c.h}</span><b>${r().miss&&c.k==="a0"?"fehlt":j===k&&!neu?esc(buf)||"–":v===null?"–":kf(v)}</b></button>`}).join("")}</div>
     <div class="ezs"><span>${kG(L)?"mein Teil":"Punkte"} <b>${C.sum==null?"–":kf(C.sum)}</b>${kG(L)?` · gesamt <b>${C.tot==null?"–":kf(C.tot)}</b>`:` von ${kf(L.max)}`}</span><span class="ezn ${g==null?"leer":kFail(g,tp,L.tie)?"bad":""}">${g==null?"–":NR.fmtGrade(g,tp)}</span></div>
     <div class="ezp">${[7,8,9,4,5,6,1,2,3].map(n=>`<button data-z="${n}">${n}</button>`).join("")}<button data-z="," >,</button><button data-z="0">0</button><button data-x="weg" aria-label="Löschen">⌫</button></div>
     <div class="eza"><button class="btn" data-x="f">${r().miss?"doch da":"fehlt"}</button><button class="btn pri" data-x="weiter">${k<cols.length-1?`Weiter zu ${cols[k+1].h}`:i<L.rows.length-1?"Fertig · nächste Person":"Fertig"}</button></div>`;
    d.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{k=+b.dataset.k;neu=true;draw()});d.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>zahl(b.dataset.z));d.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>akt(b.dataset.x))};
  const setz=v=>{if(v!==null)r().miss=false;kSet(r(),cols[k].k,v);save()};
  const zahl=z=>{if(neu){buf="";neu=false}if(z===","&&buf.includes(","))return;if(buf.replace(",","").length>=4)return;buf+=z===","&&!buf?"0,":z;setz(NR.parseNum(buf));draw()};
  const geh=n=>{kCheckRows(L,[i]);i=n;erst();draw()};
  const akt=x=>{if(x==="zu")return d.close();if(x==="prev"&&i)return geh(i-1);if(x==="next"&&i<L.rows.length-1)return geh(i+1);
    if(x==="weg"){if(neu){const v=kGet(r(),cols[k].k);buf=v===null?"":kf(v);neu=false}buf=buf.slice(0,-1);setz(NR.parseNum(buf));return draw()}
    if(x==="f"){r().miss=!r().miss;save();if(r().miss&&i<L.rows.length-1)return geh(i+1);return draw()}
    if(x==="weiter"){if(k<cols.length-1){k++;neu=true;return draw()}if(i<L.rows.length-1)return geh(i+1);d.close()}};
  d.addEventListener("keydown",e=>{if(/^[0-9]$/.test(e.key))zahl(e.key);else if(e.key===","||e.key===".")zahl(",");else if(e.key==="Backspace")akt("weg");else if(e.key==="Enter"){e.preventDefault();akt("weiter")}});
  d.addEventListener("close",()=>{kCheckRows(L,[i]);if(view.mode==="erst"&&view.kid===L.id)renderKEditor(L)});draw()}

/* Handy: eine Spalte des Notenbuchs für die ganze Klasse eintragen */
function openSpalte(c){const s=c.set,np=s.system==="NP",dez=s.system==="Dezimal",alle=[1,2].flatMap(h=>kTargetsFor(c,h).map(t=>({...t,h}))),hj=view.mhj==="2"?2:1;
  const leer=t=>!c.students.some(st=>num(st.g[t.key]));let t=alle.find(x=>x.h===hj&&leer(x))||alle.find(x=>x.h===hj)||alle[0],i=0,buf=null;
  const d=dialog(`<div id="spb"></div>`,()=>{});d.classList.add("voll");
  const erst=()=>{const j=c.students.findIndex(st=>!num(st.g[t.key])&&!missOpen(st,t.key));i=j<0?0:j;buf=null};erst();
  const set=v=>{const st=c.students[i];if(v===null)delete st.g[t.key];else{st.g[t.key]=v;if(st.miss)delete st.miss[t.key]}save()};
  const draw=()=>{const st=c.students[i],v=st.g[t.key],b=num(v)?(v%1===.75?Math.ceil(v):Math.floor(v)):null,m=num(v)?Math.round((v-b)*100)/100:0;
    d.querySelector("#spb").innerHTML=`<div class="ezk"><div><b>${esc(c.name)} ${esc(c.fach)}</b><select id="spk" aria-label="Spalte">${alle.map(x=>`<option value="${x.key}" ${x===t?"selected":""}>${esc(x.l)} · ${x.h}. HJ</option>`).join("")}</select></div><button class="ib" data-x="zu" aria-label="Schließen">✕</button></div>
     <div class="spl">${c.students.map((x,j)=>`<button class="${j===i?"on":""}" data-i="${j}"><span>${esc(x.n)}, ${esc(firstGiven(x.v))}</span><b class="${isBad(x.g[t.key],s.system)?"bad":""}">${missOpen(x,t.key)?"fehlt":fmtG(x.g[t.key])||"–"}</b></button>`).join("")}</div>
     ${np?`<div class="ezp np">${[15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(n=>`<button data-n="${n}" class="${v===n?"on":""}">${n}</button>`).join("")}</div>`
      :`<div class="ezp n6">${[1,2,3,4,5,6].map(n=>`<button data-n="${n}" class="${b===n?"on":""}">${n}</button>`).join("")}</div>${dez?`<div class="ezp n5">${[0,1,2,3,4,5,6,7,8,9].map(n=>`<button data-d="${n}" ${b===null||b===6&&n?"disabled":""} class="${b!==null&&Math.round((v-b)*10)===n?"on":""}">,${n}</button>`).join("")}</div>`
      :`<div class="ezp n3">${[["+",-.25],[",5",.5],["−",.25]].map(([l,x])=>`<button data-m="${x}" ${b===null||(b===1&&x<0)||(b===6&&x>0)?"disabled":""} class="${b!==null&&m===x?"on":""}">${b??""}${l}</button>`).join("")}</div>`}`}
     <div class="eza"><button class="btn" data-x="f">fehlt</button><button class="btn" data-x="weg">leeren</button><button class="btn pri" data-x="weiter">${i<c.students.length-1?"Weiter":"Fertig"}</button></div>`;
    const on=d.querySelector(".spl .on");if(on)on.scrollIntoView({block:"center"});
    d.querySelector("#spk").onchange=e=>{t=alle.find(x=>x.key===e.target.value);erst();draw()};
    d.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{i=+x.dataset.i;draw()});
    d.querySelectorAll("[data-n]").forEach(x=>x.onclick=()=>{set(+x.dataset.n);if(np)weiter();else draw()});
    d.querySelectorAll("[data-m]").forEach(x=>x.onclick=()=>{set(m===+x.dataset.m?b:b+ +x.dataset.m);draw()});d.querySelectorAll("[data-d]").forEach(x=>x.onclick=()=>{set(Math.round((b+ +x.dataset.d/10)*10)/10);weiter()});
    d.querySelectorAll("[data-x]").forEach(x=>x.onclick=()=>{const a=x.dataset.x;if(a==="zu")d.close();else if(a==="weg"){set(null);if(c.students[i].miss)delete c.students[i].miss[t.key];draw()}else if(a==="f"){const st=c.students[i];delete st.g[t.key];st.miss=st.miss||{};st.miss[t.key]=st.miss[t.key]||{at:Date.now(),d:""};save();weiter()}else weiter()})};
  const weiter=()=>{if(i<c.students.length-1){i++;draw()}else d.close()};
  d.addEventListener("close",()=>{view.mhj=String(t.h);if(view.mode==="buch"&&cur()===c)renderBook(c)});draw()}

/* ---------- Einstellungen als Schublade: Abschnitte zum Aufklappen, Tabelle bleibt sichtbar ---------- */
function uiSchublade(d,offen){if(!UI.schublade||isMobile())return;d.classList.add("schub");const box=d.querySelector(".dlg"),ks=[...box.children],fuss=ks[ks.length-1];let det=null;fuss.classList.add("sfuss");
  ks.forEach(n=>{if(n===fuss)return;if(n.classList.contains("rubric")||n.id==="srub"){det=document.createElement("details");const i=box.querySelectorAll(":scope>details").length;det.open=offen.includes(i);n.before(det);const s=document.createElement("summary");s.append(n);det.append(s);const b=document.createElement("div");b.className="sinh";det.append(b);return}if(det)det.lastChild.append(n)});
  d.addEventListener("invalid",e=>{const x=e.target.closest("details");if(x)x.open=true},true)}
