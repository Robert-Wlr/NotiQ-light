"use strict";
/* ================== Korrektur-Timer ================== */
const TT={el:null,int:null,ac:null,noise:null,lastTick:0,tick:false};
const MOTIV=["Stapel geschafft – stark!","Wieder ein Stapel weniger auf dem Tisch.","Läuft! Gönn dir eine kurze Pause.","Halbzeit ist nur eine Frage der Zeit.","Kaffee, Tee, frische Luft – du hast es dir verdient."];
function T(){return DB&&DB.timer}
function tNow(){const t=T();if(!t||!t.cur)return 0;return t.cur.acc+(t.cur.run?(Date.now()-t.cur.start)/1000:0)}
const fmtMS=s=>{const neg=s<0;s=Math.abs(Math.round(s));const m=Math.floor(s/60),x=s%60;return (neg?"+":"")+m+":"+String(x).padStart(2,"0")};
const fmtHM=s=>{s=Math.max(0,Math.round(s/60));return Math.floor(s/60)+"h "+(s%60)+"min"};
function tRest(){const t=T();const per=t.min*60;const left=t.total-t.done;if(!t.cur)return left*per;return (left-1)*per+Math.max(0,per-tNow())}
function audio(){if(!TT.ac){try{TT.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return TT.ac}
function tone(f,dur,type,vol,delay=0,glide){const ac=audio();if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+delay;
  o.type=type||"sine";o.frequency.setValueAtTime(f,t0);if(glide)o.frequency.linearRampToValueAtTime(glide,t0+dur);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.005);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+dur+.05)}
function noiseBurst(vol,dur,hp){const ac=audio();if(!ac)return;const len=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  f.type="highpass";f.frequency.value=hp||1500;g.gain.value=vol;s.buffer=b;s.connect(f).connect(g).connect(ac.destination);s.start()}
/* Konzentrationsklänge: echte Loops (Ordner sounds/), nahtlos über Web Audio wiederholt */
const LOOPS=[["regen","Regen"],["feuer","Lagerfeuer"],["uhr","Uhr"],["voegel","Vögel"],["rauschen","Brown Noise"]];
const LOOPF={regen:"rain",feuer:"fireplace",uhr:"clock",voegel:"birds",rauschen:"brown-noise"};
const LOOPG={regen:1,feuer:1,uhr:1,voegel:1,rauschen:1.15};
const LB={};
/* alte Einstellungen weiterführen („Klicken“ gab es früher) */
const loopKey=k=>k==="klick"?"uhr":LOOPF[k]?k:null;
/* MP3 hat am Anfang und Ende kurze Stille – abschneiden, damit der Loop ohne Lücke läuft */
function trimBuf(ac,b){const n=b.length,ch=b.numberOfChannels,th=2e-4,lim=Math.min(6000,n>>2);let a=0,e=n;
  const amp=i=>{let m=0;for(let c=0;c<ch;c++){const v=Math.abs(b.getChannelData(c)[i]);if(v>m)m=v}return m};
  while(a<lim&&amp(a)<th)a++;while(e>n-lim&&amp(e-1)<th)e--;if(!a&&e===n)return b;
  const o=ac.createBuffer(ch,e-a,b.sampleRate);for(let c=0;c<ch;c++)o.getChannelData(c).set(b.getChannelData(c).subarray(a,e));return o}
function loopBuf(k){const ac=audio();if(!ac)return Promise.resolve(null);
  if(!LB[k])LB[k]=fetch(`sounds/${LOOPF[k]}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})
    .then(ab=>new Promise((res,rej)=>ac.decodeAudioData(ab,res,rej))).then(b=>trimBuf(ac,b)).catch(()=>{delete LB[k];return null});
  return LB[k]}
const loopVol=k=>Math.min(1.2,(T()?T().vol:.4)*1.1*(LOOPG[k]||1));
function loopPlay(k){k=loopKey(k);if(TT.noise&&TT.noise.k===k)return;const ac=audio();
  if(TT.noise){const o=TT.noise;TT.noise=null;if(o.s&&ac){try{o.g.gain.setTargetAtTime(0,ac.currentTime,.12);o.s.stop(ac.currentTime+.6)}catch(e){}}}
  if(!k||!ac)return;const tok={k};TT.noise=tok;
  loopBuf(k).then(b=>{if(TT.noise!==tok||!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;
    s.connect(g).connect(ac.destination);s.start();g.gain.setTargetAtTime(loopVol(k),ac.currentTime,.25);tok.s=s;tok.g=g})}
/* Probehören beim Auswählen: ein paar Sekunden, dann leise aus */
function loopPreview(k){const ac=audio();ac?.resume?.();TT.pv=Date.now()+5000;loopPlay(k)}
function endSignal(){const t=T(),v=Math.min(1,t.vol*1.4+.15);
  if(t.endS==="klingel"){tone(2093,1.2,"sine",v*.5);tone(4186,.6,"sine",v*.15);tone(2093,1.2,"sine",v*.5,.35);tone(4186,.6,"sine",v*.15,.35)}
  else if(t.endS==="gong"){tone(196,3.5,"sine",v*.6);tone(294,3,"sine",v*.3);tone(392,2.5,"sine",v*.15)}
  else if(t.endS==="beep"){[0,.25,.5].forEach(dl=>tone(880,.15,"square",v*.2,dl))}
  else if(t.endS==="troete"){tone(330,.35,"sawtooth",v*.25,0,520);tone(520,.45,"sawtooth",v*.25,.4,300)}}
function timerLoop(){
  const t=T();if(!t||!TT.el)return;
  if(t.cur&&t.cur.run){const e=tNow(),per=t.min*60,sec=Math.floor(e);
    TT.pv=0;
    if(e<per)loopPlay(t.tickS);
    else{loopPlay(null);if(!t.cur.rang){t.cur.rang=true;endSignal();save()}}}
  else if(!(TT.pv>Date.now()))loopPlay(null);
  drawTimer(false);
}
function openTimer(){if(!BEREICH.timer)return;if(!DB.timer)DB.timer={on:true,view:"big",total:24,stack:6,min:12,done:0,cur:null,vol:.4,tickS:"regen",endS:"klingel",label:""};DB.timer.on=true;if(DB.timer.view==="off")DB.timer.view="big";save();mountTimer()}
function mountTimer(){
  if(!BEREICH.timer||!DB||!DB.timer||!DB.timer.on){unmountTimer();return}
  if(!TT.el){TT.el=document.createElement("aside");TT.el.id="tmr";TT.el.setAttribute("aria-label","Korrektur-Timer");document.body.appendChild(TT.el);TT.int=setInterval(timerLoop,250)}
  drawTimer(true);
}
function unmountTimer(){document.body.classList.remove("tdocked");TT.pv=0;loopPlay(null);clearInterval(TT.int);TT.int=null;TT.el&&TT.el.remove();TT.el=null}
function drawTimer(full){
  const t=T(),el=TT.el;if(!el)return;
  const per=t.min*60,e=tNow(),rem=per-e,over=t.cur&&rem<0,doneAll=t.done>=t.total;
  const nr=Math.min(t.total,t.done+1);
  const stackNo=Math.floor((t.done)/t.stack)+1,stacks=Math.ceil(t.total/t.stack);
  const inStack=t.done%t.stack;
  const timeTxt=t.cur?fmtMS(rem):fmtMS(per);
  if(!full&&el.dataset.view===t.view){const tt=el.querySelector("[data-time]");if(tt){tt.textContent=timeTxt;tt.style.color=over?"var(--red)":"";}const r=el.querySelector("[data-rest]");if(r)r.textContent=fmtHM(tRest());const p=el.querySelector("[data-prog]");if(p)p.style.width=Math.min(100,Math.max(0,e/per*100))+"%";return}
  el.dataset.view=t.view;document.body.classList.toggle("tdocked",t.view==="dock");
  const playBtn=doneAll?"":t.cur?(t.cur.run?`<button class="tb" data-a="pause" aria-label="Pause">❚❚</button>`:`<button class="tb" data-a="resume" aria-label="Weiter">▶</button>`):`<button class="tb pri" data-a="start" aria-label="Nächste Arbeit starten">▶</button>`;
  if(t.view==="mini"){
    el.className="tmr mini";
    el.innerHTML=`<span class="tdot ${t.cur&&t.cur.run?"live":""}"></span><b data-time style="${over?"color:var(--red)":""}">${timeTxt}</b><span class="tsm">${doneAll?"fertig":`Arbeit ${nr}/${t.total}`}</span>${playBtn}${t.cur?`<button class="tb" data-a="done" aria-label="Arbeit fertig">✓</button>`:""}<button class="tb" data-a="big" aria-label="Vergrößern">⤢</button><button class="tb" data-a="off" aria-label="Timer schließen">✕</button>`;
  }else{
    el.className="tmr big"+(t.view==="dock"?" dock":"");
    const dots=[...Array(Math.min(t.stack,t.total-(stackNo-1)*t.stack))].map((_,i)=>`<i class="${i<inStack?"ok":i===inStack&&t.cur?"now":""}"></i>`).join("");
    el.innerHTML=`<div class="th"><span class="rubric" style="letter-spacing:.12em">Korrektur-Timer</span><span><button class="tb" data-a="set" aria-label="Bearbeiten">✎</button><button class="tb" data-a="snd" aria-label="Klänge">♪</button>${t.view==="dock"?`<button class="tb" data-a="big" aria-label="Als schwebendes Fenster" title="Als schwebendes Fenster">⇤</button>`:`<button class="tb" data-a="dock" aria-label="Rechts andocken" title="Rechts andocken">⇥</button>`}<button class="tb" data-a="mini" aria-label="Minimieren">–</button><button class="tb" data-a="off" aria-label="Timer schließen">✕</button></span></div>
    ${t.label?`<div class="tsm" style="margin-top:-4px">${esc(t.label)}</div>`:""}
    <div class="tbig"><b data-time style="${over?"color:var(--red)":""}">${doneAll?"Fertig!":timeTxt}</b><span class="tsm">${doneAll?`alle ${t.total} Arbeiten korrigiert`:over?"Überzeit – gönn dir den Abschluss":`Arbeit ${nr} von ${t.total} · ${t.min} min`}</span></div>
    <div class="tbar"><i data-prog style="width:${t.cur?Math.min(100,e/per*100):0}%"></i></div>
    ${doneAll?"":`<div class="tdots"><span class="tsm">Stapel ${Math.min(stackNo,stacks)}/${stacks}</span><span class="dots">${dots}</span></div>`}
    <div class="tctl">${playBtn}${t.cur?`<button class="btn pri" data-a="done" style="flex:1;justify-content:center">✓ Arbeit fertig</button>`:doneAll?`<button class="btn" data-a="reset" style="flex:1;justify-content:center">Neuer Stapel</button>`:`<span class="tsm" style="flex:1">Nächste Arbeit mit ▶ starten</span>`}</div>
    <div class="tfoot"><span>Restzeit <b data-rest>${fmtHM(tRest())}</b></span><label style="display:flex;align-items:center;gap:6px">Lautstärke<input type="range" min="0" max="1" step="0.05" value="${t.vol}" data-vol style="width:80px"></label></div>
    <div id="tpane"></div>`;
  }
  el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>timerAct(b.dataset.a));
  const vol=el.querySelector("[data-vol]");if(vol)vol.oninput=()=>{t.vol=+vol.value;if(TT.noise&&TT.noise.g)TT.noise.g.gain.value=loopVol(TT.noise.k);save()};
}
function timerAct(a){
  const t=T();audio()?.resume?.();
  if(a==="start"){t.cur={start:Date.now(),acc:0,run:true,rang:false}}
  if(a==="pause"){t.cur.acc=tNow();t.cur.run=false}
  if(a==="resume"){t.cur.start=Date.now();t.cur.run=true}
  if(a==="done"){t.cur=null;t.done++;if(t.done<t.total&&t.done%t.stack===0)setTimeout(stackSplash,50);if(t.done>=t.total)endSignal()}
  if(a==="mini"||a==="big"||a==="dock")t.view=a;
  if(a==="off"){if(t.cur&&!confirm("Timer schließen? Der Fortschritt bleibt gespeichert."))return;if(t.cur){t.cur.acc=tNow();t.cur.run=false}t.on=false;save();unmountTimer();return}
  if(a==="reset"){t.done=0;t.cur=null}
  if(a==="set"||a==="snd"){if(t.view!=="big")t.view="big";drawTimer(true);timerPane(a);save();return}
  save();drawTimer(true);
}
function stackSplash(){
  const t=T();if(!TT.el)return;const msg=MOTIV[Math.floor(Math.random()*MOTIV.length)];
  const s=document.createElement("div");s.className="tsplash";
  s.innerHTML=`<b>${msg}</b><span>Stapel ${t.done/t.stack} von ${Math.ceil(t.total/t.stack)} erledigt · noch ${fmtHM(tRest())}</span><span>Zeit für 5 Minuten Pause: aufstehen, trinken, durchatmen.</span><button class="btn pri">Weiter</button>`;
  TT.el.appendChild(s);s.querySelector("button").onclick=()=>s.remove();
}
function timerPane(kind){
  const t=T(),p=TT.el.querySelector("#tpane");if(!p)return;
  const sel=(id,v,opts)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}" ${k===v?"selected":""}>${l}</option>`).join("")}</select>`;
  if(kind==="set"){
    p.innerHTML=`<div class="tpane"><label>Arbeiten insgesamt<input type="number" id="tt1" min="1" value="${t.total}"></label><label>Arbeiten pro Stapel<input type="number" id="tt2" min="1" value="${t.stack}"></label><label>Minuten pro Arbeit<input type="number" id="tt3" min="1" value="${t.min}"></label><label>Bezeichnung<input type="text" id="tt4" value="${esc(t.label)}" placeholder="z. B. 10a E · KA 2"></label>
    <div class="tsm">Bereits korrigiert: ${t.done}. Änderungen behalten den Stand.</div><div style="display:flex;gap:6px"><button class="btn" id="tpx">Schließen</button><button class="btn pri" id="tpo">Speichern</button></div></div>`;
    p.querySelector("#tpo").onclick=()=>{t.total=Math.max(1,+p.querySelector("#tt1").value||t.total);t.stack=Math.max(1,+p.querySelector("#tt2").value||t.stack);t.min=Math.max(1,+p.querySelector("#tt3").value||t.min);t.label=p.querySelector("#tt4").value.trim();t.done=Math.min(t.done,t.total);save();drawTimer(true)};
  }else{
    p.innerHTML=`<div class="tpane"><label>Klang${sel("ts1",loopKey(t.tickS)||"aus",[...LOOPS,["aus","Aus"]])}</label>
    <label>Endsignal${sel("ts2",t.endS,[["klingel","Rezeptionsklingel"],["gong","Klangschalen-Gong"],["beep","Kurzer Beep"],["troete","Clowns-Tröte"]])}</label>
    <div style="display:flex;gap:6px"><button class="btn" id="tsp">Probehören</button><button class="btn" id="tpx">Schließen</button></div></div>`;
    p.querySelector("#ts1").onchange=e=>{t.tickS=e.target.value;save();if(!(t.cur&&t.cur.run))loopPreview(t.tickS)};
    p.querySelector("#ts2").onchange=e=>{t.endS=e.target.value;save()};
    p.querySelector("#tsp").onclick=()=>{audio()?.resume?.();endSignal()};
  }
  p.querySelector("#tpx").onclick=()=>{p.innerHTML=""};
}
