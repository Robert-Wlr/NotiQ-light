"use strict";
/* ================== Einfügen aus Excel ================== */
function targets(c){
  const t=[["","— ignorieren —"],["n","Nachname"],["v","Vorname"],["nv","Nachname, Vorname"],["vn","Vorname Nachname"],["bem","Bemerkung"]];
  for(const hj of [1,2])for(const k of KEYS(c.set,hj))if(k.t!=="vok")t.push([hj+k.k,`${k.l} · ${hj}. HJ`]);
  return t;
}
function openPaste(c){
  dialog(`<h2>Aus Excel einfügen · ${esc(c.name)} ${esc(c.fach)}</h2>
  <p style="margin:0;color:var(--mut)">Markiere in Excel die Zeilen (mit oder ohne Kopfzeile), kopiere sie und füge sie hier mit Strg+V bzw. ⌘+V ein. Danach ordnest du jeder Spalte zu, was sie enthält.</p>
  <textarea id="pt" placeholder="Hier einfügen …"></textarea>
  <div id="pp"></div>
  <div class="row" style="justify-content:space-between"><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="pr"> vorhandene Liste ersetzen</label>
  <div class="row"><button class="btn" id="px">Abbrechen</button><button class="btn pri" id="po">Übernehmen</button></div></div>`,d=>{
    let rows=[],map=[];
    const T=targets(c);
    const guess=(hdr,i,n)=>{const h=(hdr||"").toLowerCase();
      if(/nach/.test(h))return "n";if(/vor/.test(h))return "v";if(/name/.test(h))return "nv";if(/bem/.test(h))return "bem";
      const m=h.match(/ka\s*(\d)/);if(m)return "1ka"+m[1];if(/gfs/.test(h))return "1gfs";if(/m(dl|ündl)/.test(h))return "1m1";
      return i===0?(n>1?"n":"nv"):i===1?"v":"";};
    const parse=()=>{
      const txt=d.querySelector("#pt").value.replace(/\r/g,"").replace(/\n+$/,"");
      rows=txt?txt.split("\n").map(l=>l.split("\t")):[];
      const n=Math.max(0,...rows.map(r=>r.length));
      const hasHdr=rows.length&&rows[0].every(x=>!parseGrade(x,c.set.system).ok||x.trim()==="")&&rows[0].some(x=>/[a-zäöü]/i.test(x))&&rows.length>1&&/name|vor|nach|ka|note/i.test(rows[0].join(" "));
      const hdr=hasHdr?rows[0]:[];
      map=[...Array(n)].map((_,i)=>guess(hdr[i],i,n));
      d.dataset.hdr=hasHdr?1:0;
      const body=hasHdr?rows.slice(1):rows;
      let h=`<div class="note">${body.length} Zeilen erkannt${hasHdr?" · Kopfzeile wird übersprungen":""}</div><div class="prev"><table><thead><tr>`;
      for(let i=0;i<n;i++)h+=`<th><select data-i="${i}">${T.map(([v,l])=>`<option value="${v}" ${map[i]===v?"selected":""}>${l}</option>`).join("")}</select></th>`;
      h+=`</tr></thead><tbody>${body.slice(0,40).map(r=>`<tr>${[...Array(n)].map((_,i)=>`<td>${esc(r[i]||"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      d.querySelector("#pp").innerHTML=rows.length?h:"";
      d.querySelectorAll("#pp select").forEach(s=>s.onchange=()=>map[+s.dataset.i]=s.value);
    };
    d.querySelector("#pt").addEventListener("input",parse);
    d.querySelector("#px").onclick=()=>d.close();
    d.querySelector("#po").onclick=()=>{
      const body=d.dataset.hdr==="1"?rows.slice(1):rows;
      if(!body.length){d.close();return}
      if(!map.some(m=>["n","v","nv","vn"].includes(m))){alert("Bitte mindestens eine Namensspalte zuordnen.");return}
      if(d.querySelector("#pr").checked)c.students=[];
      let added=0,matched=0,bad=0;
      for(const r of body){
        let n="",v="";const vals={};
        map.forEach((m,i)=>{const x=(r[i]||"").trim();if(!m)return;
          if(m==="n")n=x;else if(m==="v")v=x;else if(m==="nv"){const p=x.split(",");n=p[0].trim();v=(p[1]||"").trim()}
          else if(m==="vn"){const p=x.split(/\s+/);n=p.pop()||"";v=p.join(" ")}else vals[m]=x});
        if(!n&&!v)continue;
        let st=c.students.find(s=>s.n.toLowerCase()===n.toLowerCase()&&(!v||s.v.toLowerCase()===v.toLowerCase()));
        if(st)matched++;else{st=newStudent(n,v);c.students.push(st);added++}
        for(const[k,x]of Object.entries(vals)){if(k==="bem"){if(x)st.bem=x;continue}
          const p=parseGrade(x,c.set.system);if(p.ok&&p.v!=null)st.g[k]=p.v;else if(!p.ok)bad++}
      }
      c.students.sort((a,b)=>a.n.localeCompare(b.n,"de")||a.v.localeCompare(b.v,"de"));
      save();d.close();render();
      toast(`${added} neu · ${matched} zugeordnet${bad?` · ${bad} ungültige Werte übersprungen`:""}`);
    };
    d.querySelector("#pt").focus();
  });
}
