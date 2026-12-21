'use strict';

// Use graded coding evidence only. Sample runs, checkboxes, manual full mock
// totals and unsubmitted drafts cannot be mapped to a reliable topic score.
function analyzeCoding(coding){
 const rows=Object.entries(codingTopics).map(([skill,title])=>({skill,title,events:[]}));
 const byKey=new Map(rows.map(r=>[r.skill,r]));
 function add(id,kind,submitted,result){
  const row=byKey.get(revisionQuestion(id).skill);
  row.events.push({id,kind,submitted,score:questionScore(result),result})
 }
 for(const a of [...(coding?.history||[])].reverse()){
  a.results.forEach((result,i)=>add(questionId(a,i),'Mock',a.submitted,result))
 }
 for(const [id,record] of Object.entries(coding?.revisions||{})){
  for(const r of record.history)add(id,'Revision',r.submitted,r.result)
 }
 for(const row of rows){
  row.events.sort((a,b)=>a.submitted-b.submitted);
  row.recent=row.events.slice(-5);
  const n=row.recent.length;
  row.mocks=row.events.filter(e=>e.kind==='Mock').length;
  row.retries=row.events.length-row.mocks;
  row.rate=n?Math.round(row.recent.reduce((s,e,i)=>s+(i+1)*e.score*2,0)/(n*(n+1)/2)):null;
  row.weak=n>0&&row.rate<80;
  const errors=new Map();
  for(const {result} of row.recent.slice().reverse()){
   // A compiler error or unanswered question affects all five cases but is
   // one incident. Count incidents once per question for every error type.
   for(const v of new Set(result.verdicts)){
    if(v!=='Passed')errors.set(v,(errors.get(v)||0)+1)
   }
  }
  row.issue=[...errors.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0];
  row.unanswered=n>0&&row.recent.every(e=>e.result.verdicts[0]==='Unanswered')
 }
 // Break score ties by giving the least recently tested topic priority.
 const last=r=>r.events.at(-1)?.submitted||0;
 return rows.sort((a,b)=>(a.rate??101)-(b.rate??101)||last(a)-last(b)||b.recent.length-a.recent.length)
}

// Keep the fixed course and PDF indexes immutable. Recompute only unopened
// drills. A started exercise retains its ID, date, draft and checklist state.
function buildStudyPlan(ranking,first=today()){
 const schedule=days.map(d=>({...d,tasks:[...d.tasks],extra:[]}));
 const free=new Set(topicDrills);
 for(const t of topicDrills){
  const i=data(t).assignedDay;
  if(Number.isInteger(i)){
   schedule[i].extra.push({...t,day:i});
   free.delete(t)
  }
 }
 const weak=ranking.filter(r=>r.weak);
 for(let i=first;i<Math.min(first+3,days.length);i++){
  const d=schedule[i],limit=d.mock?1:2;
  const used=new Set(d.extra.map(t=>t.skill));
  for(const row of weak){
   if(d.extra.length>=limit)break;
   if(used.has(row.skill))continue;
   const drill=[...free].find(t=>t.skill===row.skill);
   if(!drill)continue;
   free.delete(drill);used.add(row.skill);
   d.extra.push({...drill,day:i})
  }
 }
 for(const d of schedule){
  d.extra.sort((a,b)=>ranking.findIndex(r=>r.skill===a.skill)-ranking.findIndex(r=>r.skill===b.skill));
  // The 190-minute full mock and its review remain together.
  d.tasks.splice(d.mock?d.tasks.length:3,0,...d.extra)
 }
 return schedule
}
let studyPlan,studyTasks,topicRanking;
function updateStudyPlan(){
 topicRanking=analyzeCoding(state.coding);
 studyPlan=buildStudyPlan(topicRanking);
 studyTasks=studyPlan.flatMap(d=>d.tasks)
}
function focusExplanation(d){
 if(!d.extra.length)return '';
 const titles=d.extra.map(t=>t.tag).join(' and ');
 return `<div class="focus-summary between">
 <span>${ic('target',17)} <span>Extra practice in <b>${titles}</b> · ${d.extra.length*20} min</span></span>
 ${button('topic-analysis','Why these?','chip')}</div>`
}
function topicCard(){
 const weak=topicRanking.filter(r=>r.weak),tested=topicRanking.filter(r=>r.rate!==null);
 return `<section class="card pad flow topics-card"><div class="between actions"><h2 class="label">${ic('chart-no-axes-column',20)}Coding topics</h2>${button('topic-analysis','View analysis','chip')}</div>
 ${!tested.length?`<p>Complete a coding mock to identify weak topics and add targeted practice to your plan.</p>${button('coding','Open coding mock')}`:`<p>${weak.length?weak.length+' below 80%':'No topics below 80%'} · ${tested.length} of ${topicRanking.length} topics tested</p>
 ${tested.slice(0,3).map(row=>topicMeter(row)).join('')}`}</section>`
}
function topicMeter(row){
 return `<div class="skill-meter ${row.weak?'needs-work':''}">
 <div class="between"><b>${row.title}</b><b class="${row.weak?'accent':'green'}">${row.rate}%</b></div>
 <div class="track"><i style="width:${row.rate}%"></i></div>
 <small>${row.mocks} mock result${row.mocks===1?'':'s'} · ${row.retries} ${row.retries===1?'retry':'retries'} · ${row.unanswered?'Unanswered only':row.weak?'Needs practice':'On track'}</small></div>`
}
function topicAnalysis(){
 const tested=topicRanking.filter(r=>r.rate!==null);
 const weak=tested.filter(r=>r.weak);
 const untested=topicRanking.filter(r=>r.rate===null);
 const picks=studyPlan.slice(today(),today()+3).flatMap(d=>d.extra);
 const pending=picks.filter(t=>!done(t));
 const first=pending[0];
 if(!tested.length){
  modal('Coding topic analysis',`<h3>No graded coding questions yet</h3>
   <p>The first coding mock will start your ranking. Hidden test scores from future mocks and revision retries update your plan automatically.</p>
   <p>Topics include ${untested.map(r=>r.title.toLowerCase()).join(', ')}.</p>
   ${button('coding','Open coding mock','btn primary')}`);
  return
 }
 const drillRows=picks.map(t=>button('focus-task:'+t.id,`<span class="flex">${esc(t.title)}<small>${fmt(date(t.day),false)} · ${t.tag} · ${t.min} min</small></span>${ic(done(t)?'circle-check':'chevron-right',17)}`,'linkrow')).join('');
 modal('Coding topic analysis',`<div class="flow topic-report">
 <div class="note flow"><h3>${weak.length?'Priority · '+weak[0].title:'All tested topics are at 80% or above'}</h3>
 <p>${weak.length?`${weak[0].rate}% weighted pass rate · ${weak[0].recent.length} recent result${weak[0].recent.length===1?'':'s'}. ${weak[0].unanswered?'No solution was submitted. Try a drill to practise this topic.':'Most common issue · '+weak[0].issue+'.'}`:'New scores can change your priorities.'}</p>
 <div class="actions">${first?button('focus-task:'+first.id,'Open next drill '+ic('arrow-right',15),'btn primary'):weak.length?button('smart','Open Smart revision','btn primary'):''}
 ${button('adaptive',state.coding?.current?'Resume mock':'Adaptive mock')}</div></div>
 <details><summary>How the plan adapts</summary><div class="flow">
 <p>Each graded question has one primary topic. Your rate uses the last five mock and revision results per topic. The oldest counts once, the next twice, and so on. An unanswered question counts as zero. Untested topics stay unranked.</p>
 <p>Below 80%, the lowest scores get priority. The next three days can each include two extra 20-minute problems on different topics, or one on a full mock day. Each topic has four distinct drills. Unopened suggestions may change. Started drills stay on their assigned day.</p>
 <p>Use the hidden tests in mocks and Smart Revision to update your scores. Everyday practice runs and manual checkmarks do not affect the ranking.</p></div></details>
 ${picks.length?`<details><summary>Targeted practice · ${pending.length} left in the next ${Math.min(3,days.length-today())} ${today()===days.length-1?'day':'days'}</summary>${drillRows}</details>`:weak.length?`<p>Your available drills for these topics have already been assigned. Revisit them in Practice or try a hidden-test retry.</p>`:''}
 <h3>Weakest first</h3>
 ${tested.map(row=>`<div class="flow skill-report">${topicMeter(row)}
 <details><summary>Recent results${row.issue?' · '+row.issue:''}</summary>
 ${row.recent.slice().reverse().map(e=>{
  const id=e.id,q=revisionQuestion(id);
  const issue=e.result.verdicts.find(v=>v!=='Passed');
  return `<div class="evidence"><div class="between"><b>${esc(q.title)}</b><b>${e.score}/50</b></div>
   <small>${fmt(new Date(e.submitted))} · ${e.kind} · ${questionOrigin(q)} · ${issue||'Passed'}</small>
   ${issue?button('retry-question:'+id,ic('rotate-ccw',14)+'Retry question','chip'):''}</div>`
 }).join('')}</details></div>`).join('')}
 ${untested.length?`<p class="small">Untested · ${untested.map(row=>row.title).join(', ')}</p>`:''}
 </div>`)
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act;
 if(action==='topic-analysis')topicAnalysis();
 if(action?.startsWith('focus-task:')){
  const t=get(action.split(':')[1]);
  if(t?.skill)openTask(t);else topicAnalysis()
 }
});
