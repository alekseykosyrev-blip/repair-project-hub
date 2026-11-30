(function(root){
"use strict";
const DAY=86400000,SPACING=[1,3,7,14,30];
function advance(old,success,independent,now,day){
 const previous=Number.isInteger(old.verifiedRecalls)?old.verifiedRecalls:0;
 const due=Number.isFinite(old.due)?old.due:now;
 const qualifies=success&&independent&&now>=due&&old.lastVerifiedDay!==day;
 if(!success&&independent)return {verifiedRecalls:0,due:now,lastVerifiedDay:old.lastVerifiedDay||null};
 if(!qualifies)return {verifiedRecalls:previous,due,lastVerifiedDay:old.lastVerifiedDay||null};
 const count=previous+1;
 return {verifiedRecalls:count,due:now+SPACING[Math.min(count-1,4)]*DAY,lastVerifiedDay:day};
}
function normalize(s){return String(s??"").normalize("NFC").trim().toLowerCase().replaceAll("ё","е").replace(/[.,!?;:«»"']/g,"").replace(/[‐‑‒–—]/g,"-").replace(/\s*-\s*/g,"-").replace(/\s+/g," ")}
// Explicit alternatives only: do not accept arbitrary substrings or wrong cases in gaps.
const aliases={"план-факт":["план факт"],"сводный отчет":["сводный доклад"],"корректировка графика":["корректирование графика"],"контрольная точка":["контрольный момент"]};
function checkedWord(value,expected){const v=normalize(value),e=normalize(expected);return !!v&&(v===e||(aliases[e]||[]).includes(v))}
const api={advance,normalize,checkedWord};if(root)root.TrainerLearning=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:null);
