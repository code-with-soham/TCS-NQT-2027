'use strict';
// Form 1 belongs to the original simulator. New forms 2–11 are immutable.
// Shuffle once from stable integer seeds so backups need only store choices.
function examShuffle(items,seed){
 const copy=items.slice();
 for(let i=copy.length-1;i>0;i--){
  seed=seed*48271%2147483647;
  const j=seed%(i+1);
  [copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}
function buildPaper(n){
 const tier=n<=3?0:n<=7?1:2;
 const sections=examSections.map(({name})=>({name,questions:[]}));
 function writer(s){
  const rows=sections[s].questions;
  function add(topic,prompt,key,other,explanation){
   const options=examShuffle([key,...other].map(String),997*n+131*s+47*rows.length);
   rows.push({topic,prompt,options,correct:options.indexOf(String(key)),explanation})
  }
  function num(topic,prompt,key,explanation,step=1,unit=''){
   const format=x=>Number(x.toFixed(4))+unit;
   const offsets=examShuffle([-1,1,-2,2,-3,3,4,5],71*n+139*rows.length+19*s);
   const others=offsets.map(d=>key+d*step).filter(x=>x>=0).slice(0,3);
   add(topic,prompt,format(key),others.map(format),explanation)
  }
  return {add,num}
 }
 numericalPaper(n,tier,writer(0));
 verbalPaper(n,tier,writer(1));
 reasoningPaper(n,tier,writer(2));
 advancedPaper(n,tier,writer(3));
 sections.forEach((s,i)=>{s.questions=examShuffle(s.questions,9973*n+37*i)});
 return {form:n+1,paper:99+n,level:['Easy','Medium','Hard'][tier],sections}
}
const examPapers=Array.from({length:10},(_,i)=>buildPaper(i+1));
const paperFor=f=>examPapers[f.form-2];
const sectionsFor=f=>f.form===1?examSections:paperFor(f).sections;
function paperLabel(f){
 return f.form===1?'Original exam':'Paper '+pad(f.form-1)+' · '+paperFor(f).level
}
