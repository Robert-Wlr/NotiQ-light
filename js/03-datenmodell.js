"use strict";
/* ================== Datenmodell ================== */
const uid=()=>Math.random().toString(36).slice(2,10);
const DEFAULT_SET={...CFG.klassenvorgabe};
function newClass(name,fach,set){return {id:uid(),name,fach,set:JSON.parse(JSON.stringify({...DEFAULT_SET,...set})),students:[]}}
function newStudent(n,v){return {id:uid(),n,v,g:{},man:{},bem:""}}
function initialDB(){
  const y={id:uid(),name:CFG.start.schuljahr||schuljahrHeute(),classes:CFG.start.klassen.map(k=>newClass(k.name,k.fach||"",k.set)),locked:false};
  return {v:2,years:[y],cur:y.id,teacher:CFG.start.kuerzel||"",theme:"auto",lock:{on:true,min:10}};
}
