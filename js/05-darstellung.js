"use strict";
/* ================== Theme ================== */
function applyTheme(){
  const t=DB?.theme||ls.get(`${KENNUNG}.theme`)||"auto";
  const dark=t==="dark"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme);
