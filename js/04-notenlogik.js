"use strict";
/* ================== Notenlogik ================== */
/* Anzahl Klassenarbeiten / mündliche Noten je Halbjahr (ältere Daten: gleiche Zahl in beiden HJ) */
const nKAh=(s,h)=>h?(num(s["nKA"+h])?s["nKA"+h]:s.nKA):Math.max(nKAh(s,1),nKAh(s,2));
const nMh=(s,h)=>h?(num(s["nM"+h])?s["nM"+h]:s.nM):Math.max(nMh(s,1),nMh(s,2));
/* Spalten eines HJ laut Einstellungen (ohne h: alle, die in einem der beiden HJ vorkommen)
   k Schlüssel · l Beschriftung · t Art der Spalte (ka, vok = Test-Schnitt, a = weitere Leistung, test, m) · c Leistungsart */
const KEYS=(s,h)=>{
  const k=[];for(let i=1;i<=nKAh(s,h);i++)k.push({k:"ka"+i,l:"KA "+i,t:"ka",c:"ka"});
  const nt=artNH(s,"t",h);if(nt)k.push({k:"vok",l:"Test-Ø",t:"vok",c:"t"});
  for(const c of ["gfs","pj","pk","x"]){const n=artNH(s,c,h),one=Math.max(artNH(s,c,1),artNH(s,c,2))<2,l=artName(s,c);
    for(let i=1;i<=n;i++)k.push({k:c==="gfs"?"gfs":c+i,l:one?l:l+" "+i,t:"a",c})}
  for(let i=1;i<=nt;i++)k.push({k:"t"+i,l:"Test "+i,t:"test",c:"t"});
  for(let i=1;i<=nMh(s,h);i++)k.push({k:"m"+i,l:"mdl. "+i,t:"m",c:"m"});
  return k;
};
const num=x=>typeof x==="number"&&isFinite(x);
const avg=a=>{a=a.filter(num);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
/* Schreibweisen aus Excel-Auswahllisten in Zahlen umwandeln:
   2+ → 1,75 · 2- / 2– → 2,25 · 2-3 / 2–3 → 2,5 · 2,5 / 1,75 bleiben · geschützte Leerzeichen und Gedankenstriche werden bereinigt */
function gradeText(s){s=String(s==null?"":s).replace(/[\u00a0\u202f\s]+/g," ").trim().replace(/[–—−‐‑]/g,"-");
  let m=s.match(/^([1-6])\s*-\s*([1-6])$/);if(m&&+m[2]===+m[1]+1)return String(+m[1]+.5);
  m=s.match(/^([1-6])\s*([+-])$/);if(m)return String(+m[1]+(m[2]==="-"?.25:-.25));
  return s}
function parseGrade(str,sys){
  if(str==null)return {ok:true,v:null};
  str=gradeText(str).replace(",",".");
  if(str==="")return {ok:true,v:null};
  const m=str.match(/^([1-6])\s*([+-])$/); // 2- → 2,25 ; 2+ → 1,75
  let v=m?(+m[1]+(m[2]==="-"?0.25:-0.25)):Number(str);
  if(!isFinite(v))return {ok:false};
  v=Math.round(v*100)/100;
  if(sys==="NP")return (Number.isInteger(v)&&v>=0&&v<=15)?{ok:true,v}:{ok:false};
  if(v<1||v>6)return {ok:false};
  if(sys==="Noten"&&Math.abs(v*4-Math.round(v*4))>1e-9)return {ok:false};
  if(sys==="Dezimal"&&Math.abs(v*10-Math.round(v*10))>1e-9&&Math.abs(v*4-Math.round(v*4))>1e-9)return {ok:false};
  return {ok:true,v};
}
const isBad=(x,sys)=>num(x)&&(sys==="NP"?x<5:x>4.0+1e-9);
const r6=x=>Math.round(x*1e6)/1e6;
const roundTo=(x,step)=>Math.round(r6(x)/step+1e-9)/step*1; // mathematisch, x,5 aufwärts
function rq(x,step){return Math.round(r6(x/step))*step}
/* gewichteter Schnitt: a = [[Note, Gewicht], …]; nur vorhandene Noten zählen */
const wavg=a=>{a=a.filter(x=>num(x[0]));if(!a.length)return null;const w=a.reduce((n,x)=>n+x[1],0);return w>0?a.reduce((n,x)=>n+x[0]*x[1],0)/w:avg(a.map(x=>x[0]))};
/* Test-Schnitt eines Halbjahres, auf Wunsch ohne den schlechtesten */
function testAvg(st,s,h){const a=artCfg(s,"t");let v=[...Array(artNH(s,"t",h)).keys()].map(i=>st.g[h+"t"+(i+1)]).filter(num);
  if(a.drop&&v.length>=a.drop){v=[...v].sort((x,y)=>x-y);s.system==="NP"?v.shift():v.pop()}return avg(v)}
function calc(st,s){
  const res={},own=artP(s),mw=gewM(s);
  const hj=h=>{const S=[],M=[],P={};own.forEach(o=>P[o.c]=[]);
    for(let i=1;i<=nKAh(s,h);i++)S.push([st.g[h+"ka"+i],1]);
    const put=(c,v)=>{const a=artCfg(s,c);(a.mode==="p"?P[c]:a.mode==="m"?M:S).push([v,a.mode==="p"?1:a.f])};
    let vok=null;if(artNH(s,"t",h)){vok=testAvg(st,s,h);put("t",vok)}
    for(const c of ["gfs","pj","pk","x"])for(let i=1;i<=artNH(s,c,h);i++)put(c,st.g[h+(c==="gfs"?c:c+i)]);
    for(let i=1;i<=nMh(s,h);i++)M.push([st.g[h+"m"+i],1]);
    return {S,M,P,vok}};
  const mix=(a,b,P)=>wavg([[a,s.gew],[b,mw],...own.map(o=>[P[o.c],o.p])]);
  const H={};for(const h of [1,2]){const x=H[h]=hj(h);res["vok"+h]=x.vok;res["s"+h]=wavg(x.S);res["m"+h]=wavg(x.M);res["p"+h]={};own.forEach(o=>res["p"+h][o.c]=wavg(x.P[o.c]));res["o"+h]=mix(res["s"+h],res["m"+h],res["p"+h])}
  res.sj=wavg([...H[1].S,...H[2].S]);res.mj=wavg([...H[1].M,...H[2].M]);res.pj={};own.forEach(o=>res.pj[o.c]=wavg([...H[1].P[o.c],...H[2].P[o.c]]));res.oj=mix(res.sj,res.mj,res.pj);
  // Rundung
  const hjRound=x=>{if(x==null)return null;if(s.system==="NP")return rq(x,1);if(s.ausgabe==="Jahresschnitt")return s.system==="Dezimal"?rq(x,.1):rq(x,.25);return rq(x,1)};
  res.n1=hjRound(res.o1);res.n2=hjRound(res.o2);
  res.zj=res.oj==null?null:(s.system==="Dezimal"?rq(res.oj,.1):rq(res.oj,1));
  res.zjHalf=res.oj==null?null:rq(res.oj,.5);
  for(const p of ["1","2","j"]){const m=st.man[p];res["f"+p]=num(m)?m:(p==="j"?res.zj:res["n"+p]);res["isMan"+p]=num(m)&&Math.abs(m-(p==="j"?res.zj:res["n"+p]))>1e-9}
  return res;
}
const fmt2=x=>num(x)?x.toFixed(2).replace(".",","):"";
const fmtG=x=>num(x)?(Number.isInteger(x)?String(x):String(+x.toFixed(2)).replace(".",",")):"";
