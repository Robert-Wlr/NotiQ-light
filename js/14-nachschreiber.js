"use strict";
/* ================== Nachschreiber ================== */
function openMissing(c){
  let all=false;const d=dialog(`<div id="msbox"></div>`,()=>{});d.classList.add("wide");
  const draw=()=>{
    const ks=all?Y().classes:[c],{ka,te}=missRows(ks);
    const lab=x=>{const t=KEYS(x.k.set,+x.key[0]).find(k=>k.k===x.key.slice(1));return `${t?t.l:x.key.slice(1)} · ${x.key[0]}. HJ`};
    const today=new Date().toLocaleDateString("sv");
    // Klassenarbeiten gruppiert nach Leistung
    const groups=[];ka.forEach(x=>{const g=(all?x.k.name+" · ":"")+lab(x);let G=groups.find(y=>y.g===g);if(!G)groups.push(G={g,rows:[],ord:(all?x.k.name:"")+x.key[0]+(x.key.includes("ka")?"0":"1")+x.key});G.rows.push(x)});
    groups.sort((a,b)=>a.ord.localeCompare(b.ord,"de",{numeric:true}));groups.forEach(G=>G.rows.sort((a,b)=>a.st.n.localeCompare(b.st.n,"de")));
    const tgroups=[];te.forEach(x=>{const g=(all?x.k.name+" · ":"")+x.h+". HJ";let G=tgroups.find(y=>y.g===g);if(!G)tgroups.push(G={g,k:x.k,h:x.h,rows:[]});G.rows.push(x)});
    tgroups.sort((a,b)=>a.g.localeCompare(b.g,"de",{numeric:true}));tgroups.forEach(G=>G.rows.sort((a,b)=>a.st.n.localeCompare(b.st.n,"de")));
    let j=0;const R=[];
    const kaHTML=groups.map(G=>`<div class="msg"><div class="msgh">${esc(G.g)}<span>${G.rows.length}</span></div><table class="mst"><tbody>${G.rows.map(x=>{R[j]=x;const late=x.m.d&&x.m.d<today;
      return `<tr><td><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td><td class="note">fehlt seit ${new Date(x.m.at).toLocaleDateString("de-DE")}</td><td><label class="msd">Nachtermin <input type="date" data-md="${j}" value="${x.m.d||""}" style="${late?"border-color:var(--red)":""}"></label></td><td><button class="btn ghost" data-mo="${j++}" style="padding:3px 6px">ohne Note erledigt</button></td></tr>`}).join("")}</tbody></table></div>`).join("");
    const T3=(k,h)=>(k.t3d||{})[h]||"";
    const teHTML=tgroups.map(G=>`<div class="msg"><div class="msgh">${esc(G.g)} · Pflicht bei Test ${artNH(G.k.set,"t",G.h)}<span>${G.rows.length}</span><label class="msd" style="margin-left:auto">Termin <input type="date" data-t3="${G.k.id}|${G.h}" value="${T3(G.k,G.h)}"></label></div><table class="mst"><tbody>${G.rows.map(x=>{R[j]=x;
      return `<tr><td><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td><td>fehlt bei ${x.miss.map(m=>"Test "+m.slice(-1)).join(" und ")||"–"}</td><td class="note">${x.done} von ${x.n} Tests mit Note</td><td><button class="btn ghost" data-to="${j++}" style="padding:3px 6px">ohne Note erledigt</button></td></tr>`}).join("")}</tbody></table></div>`).join("");
    const n=ka.length+te.length;
    d.querySelector("#msbox").innerHTML=`<div class="dlg"><div class="ohead"><div style="flex:1"><div class="rubric">Nachschreiber · ${all?"alle Klassen":esc(c.name+" "+c.fach)}</div><h2 style="margin:0">${n} offen</h2></div><button class="ib" id="mx" aria-label="Schließen">✕</button></div>
     <p class="note" style="margin:0">Im Notenbuch „f“ in eine Zelle tippen = fehlt. Sobald dort eine Note steht, ist der Eintrag erledigt.${ks.some(k=>testMin(k.set,1)||testMin(k.set,2))?" Tests mit Mindestzahl: Wer zu wenige Noten hat, muss zum letzten Test des Halbjahres – sobald genug Noten da sind, fällt die Person heraus.":""}</p>
     <label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" id="mall" ${all?"checked":""}> alle Klassen ${esc(Y().name)}</label>
     <div class="prev" style="max-height:min(60vh,560px);display:flex;flex-direction:column;gap:14px;padding:2px">
      <div class="mss"><div class="rubric">Klassenarbeiten${ka.some(x=>!/ka/.test(x.key))?" und weitere Leistungen":""}<b>${ka.length}</b></div>${kaHTML||`<div class="note">Niemand muss etwas nachschreiben.</div>`}</div>
      ${ks.some(k=>testMin(k.set,1)||testMin(k.set,2))?`<div class="mss"><div class="rubric">Tests · Pflicht beim letzten Test<b>${te.length}</b></div>${teHTML||`<div class="note">Niemand muss einen Test nachholen.</div>`}</div>`:""}
     </div>
     <div class="row" style="justify-content:flex-end">${n?`<button class="btn" id="mpr">${I.print}Liste drucken</button>`:""}<button class="btn pri" id="mx2">Fertig</button></div></div>`;
    const q=x=>d.querySelector(x);q("#mx").onclick=q("#mx2").onclick=()=>d.close();q("#mall").onchange=()=>{all=q("#mall").checked;draw()};
    d.querySelectorAll("[data-md]").forEach(inp=>inp.onchange=()=>{if(RO())return;R[+inp.dataset.md].m.d=inp.value;save();draw()});
    d.querySelectorAll("[data-t3]").forEach(inp=>inp.onchange=()=>{if(RO())return;const [cid,h]=inp.dataset.t3.split("|"),k=Y().classes.find(x=>x.id===cid);k.t3d=k.t3d||{};k.t3d[h]=inp.value;save()});
    d.querySelectorAll("[data-mo]").forEach(b=>b.onclick=async()=>{if(RO())return;const x=R[+b.dataset.mo];if(!(await askYesNo("Eintrag entfernen?",`${esc(x.st.v)} ${esc(x.st.n)} schreibt diese Leistung nicht nach – der Eintrag „fehlt“ wird entfernt.`,"Ja, entfernen",false)))return;delete x.st.miss[x.key];save();draw()});
    d.querySelectorAll("[data-to]").forEach(b=>b.onclick=async()=>{if(RO())return;const x=R[+b.dataset.to];if(!(await askYesNo("Kein Nachschreiben?",`${esc(x.st.v)} ${esc(x.st.n)} muss im ${x.h}. Halbjahr nicht zum letzten Test. Der Test-Schnitt rechnet mit den vorhandenen Tests.`,"Ja, entfernen",false)))return;testKeys(x.k.set,x.h).forEach(i=>{if(x.st.miss)delete x.st.miss[i]});save();draw()});
    const pr=q("#mpr");if(pr)pr.onclick=()=>{
      const tbl=(head,rows)=>`<table style="margin-bottom:10pt"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
      const kaP=groups.map(G=>`<div class="pr" style="margin:10pt 0 3pt">${esc(G.g)} · ${G.rows.length}</div>`+tbl(`<th>Nr.</th><th class="l">Name</th><th class="l">fehlt seit</th><th class="l">Nachtermin</th>`,G.rows.map((x,i)=>`<tr><td>${i+1}</td><td class="l"><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td><td class="l">${new Date(x.m.at).toLocaleDateString("de-DE")}</td><td class="l">${x.m.d?new Date(x.m.d).toLocaleDateString("de-DE"):""}</td></tr>`).join(""))).join("");
      const teP=tgroups.map(G=>`<div class="pr" style="margin:10pt 0 3pt">${esc(G.g)} · Pflicht bei Test ${artNH(G.k.set,"t",G.h)}${T3(G.k,G.h)?" am "+new Date(T3(G.k,G.h)).toLocaleDateString("de-DE"):""} · ${G.rows.length}</div>`+tbl(`<th>Nr.</th><th class="l">Name</th><th class="l">fehlt bei</th><th class="l">anwesend</th>`,G.rows.map((x,i)=>`<tr><td>${i+1}</td><td class="l"><b>${esc(x.st.n)}</b>, ${esc(x.st.v)}</td><td class="l">${x.miss.map(m=>"Test "+m.slice(-1)).join(", ")}</td><td class="l" style="width:22mm"></td></tr>`).join(""))).join("");
      $("#print").innerHTML=`<style>@page{size:A4 portrait;margin:14mm}</style><section class="pp"><div class="pl"></div><div class="ph"><div><div class="pr">NACHSCHREIBER · SCHULJAHR ${esc(Y().name)}</div><h3>${all?"Alle Klassen":esc(c.name+" "+c.fach)}</h3></div><div class="pm">${kuerzelHTML()}Stand ${new Date().toLocaleDateString("de-DE")}</div></div>
      ${groups.length?`<h4 style="margin:6pt 0 0;font-size:11pt">Klassenarbeiten</h4>${kaP}`:""}${tgroups.length?`<h4 style="margin:10pt 0 0;font-size:11pt">Tests – Pflicht beim letzten Test</h4>${teP}`:""}</section>`;doPrint()};
  };
  d.addEventListener("close",()=>{if(view.mode==="buch"&&cur())renderBook(cur())});
  draw();
}
