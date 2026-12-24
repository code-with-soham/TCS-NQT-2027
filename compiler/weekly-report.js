'use strict';

// Week boundaries use the same local calendar as the roadmap and spaced reviews.
const reportMonday=day=>day-(date(day).getDay()+6)%7;
function reportHistory(coding,start,end){
 const keep=a=>{const day=localDay(a.submitted);return day>=start&&day<=end};
 const history=(coding?.history||[]).filter(a=>a.mode!=='pyq'&&keep(a)).sort((a,b)=>b.submitted-a.submitted);
 const revisions={};
 for(const [id,r] of Object.entries(coding?.revisions||{})){
  const selected=r.history.filter(keep);
  if(selected.length)revisions[id]={history:selected}
 }
 return {history,revisions}
}
function weeklyReport(coding,start,now=localDay()){
 const end=Math.min(now,start+6);
 // Recreate the rating at that week's close. Never use a later recovery to
 // rewrite the score, or exclude an older miss retried during this week.
 const snapshot=reportHistory(coding,-Infinity,end);
 const metric=assessCoding(snapshot);
 const week=reportHistory(snapshot,start,end);
 const attempts=week.history;
 const points=attempts.map(examScore);
 const solved=attempts.reduce((n,a)=>n+a.results.filter(r=>questionScore(r)===50).length,0);
 const accuracy=attempts.length?100*solved/(attempts.length*2):null;
 const average=points.length?points.reduce((s,p)=>s+p,0)/points.length:null;
 const retries=Object.values(week.revisions).flatMap(r=>r.history);
 const passes=retries.filter(a=>questionScore(a.result)===50).length;
 const topics=analyzeCoding(week).filter(row=>row.events.length);
 const counts=new Map();
 for(const row of topics){
  row.tags=new Map();
  for(const e of row.events){
   for(const tag of mistakeTags(revisionQuestion(e.id),e.result)){
    row.tags.set(tag,(row.tags.get(tag)||0)+1);
    counts.set(tag,(counts.get(tag)||0)+1)
   }
  }
 }
 const patterns=[...counts].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]);
 const report={start,end,metric,accuracy,solved,average,attempts,passes,retries:retries.length,topics,patterns};
 report.strategy=weeklyStrategy(report);
 return report
}
function weeklyStrategy(r){
 if(!r.metric||!r.topics.length)return null;
 const maintain=r.metric.score>=codingGoal&&!r.metric.provisional;
 const needsAccuracy=r.accuracy!==null&&r.accuracy<codingGoal;
 const rebuilding=!maintain&&(needsAccuracy||r.metric.score<70||r.average!==null&&r.average<70);
 // Repeated case feedback picks the matching drill when it is still available.
 const targets=r.topics.filter(row=>row.rate<codingGoal).slice(0,2).map(row=>{
  const cue=caseSkills.find(([name])=>row.tags.has(name)&&r.patterns.some(([tag])=>tag===name));
  const preferred=cue?.[2][row.skill];
  return {skill:row.skill,title:row.title,cue:cue?.[0],preferred:preferred===undefined?null:'drill-'+preferred}
 });
 const title=maintain?'Maintain 85+':rebuilding?'Solve more questions fully':r.metric.provisional?'Build a reliable rating':'Improve timed performance';
 const reason=maintain?'Keep your score above the target with spaced reviews and timed checks.':
  needsAccuracy?'Full-solve accuracy was '+reportNumber(r.accuracy)+'%. Check edge cases before submitting.':
  rebuilding?'Revisit missed questions and practise the topics with the lowest scores.':
  r.metric.provisional?'Use different fixed papers to cover at least four topics in three mocks.':
  'Aim to solve both questions in 75 minutes and leave 15 minutes for testing.';
 const cadence=maintain?5:rebuilding?4:3;
 const days=maintain?1:rebuilding?4:2;
 return {title,reason,cadence,days,targets,limit:rebuilding?2:1}
}
function reportPair(coding,now=localDay()){
 const start=reportMonday(now);
 return [weeklyReport(coding,start,now),weeklyReport(coding,start-7,now)]
}

function reportButton(){
 return button('report',ic('chart-no-axes-column',16)+'Weekly report','chip')
}
const reportNumber=n=>Math.round(n*10)/10;
function reportSummary(r,prior){
 const value=(n,unit='')=>n==null?'—':reportNumber(n)+unit;
 const stat=(name,n,prev,unit='')=>{
  const delta=n==null||prev==null?null:reportNumber(n-prev);
  return `<div><small>${name}</small><strong>${value(n,unit)}</strong>
  <small class="${delta>0?'green':delta<0?'accent':''}">${delta===null?'No comparison':delta===0?'Unchanged':(delta>0?'+':'')+delta+' pts'}</small></div>`
 };
 return `<div class="retry-stats report-stats">
 ${stat('Readiness',r.metric?.score,prior.metric?.score)}
 ${stat('Accuracy',r.accuracy,prior.accuracy,'%')}
 ${stat('Mock average',r.average,prior.average)}
 </div>`
}
function reportRange(r){
 return fmt(date(r.start),false)+' – '+fmt(date(r.end))
}
function reportCard(){
 const [r,prior]=weeklyReports;
 return `<section class="card pad flow">
 <div class="between actions"><h2>Weekly progress</h2>${reportButton()}</div>
 <small>${reportRange(r)} · Change from last week</small>
 ${r.metric?reportSummary(r,prior):'<p>Take a graded coding mock to start your weekly progress report.</p>'}
 <p>${r.attempts.length} ${r.attempts.length===1?'mock':'mocks'} · ${r.retries} ${r.retries===1?'retry':'retries'} · ${r.patterns.length} recurring ${r.patterns.length===1?'pattern':'patterns'}</p></section>`
}
function nextReportPlan(r){
 const next=r.start+7;
 const label=fmt(date(next),false)+' – '+fmt(date(next+6),false);
 if(next+6<localDay())return `<p>The following week has ended. Open the next report to see its results.</p>`;
 const daysAhead=studyPlan.filter(d=>!d.archive&&d.index>=next&&d.index<next+7&&d.left>0);
 const title=next>localDay()?'Next week':'This week';
 const header=`<div class="between actions"><h3>${title} · ${label}</h3>${weeklyButton()}</div>`;
 if(!daysAhead.length)return header+'<p>No upcoming study dates in this week fall inside the course and before your exam target.</p>';
 const focus=r.strategy;
 const drills=daysAhead.flatMap(d=>d.run.filter(t=>t.skill&&t.day===d.index));
 const mocks=daysAhead.filter(d=>d.graded).length;
 const reviews=daysAhead.flatMap(d=>d.run).filter(t=>t.kind==='review').length;
 const tasks=daysAhead.filter(d=>d.run.length);
 const topics=[...new Set(drills.map(t=>t.tag))];
 const note=[];
 if(!tasks.length)note.push('No sessions fit the current hours. You can adjust your weekly schedule.');
 else if(!focus)note.push('No graded work in this report. The usual readiness plan and weekly hours apply.');
 else if(daysAhead.every(d=>d.left<=2))note.push('The last two days stay light. No new mocks or weekly drills.');
 else{
  note.push(focus.reason);
  if(topics.length)note.push('Targeted practice · '+topics.join(', ')+'.');
  for(const target of focus.targets){
   const drill=drills.find(t=>t.id===target.preferred);
   if(drill)note.push('Practise '+target.cue.toLowerCase()+' in “'+drill.title+'”.')
  }
  if(!topics.length&&focus.targets.length)note.push('No extra topic drills fit. Use the mistake notebook for optional practice.');
  if(daysAhead.some(d=>d.left>7))note.push('Aim for a mock every '+focus.cadence+' days when time allows.');
  else note.push('Final-week pacing takes priority.');
  if(!mocks)note.push('No timed mock scheduled this week.')
 }
 return header+`<div class="note report-plan">
 <h3>${focus?.title||'Plan for 85+'}</h3>
 <p>${esc(note.join(' '))}</p>
 <b>${drills.length} ${drills.length===1?'drill':'drills'} · ${reviews} ${reviews===1?'review':'reviews'} · ${mocks} ${mocks===1?'mock':'mocks'}</b>
 ${daysAhead.map(d=>{
   const parts=d.run.filter(t=>t.kind==='mock'||t.kind==='arena'||t.skill&&t.day===d.index).map(t=>t.title);
   const count=d.run.filter(t=>t.kind==='review').length;
   if(count)parts.push(count+' review'+(count===1?'':'s'));
   if(d.carry.length)parts.push(d.carry.length+' catch-up');
   const fallback=planTitle(d);
   const text=parts.join(' · ')||(d.run.length&&!d.graded&&/mock/i.test(fallback)?'Coding practice':fallback);
   return button('day:'+d.index,`<span>${weekdayName(date(d.index).getDay()).slice(0,3)}</span>
   <span class="flex">${esc(text)}<small>${fmt(date(d.index),false)}</small></span>
   <small>${d.run.length?duration(plannedMinutes(d)):d.available===0?'Off':'Free'}</small>${ic('chevron-right',15)}`,'linkrow')
 }).join('')}</div>`
}
function showReport(start=reportMonday(localDay())){
 const now=localDay(),current=reportMonday(now);
 const first=reportMonday(Math.min(0,now,...(state.coding?.history||[]).map(a=>localDay(a.submitted))));
 start=Math.max(first,Math.min(start,current));
 const [r,prior]=start===current?weeklyReports:[weeklyReport(state.coding,start,now),weeklyReport(state.coding,start-7,now)];
 const m=r.metric,n=r.attempts.length;
 const nav=(delta,name,disabled)=>`<button class="icon" aria-label="${name} week" data-act="report:${start+delta}" ${disabled?'disabled':''}>${ic(delta<0?'chevron-left':'chevron-right')}</button>`;
 const weak=r.topics.filter(row=>row.weak);
 const totals=n?`${r.solved} of ${n*2} coding questions fully solved in ${n} mock${n===1?'':'s'}.`:'No graded mocks this week. Accuracy and mock average need a graded paper.';
 const gap=!m?'No score yet':m.score>=codingGoal?'85+ reached':(codingGoal-m.score)+' points to 85';
 const marks=r.attempts.map(a=>`<div class="between ready-entry"><span class="flex">${attemptLabel(a)}
  <small>${displayAttempt(a)} · ${Math.ceil((a.submitted-a.start)/60000)} min</small></span><b>${examScore(a)}/100</b></div>`).join('');
 modal('Weekly progress',`<div class="flow" id="weekly-report">
 <div class="between report-nav">${nav(-7,'Previous',start<=first)}
 <b>${reportRange(r)}</b>${nav(7,'Next',start>=current)}</div>
 <div class="between actions"><h3>${gap}${m?.provisional?' · Provisional':''}</h3><small>vs previous week</small></div>
 ${reportSummary(r,prior)}
 <div><p>${totals}</p><p>${r.retries?r.passes+' of '+r.retries+' graded retries passed.':'No graded retries this week.'}</p></div>
 ${n?`<details><summary>Mock results · ${n} · Best ${Math.max(...r.attempts.map(examScore))}/100</summary>${marks}</details>`:''}
 <section class="report-issues">
 <div class="between actions"><h3>Recurring mistakes</h3>${notebookButton()}</div>
 ${r.patterns.map(([name,count])=>`<div class="between"><b>${name}</b><span>${count} attempts</span></div>`).join('')||'<p>No pattern occurred in two separate submissions this week.</p>'}
 ${r.patterns.length?`<p>${practiceTips[r.patterns.find(([tag])=>caseSkills.some(([label])=>tag===label))?.[0]||r.patterns[0][0]]}</p>`:''}
 </section>
 <section class="report-issues"><div class="between actions"><h3>Weak topics</h3>${button('topic-analysis','Topic analysis','chip')}</div>
 ${weak.map(topicMeter).join('')||'<p>'+(r.topics.length?'All tested topics reached at least 80% this week.':'No graded topics this week.')+'</p>'}
 </section>
 ${nextReportPlan(r)}
 <details><summary>How the report works</summary>
 <p>Weeks run Monday to Sunday in local time. This week includes results so far. Changes compare against the previous week. A dash means there are no graded results for that measure.</p>
 <p>Readiness is the rolling score at the end of the selected period. Accuracy counts fully solved questions in this week’s mocks. The mock average includes partial credit. Both scores are out of 100.</p>
 <p>Weak topics scored below 80% on the latest five results per topic that week, weighted toward recent attempts. Each pattern counts once per failed submission. Case feedback suggests what to practise.</p>
 <p>The plan targets up to two topics below 85%. Daily limits, due reviews, available questions and your exam date can reduce the number of drills or mocks. The plan updates automatically as you practise.</p></details>
 <div class="actions">${button('readiness','Current readiness','chip')+button('plan','Open roadmap','chip')+button('coding','Coding mock','chip')}</div>
 </div>`)
}
document.addEventListener('click',e=>{
 const [action,id]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(action==='report')showReport(id===undefined?undefined:Number(id))
});
