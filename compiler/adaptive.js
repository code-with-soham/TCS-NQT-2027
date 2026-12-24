'use strict';

// Fixed attempts still store a paper number. Adaptive attempts store immutable
// question IDs so a change in rank or question order cannot change a retry.
const mockQuestions=new Map(adaptiveBank.map(q=>[q.id,q]));
papers.forEach((pair,paper)=>pair.forEach((q,i)=>{
 const id=paper+'-'+i;
 mockQuestions.set(id,{...q,id,skill:paperTopics[paper][i],paper,index:i})
}));
const questionId=(a,i)=>a.mode==='adaptive'||a.mode==='pyq'?a.ids[i]:a.paper+'-'+i;
const revisionQuestion=id=>mockQuestions.get(id);
const mockQuestion=(a,i)=>a.mode==='pyq'?arenaById.get(a.ids[i]):revisionQuestion(questionId(a,i));
function questionOrigin(q){
 if(q.paper>=100)return 'Exam '+pad(q.paper-99)+' · Q'+(q.index+1);
 return q.level?'Adaptive · '+q.level:'Paper '+pad(q.paper+1)+' · Q'+(q.index+1)
}
function activeQuestion(id){
 const a=state.coding?.current;
 return !!a&&(questionId(a,0)===id||questionId(a,1)===id)
}
function levelFor(rate){
 return rate===null||rate<40?'Easy':rate<80?'Medium':'Hard'
}
function validSelection(a){
 if(a.mode==='pyq')return a.paper===undefined&&a.fullExam===undefined&&Array.isArray(a.ids)&&a.ids.length===2&&
  a.ids.every(id=>previousBank.some(q=>q.id===id))&&mockQuestion(a,0).skill!==mockQuestion(a,1).skill&&
  Array.isArray(a.rates)&&a.rates.length===2&&a.rates.every(x=>x===null||Number.isInteger(x)&&x>=0&&x<=100);
 if(a.fullExam?.form>1)return a.mode===undefined&&paperFor(a.fullExam)?.paper===a.paper&&!!mockQuestion(a,0)&&!!mockQuestion(a,1);
 if(a.mode===undefined)return Number.isInteger(a.paper)&&!!papers[a.paper];
 return a.mode==='adaptive'&&a.paper===undefined&&Array.isArray(a.ids)&&a.ids.length===2&&
  Array.isArray(a.rates)&&a.rates.length===2&&a.rates.every(x=>x===null||Number.isInteger(x)&&x>=0&&x<=100)&&
  a.ids.every((id,i)=>revisionQuestion(id)?.level===levelFor(a.rates[i]))&&
  mockQuestion(a,0).skill!==mockQuestion(a,1).skill
}
function adaptiveSelection(coding){
 const ranking=analyzeCoding(coding);
 const rows=ranking.filter(r=>r.rate!==null);
 for(const skill of ['rules','strings']){
  if(rows.length>=2)break;
  if(!rows.some(r=>r.skill===skill))rows.push(ranking.find(r=>r.skill===skill))
 }
 const picks=rows.slice(0,2);
 const ids=picks.map(row=>{
  const level=levelFor(row.rate);
  const pool=adaptiveBank.filter(q=>q.skill===row.skill&&q.level===level);
  const recent=row.events.slice().reverse().map(e=>e.id);
  // Unseen first, then the least recently encountered problem in this band.
  const age=q=>recent.includes(q.id)?recent.indexOf(q.id):recent.length;
  return pool.sort((a,b)=>age(b)-age(a))[0].id
 });
 return {mode:'adaptive',ids,rates:picks.map(r=>r.rate)}
}
function adaptivePreview(a){
 const baseline=a.rates.includes(null),tested=topicRanking.filter(r=>r.rate!==null).length;
 return `<div class="adaptive-preview flow">
 <b>${baseline?'Starting assessment':'Your two lowest-scoring topics'}</b>
 ${a.ids.map((id,i)=>{
  const q=revisionQuestion(id);
  return `<div class="between"><span>${i+1}. ${codingTopics[q.skill]}</span><span class="row"><small>${a.rates[i]===null?'New':a.rates[i]+'%'}</small><span class="badge">${q.level}</span></span></div>`
 }).join('')}
 <p>${baseline?'New topics start on Easy. ':''}Your last five mock and revision results per topic set the level. Recent scores count more. ${tested<topicRanking.length?'Use fixed papers to assess more topics.':''}</p>
 <small>Easy below 40% · Medium 40–79% · Hard 80% and up</small></div>`
}
function attemptLabel(a){return a.mode==='pyq'?'Adaptive PYQ mock':a.fullExam?paperLabel(a.fullExam)+' · Coding':a.mode==='adaptive'?'Adaptive mock':'Paper '+pad(a.paper+1)}
function questionLevel(a,i){
 if(a.mode==='pyq'){
  const q=mockQuestion(a,i);
  return `<small>${previousLabel(q)} · ${practiceTopics[q.skill]} · ${q.level} · ${a.rates[i]===null?'First assessment':a.rates[i]+'% before mock'}</small>`
 }
 if(a.mode!=='adaptive')return '';
 const q=mockQuestion(a,i),rate=a.rates[i];
 return `<small>${codingTopics[q.skill]} · ${q.level} · ${rate===null?'First assessment':rate+'% before mock'}</small>`
}
