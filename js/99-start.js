"use strict";
/* ================== Start ================== */
(async()=>{
  if(LIGHT){startLight();}
  else{
    let a=null;try{a=await cloudHandleRedirect()}catch(e){a=null}
    renderLock();
    if(C.err&&!a)setTimeout(()=>toast(C.err),300);
    if(a==="open")cloudOpenRemote();
    else if(a){CLOUD_ACTION=a;setTimeout(()=>toast(`Angemeldet bei ${cloudName()} – zum Abgleichen entsperren`),300)}
    if(location.hash==="#demo"||CFG.start.demo)startDemo();
  }
  if("serviceWorker" in navigator&&location.protocol==="https:"&&CFG.offline)navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
