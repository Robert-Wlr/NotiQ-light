"use strict";
/* ================== Schüler:innen verwalten ================== */
function openStudents(c){
  const rows=c.students.map(st=>({id:st.id,n:st.n,v:st.v,del:false}));
  const draw=d=>{
    d.querySelector("#sl").innerHTML=rows.map((r,i)=>`<tr style="${r.del?"opacity:.45":""}"><td style="color:var(--mut);text-align:right">${i+1}</td>
      <td><input type="text" data-i="${i}" data-k="n" value="${esc(r.n)}" ${r.del?"disabled":""} placeholder="Nachname" style="width:150px"></td>
      <td><input type="text" data-i="${i}" data-k="v" value="${esc(r.v)}" ${r.del?"disabled":""} placeholder="Vorname" style="width:130px"></td>
      <td>${r.id?`<span class="note">${(()=>{const st=c.students.find(x=>x.id===r.id);return Object.keys(st.g).length+" Noten"})()}</span>`:'<span class="note" style="color:var(--hon)">neu</span>'}</td>
      <td><button class="btn ghost" data-del="${i}" style="padding:4px 8px;${r.del?"":"color:var(--red)"}">${r.del?"zurückholen":"entfernen"}</button></td></tr>`).join("");
    d.querySelectorAll("[data-k]").forEach(inp=>inp.oninput=()=>rows[+inp.dataset.i][inp.dataset.k]=inp.value);
    d.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const r=rows[+b.dataset.del];if(!r.id){rows.splice(+b.dataset.del,1)}else r.del=!r.del;draw(d)});
  };
  dialog(`<h2>Schüler:innen · ${esc(c.name)} ${esc(c.fach)}</h2>
  <p class="note" style="margin:0">Namen korrigieren, Abgänge entfernen, Neuzugänge ergänzen. Entfernte Schüler:innen verlieren ihre Noten in dieser Klasse – im Archiv früherer Schuljahre bleiben sie erhalten.</p>
  <div class="prev" style="max-height:380px"><table><thead><tr><th>Nr.</th><th style="text-align:left">Nachname</th><th style="text-align:left">Vorname</th><th style="text-align:left">Noten</th><th></th></tr></thead><tbody id="sl"></tbody></table></div>
  <div class="row"><button class="btn" id="sa">${I.plus} Schüler:in hinzufügen</button><span class="note">Mehrere auf einmal: „Aus Excel einfügen“.</span></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="sx">Abbrechen</button><button class="btn pri" id="so">Übernehmen</button></div>`,d=>{
    d.querySelectorAll(".prev input").forEach(()=>{});draw(d);
    d.querySelector("#sa").onclick=()=>{rows.push({id:null,n:"",v:"",del:false});draw(d);const ins=d.querySelectorAll('[data-k="n"]');ins[ins.length-1].focus()};
    d.querySelector("#sx").onclick=()=>d.close();
    d.querySelector("#so").onclick=async()=>{
      const gone=rows.filter(r=>r.del);
      if(gone.length&&!(await askYesNo(`${gone.length} Schüler:in${gone.length>1?"nen":""} entfernen?`,`${gone.map(g=>esc(g.n+", "+g.v)).join("<br>")}<br><br>Alle Noten dieser Person${gone.length>1?"en":""} in dieser Klasse werden gelöscht. Ausgewertete Arbeiten unter <b>Korrektur</b> bleiben erhalten.`,"Ja, entfernen")))return;
      const next=[];
      for(const r of rows){if(r.del)continue;const n=r.n.trim(),v=r.v.trim();if(!n&&!v)continue;
        if(r.id){const st=c.students.find(x=>x.id===r.id);st.n=n;st.v=v;next.push(st)}else next.push(newStudent(n,v))}
      next.sort((a,b)=>a.n.localeCompare(b.n,"de")||a.v.localeCompare(b.v,"de"));
      c.students=next;save();d.close();render();toast(`${next.length} Schüler:innen`);
    };
  });
  setTimeout(()=>document.querySelectorAll("dialog .prev input[type=text]").forEach(i=>Object.assign(i.style,{border:"1px solid var(--line2)",borderRadius:"3px",padding:"4px 6px",background:"var(--inp)",color:"var(--ink)"})),0);
}

/* ================== Klasse ins nächste Schuljahr ================== */
function openTransfer(c){
  const src=Y();const idx=DB.years.indexOf(src);const later=DB.years.slice(idx+1);
  const rows=c.students.map(st=>({st,on:true}));
  dialog(`<h2>${esc(c.name)} ${esc(c.fach)} ins nächste Schuljahr</h2>
  <div class="grid2">
   <label>Ziel-Schuljahr<select id="ty">${later.map(y=>`<option value="${y.id}">${esc(y.name)}</option>`).join("")}<option value="__new">neu: ${esc(nextName(later.length?later[later.length-1].name:src.name))}</option></select></label>
   <label>Name der Klasse im neuen Jahr<input type="text" id="tn" value="${esc(promote(c.name))}"></label>
  </div>
  <div class="rubric">Schüler:innen</div>
  <p class="note" style="margin:0">Abgänge abwählen. Übernommen werden Namen und Einstellungen, keine Noten.</p>
  <div class="prev" style="max-height:240px"><table><tbody>${rows.map((r,i)=>`<tr><td><input type="checkbox" data-t="${i}" checked></td><td><b>${esc(r.st.n)}</b>, ${esc(r.st.v)}</td></tr>`).join("")||'<tr><td class="note">Noch keine Schüler:innen</td></tr>'}</tbody></table></div>
  <label>Neuzugänge (je Zeile „Nachname, Vorname“ – oder aus Excel einfügen)<textarea id="tnew" style="min-height:70px" placeholder="Zeller, Anna"></textarea></label>
  <div class="row" style="justify-content:flex-end"><button class="btn" id="tx">Abbrechen</button><button class="btn pri" id="to">Übernehmen</button></div>`,d=>{
    d.querySelectorAll("[data-t]").forEach(cb=>cb.onchange=()=>rows[+cb.dataset.t].on=cb.checked);
    d.querySelector("#tx").onclick=()=>d.close();
    d.querySelector("#to").onclick=()=>{
      let ty=d.querySelector("#ty").value,target;
      if(ty==="__new"){const name=nextName(later.length?later[later.length-1].name:src.name);target={id:uid(),name,classes:[],locked:false};DB.years.push(target)}
      else target=DB.years.find(y=>y.id===ty);
      const name=d.querySelector("#tn").value.trim()||c.name;
      let k=target.classes.find(x=>x.name===name&&x.fach===c.fach);
      if(!k){k=newClass(name,c.fach,{...c.set});target.classes.push(k)}
      const add=(n,v)=>{if(!k.students.some(s=>s.n.toLowerCase()===n.toLowerCase()&&s.v.toLowerCase()===v.toLowerCase()))k.students.push(newStudent(n,v))};
      rows.filter(r=>r.on).forEach(r=>add(r.st.n,r.st.v));
      d.querySelector("#tnew").value.split("\n").map(l=>l.trim()).filter(Boolean).forEach(l=>{const p=l.includes("\t")?l.split("\t"):l.split(",");add((p[0]||"").trim(),(p[1]||"").trim())});
      k.students.sort((a,b)=>a.n.localeCompare(b.n,"de")||a.v.localeCompare(b.v,"de"));
      DB.cur=target.id;view.cls=k.id;view.mode="buch";save();d.close();render();toast(`${k.name} in ${target.name}: ${k.students.length} Schüler:innen`);
    };
  });
}
