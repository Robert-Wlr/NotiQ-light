"use strict";
/* ================== Leistungsarten und Gewichtung ==================
   Klassenarbeiten und mündliche Noten gibt es immer. Alles Weitere ist je Klasse wählbar (set.arten):
   t = Tests · gfs = GFS · pj = Projekte · pk = praktische Noten · x = eigene Leistungsart
   n1/n2  Anzahl je Halbjahr
   mode   "s" zählt zum schriftlichen Teil · "m" zählt zum mündlichen Teil · "p" eigener fester Anteil (p in %)
   f      Faktor bei "s" und "m": 1 = wie eine Klassenarbeit bzw. mündliche Note, 0.5 = halb, 2 = doppelt
   Tests: ihr Schnitt je Halbjahr zählt als eine Leistung; drop = schlechtesten streichen ab dieser Zahl an Noten (0 = nie)
          rule "alle" = jeder fehlende Test wird nachgeschrieben · "min" = mindestens min Noten je Halbjahr, sonst Pflicht beim letzten Test */
const ARTEN={t:{n:"Test",pl:"Tests",max:6,info:"Vokabel-, Grammatik- oder Kurztests"},gfs:{n:"GFS",pl:"GFS",max:1,info:"Gleichwertige Feststellung von Schülerleistungen"},
  pj:{n:"Projekt",pl:"Projekte",max:3,info:"Projektarbeit, Portfolio, Präsentation"},pk:{n:"Praxis",pl:"Praktische Noten",max:4,info:"Werkstück, Versuch, fachpraktische Leistung"},
  x:{n:"Sonstige",pl:"Eigene Leistungsart",max:4,info:"Name frei wählbar, z. B. Heft oder Referat"}};
const ART_STD={t:{n1:3,n2:3,mode:"s",f:1,p:20,rule:"min",min:2,drop:0},gfs:{n1:1,n2:1,mode:"s",f:1,p:20},pj:{n1:1,n2:1,mode:"s",f:1,p:20},pk:{n1:2,n2:2,mode:"p",f:1,p:20},x:{n1:1,n2:1,mode:"m",f:1,p:10,name:""}};
const artOn=(s,c)=>c==="t"?!!s.tests:c==="gfs"?!!s.gfs:!!(s.arten&&s.arten[c]&&s.arten[c].on);
const artCfg=(s,c)=>({...ART_STD[c],...((s.arten||{})[c]||{})});
const artName=(s,c)=>c==="x"?(artCfg(s,"x").name||ARTEN.x.n):ARTEN[c].n;
const artNH=(s,c,h)=>{if(!artOn(s,c))return 0;const a=artCfg(s,c);return h?a["n"+h]:Math.max(a.n1,a.n2)};
const artP=s=>Object.keys(ARTEN).filter(c=>artOn(s,c)&&artCfg(s,c).mode==="p").map(c=>({c,l:c==="x"?artName(s,c):ARTEN[c].pl,p:artCfg(s,c).p}));
/* Anteile in %: schriftlich ist eingestellt, eigene Anteile auch, mündlich ist der Rest */
const gewM=s=>Math.max(0,100-s.gew-artP(s).reduce((a,x)=>a+x.p,0));
const gewText=s=>[`schriftl. ${fmtG(s.gew)} %`,...artP(s).map(x=>`${x.l} ${fmtG(x.p)} %`),`mdl. ${fmtG(gewM(s))} %`].join(" · ");
const MODES=[["s1","wie eine Klassenarbeit"],["s0.5","wie eine halbe Klassenarbeit"],["s2","wie zwei Klassenarbeiten"],["m1","wie eine mündliche Note"],["p","mit eigenem Anteil in %"]];
const modeVal=a=>a.mode==="p"?"p":a.mode==="m"?"m1":"s"+a.f;
const modeSet=v=>v==="p"?{mode:"p",f:1}:{mode:v[0],f:+v.slice(1)};
/* eine Spalte mehr: c = ka, m oder Leistungsart; liefert den Schlüssel der neuen Spalte oder null */
function addColumn(s,c,h){
  if(c==="ka"||c==="m"){const b=c==="ka"?"nKA":"nM",f=c==="ka"?nKAh:nMh,a=[f(s,1),f(s,2)];if(a[h-1]>=8)return null;a[h-1]++;s[b+1]=a[0];s[b+2]=a[1];s[b]=Math.max(...a);return h+c+a[h-1]}
  const a=artCfg(s,c);if(!artOn(s,c)){a.n1=a.n2=0}if(a["n"+h]>=ARTEN[c].max)return null;a["n"+h]++;a.on=true;s.arten={...(s.arten||{}),[c]:a};if(c==="t")s.tests=true;if(c==="gfs")s.gfs=true;
  return h+(c==="gfs"?"gfs":c+a["n"+h])}
