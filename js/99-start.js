"use strict";
/* ================== Start ================== */
if(LIGHT)startLight();else{renderLock();
if(location.hash==="#demo"||CFG.start.demo)startDemo();}
if("serviceWorker" in navigator&&location.protocol==="https:"&&CFG.offline)navigator.serviceWorker.register("sw.js").catch(()=>{});
