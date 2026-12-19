"use strict";
/* ================== Demo ohne Passwort ================== */
function startDemo(){
  DEMO=true;KEY=null;SALT=null;DB=initialDB();DB.teacher=CFG.start.kuerzel||"";
  /* bewusst gemischt: verschiedene Schularten, Fächer, Notensysteme und Arten, Tests zu werten */
  const A=x=>({arten:x,tests:!!x.t,gfs:!!x.gfs});
  DB.years[0].classes=[
    newClass("10a","Mathematik",{gew:60,nKA1:2,nKA2:2,...A({t:{n1:3,n2:3,mode:"p",f:1,p:20,rule:"alle",min:2,drop:3}})}),
    newClass("3BK1P3","Deutsch",{gew:70,...A({gfs:{n1:1,n2:1,mode:"s",f:1,p:20},pj:{on:true,n1:0,n2:1,mode:"s",f:1,p:20}})}),
    newClass("8c","Englisch",{gew:75,...A({t:{n1:3,n2:3,mode:"s",f:1,p:20,rule:"min",min:2,drop:0}})}),
    newClass("J1","Gemeinschaftskunde",{system:"NP",ausgabe:"Halbjahre",gew:50,nKA:1,nKA1:1,nKA2:1,...A({gfs:{n1:1,n2:0,mode:"s",f:1,p:20},x:{on:true,n1:1,n2:1,mode:"m",f:1,p:10,name:"Referat"}})}),
    newClass("2BFP2","Pflege",{system:"Dezimal",gew:50,...A({pk:{on:true,n1:2,n2:2,mode:"p",f:1,p:30}})}),
    newClass("8b","Kunst",{gew:20,nKA:1,nKA1:0,nKA2:1,nM:1,nM1:1,nM2:1,...A({pk:{on:true,n1:2,n2:2,mode:"p",f:1,p:60}})}),
    newClass("6a","Musik",{gew:40,nKA:1,nKA1:1,nKA2:1,...A({t:{n1:2,n2:2,mode:"s",f:.5,p:20,rule:"alle",min:2,drop:0},x:{on:true,n1:1,n2:1,mode:"p",f:1,p:25,name:"Vorspielen"}})})];
  DB.scales={over:{},own:{"Drittelnoten 95/50":{base:"F:drittel",rows:NR.linear("F:drittel",.95,.5)},"IHK-Schlüssel":{base:"F:ganze",rows:[[1,.92],[2,.81],[3,.67],[4,.5],[5,.3],[6,0]]}}};
  const y=DB.years[0];
  const pick=n=>y.classes.find(c=>c.name===n);
  y.classes.forEach(demo);
  const old={id:uid(),name:schuljahrHeute(-1),locked:true,classes:[newClass("9a","Mathematik",{tests:true})]};demo(old.classes[0]);
  DB.years.unshift(old);DB.cur=y.id;y.korr=[demoKorr(pick("10a"),"ka",["1ka2","1m2"],x=>{x.mdl=true;x.tg.keys.mdl="1m2"}),demoKorr(pick("2BFP2"),"ka",["1ka2"],x=>{x.nK=1;x.mdl=false;x.schulart=x.schulartG="Pflege: 3BFP";x.max=30;x.maxG=60;x.sc=snap(x.schulart);x.scG=snap(x.schulartG);x.tg.keys={noteG:"1ka2"};x.rows.forEach((r,i)=>{r.mdl=null;r.a=r.a.map(v=>v===null?null:Math.round(v)/2);if(r.a[5]!==null)r.k1=12+i})}),demoKorr(pick("8b"),"pk",["1pk2"],x=>{x.name="8b Ku · Praxis 2";x.tg.keys={note:"1pk2"};x.nA=4;x.tasks=[4];x.max=40;x.sc=snap("Drittelnoten 95/50");x.schulart="F:drittel";x.rows.forEach(r=>{r.mdl=null;r.a=r.a.map((v,j)=>j<4?v:null)})})];
  demoOral(pick("8c"));
  DB.timer={on:false,view:"big",total:24,stack:6,min:12,done:5,cur:null,vol:.4,tickS:"regen",endS:"klingel",label:"10a M · KA 2"};
  view={mode:"buch",cls:pick("10a").id,showTests:false};
  start();
}

/* ================== Beispieldaten ================== */
function demoKorr(c,art,leer,fn){
  const L=newKorr(`${c.name} ${short(c.fach)||c.fach} · KA 2`,[...c.students].sort((a,b)=>a.n.localeCompare(b.n,"de")).map(s=>kRow(s.n,s.v,s.id)),c.id);
  L.art=art;L.fach=c.fach;L.max=60;let seed=11;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  const mx=[12,10,8,10,10,10];
  L.rows.forEach((r,i)=>{const lv=.35+rnd()*.6;const done=i<9?6:i<11?3:0;for(let j=0;j<done;j++)r.a[j]=Math.round(mx[j]*Math.min(1,lv+(rnd()-.5)*.25)*2)/2;if(i%3===0)r.mdl=Math.round((1.5+rnd()*2.5)*4)/4});
  L.tg={cid:c.id,keys:{note:"1ka2"}};L.clsName=c.name;L.clsFach=c.fach;fn(L);leer.forEach(k=>c.students.forEach(st=>delete st.g[k]));return L;
}
function demoOral(c){let seed=3;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;const q=x=>Math.max(1,Math.min(6,Math.round(x*4)/4));
  const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString("sv")};
  const mk=(name,from,to,closed)=>{const u={id:uid(),name,start:day(from),end:closed?day(to):null,closed,e:[],final:{},sent:null};
    for(let k=from;k>=to;k-=3+Math.floor(rnd()*2))c.students.forEach((st,i)=>{if(rnd()<.3){const b=1.6+(i%5)*.45;u.e.push({id:uid(),sid:st.id,d:day(k),v:q(b+(rnd()-.5)*1.2),n:rnd()<.15?"gute Rückfrage":"",at:Date.now()})}});return u};
  const u1=mk("At home and abroad",80,50,true),u2=mk("Jobs and careers",46,22,true),u3=mk("Short stories",19,0,false);
  [u1,u2].forEach(u=>c.students.forEach(st=>{const a=oAvg(u,st.id);if(num(a))u.final[st.id]=oRound(c,a)}));
  u1.sent={to:"buch",key:"1m1",at:Date.now(),vals:{...u1.final}};c.students.forEach(st=>{if(num(u1.final[st.id]))st.g["1m1"]=u1.final[st.id]});
  c.oral={units:[u1,u2,u3]}}
function demo(c){
  const N=[["Albers","Mia"],["Arslan","Deniz"],["Becker","Jonas"],["Brandt","Lina"],["Çelik","Emre"],["Demir","Elif"],["Engel","Paul"],["Fischer","Lukas"],["Franke","Sophie"],["Gärtner","Noah"],["Hoffmann","Lea"],["Keller","Tim"]];
  let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  const s=c.set;
  const q=x=>s.system==="NP"?Math.max(0,Math.min(15,Math.round(x))):Math.max(1,Math.min(6,s.system==="Dezimal"?Math.round(x*10)/10:Math.round(x*4)/4));
  c.students=N.map(([n,v],i)=>{const st=newStudent(n,v);const b=s.system==="NP"?3+rnd()*11:1.5+rnd()*2.8+(n==="Keller"?1:0);
    for(const hj of [1,2])for(const k of KEYS(s,hj)){if(k.t==="vok")continue;if(k.k==="gfs"&&(i+hj)%2)continue;if(k.k==="t3"&&rnd()<.3)continue;st.g[hj+k.k]=q(b+(rnd()-.5)*(s.system==="NP"?3:1.1))}
    return st});
  c.students[10].bem="Mitarbeit im 2. HJ deutlich gesteigert";
}
