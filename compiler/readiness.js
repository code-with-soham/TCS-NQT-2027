'use strict';

// Rebuild scores from completed submissions. No additional local or cloud state.
function assessCoding(coding,items=revisionItems(coding)){
 const recent=(coding?.history||[]).filter(a=>a.mode!=='pyq').sort((a,b)=>b.submitted-a.submitted).slice(0,5);
 if(!recent.length)return null;
 const targetMinutes=37.5; // Two solutions plus 15 minutes to check the paper.
 let points=0,solved=0,minutes=0,pace=0;
 const topics=new Set();
 for(const a of recent){
  const elapsed=(a.submitted-a.start)/60000;
  const correct=a.results.filter(r=>questionScore(r)===50).length;
  a.results.forEach((_,i)=>topics.add(mockQuestion(a,i).skill));
  points+=examScore(a);
  minutes+=elapsed;
  solved+=correct;
  if(correct)pace+=50*correct*Math.min(1,targetMinutes*correct/Math.max(elapsed,0.001))
 }
 const n=recent.length,missed=items.length;
 const recovered=items.filter(x=>x.score===50).length;
 const rounds=items.reduce((sum,x)=>sum+x.schedule.round,0);
 const revision=missed?50*(recovered+rounds/reviewDays.length)/missed:null;
 const performance=points/n, accuracy=100*solved/(2*n),speed=pace/n;
 const score=Math.round((performance*40+accuracy*25+speed*15+revision*20)/(missed?100:80));
 const provisional=n<3||topics.size<4;
 const label=provisional?'Provisional':score>=85?'Ready for timed coding':score>=70?'Nearly ready':score>=50?'Building consistency':'Work on fundamentals';
 return {score,label,provisional,n,topics:topics.size,performance,accuracy,speed,revision,minutes,solved,
  missed,recovered,rounds,due:items.filter(x=>x.schedule.ready).length}
}

// Walk back one scored event at a time, including changes from hidden-test retries.
// This works for existing backups as well as newly synced attempts.
function readinessTrend(coding){
 if(!coding?.history.length)return [];
 const events=coding.history.filter(a=>a.mode!=='pyq').map(a=>({a,time:a.submitted,label:attemptLabel(a)}));
 const revisions={};
 for(const [id,rec] of Object.entries(coding.revisions||{})){
  revisions[id]={history:[...rec.history]};
  for(const retry of rec.history)events.push({id,retry,time:retry.submitted,label:'Retry · '+revisionQuestion(id).title})
 }
 const copy={history:[...coding.history],revisions},trend=[];
 for(const e of events.reverse().sort((a,b)=>b.time-a.time).slice(0,6)){
  const metric=assessCoding(copy);
  if(!metric)break;
  trend.push({time:e.time,label:e.label,score:metric.score});
  const list=e.a?copy.history:copy.revisions[e.id].history;
  list.splice(list.indexOf(e.a||e.retry),1)
 }
 return trend
}
function readinessNext(m){
 if(state.coding?.current?.mode==='pyq')return ['coding','Resume PYQ mock','This timed paper has a separate PYQ score.'];
 if(state.coding?.current)return ['coding','Resume mock','Finish your current timed paper to update this score.'];
 if(!m)return ['coding','Take a mock','Submit a 90-minute coding mock to get your first score.'];
 if(m.due)return ['smart','Start revision',m.due+' scheduled '+(m.due===1?'question is':'questions are')+' due. Pass all five hidden cases to advance.'];
 const weak=topicRanking.find(x=>x.weak);
 if(m.missed>m.recovered&&m.revision<50){
  const item=revisionItems().find(x=>x.score<50&&!x.record?.pending);
  if(item)return ['retry-question:'+item.id,'Retry question','Try “'+item.q.title+'” again. An early pass improves recovery. Keep the scheduled review too.']
 }
 if(m.provisional)return ['coding','Choose a paper','Take a different fixed paper. Aim for at least three mocks covering four topics in the last five attempts.'];
 if(weak)return ['adaptive','Adaptive mock','Practise '+weak.title.toLowerCase()+' next. Your recent hidden-test pass rate there is '+weak.rate+'%.'];
 if(m.accuracy<100)return ['topic-analysis','Review mistakes','Check the cases that cost you a full solution. Test boundaries and output formatting before submitting.'];
 if(m.revision!==null&&m.revision<100)return ['smart','View schedule','Keep your next spaced review to build recall. Aim for three scheduled passes per missed question.'];
 if(m.speed<100)return ['coding','Practise timing','Try to finish both questions in 75 minutes. Use the final 15 minutes to check edge cases.'];
 return ['coding','Choose a paper','Keep practising on different papers to check that your results hold across topics.']
}
function readinessRing(m){
 const tone=m&&!m.provisional&&m.score>=85?'var(--green)':'var(--accent)';
 return `<span class="ready-ring" style="--rate:${m?.score??0}%;--tone:${tone}">
 <span><strong>${m?.score??'—'}</strong><small>/ 100</small></span></span>`
}
function readinessTile(items){
 const m=assessCoding(state.coding,items);
 return button('readiness',`${readinessRing(m)}<span class="flex"><b>Coding readiness</b>
 <small>${m?m.label:'Take your first coding mock'}</small></span>${ic('chevron-right',17)}`,'card pad ready-tile')
}
function readinessLink(){
 const m=assessCoding(state.coding);
 return m?button('readiness',`<span class="flex">Current coding readiness</span><b>${m.score}/100</b>${ic('chevron-right',16)}`,'chip ready-link'):''
}
function readinessMetrics(m){
 const minutes=m.solved?Math.round(m.minutes/m.solved*10)/10:null;
 const rows=[
  ['Mock performance',m.performance,`${Math.round(m.performance*10)/10} / 100 average`],
  ['Accuracy',m.accuracy,`${m.solved} of ${m.n*2} fully solved`],
  ['Solving speed',m.speed,minutes===null?'No full solves yet':(minutes<0.1?'<0.1':minutes)+' min per solve'],
  ['Revision progress',m.revision,m.missed?`${m.recovered}/${m.missed} recovered · ${m.rounds}/${m.missed*reviewDays.length} reviews`:'No missed questions']
 ];
 return `<div class="ready-metrics">${rows.map(([name,value,detail])=>`<div class="skill-meter">
 <div class="between"><b>${name}</b><b>${value===null?'—':Math.round(value)+'%'}</b></div>
 <div class="track"><i style="width:${Math.round(value??0)}%"></i></div>
 <small>${esc(detail)}</small></div>`).join('')}</div>`
}
function readinessCard(full=false){
 const m=assessCoding(state.coding);
 const [action,title,advice]=readinessNext(m);
 return `<section class="flow readiness ${full?'':'card pad'}">
 ${full?'':`<div class="between"><h2>Coding readiness</h2>${button('readiness','View details','chip')}</div>`}
 <div class="row ready-summary">${readinessRing(m)}<div class="flex"><h3>${m?m.label:'Waiting for your first score'}</h3>
 <p>${m?`Last ${m.n} ${m.n===1?'mock':'mocks'} · ${m.topics} of ${Object.keys(codingTopics).length} topics`:'Timed mock results and Smart Revision count toward your score.'}</p>
 ${m?.provisional?'<small>For a rating, complete 3 mocks across 4 topics.</small>':''}</div></div>
 ${m?readinessMetrics(m):''}
 <div class="note ready-next"><p>${esc(advice)}</p>${button(action,title+ic('arrow-right',15),'chip')}</div>
 </section>`
}
function showReadiness(){
 const trend=readinessTrend(state.coding);
 const delta=trend.length>1?trend[0].score-trend[1].score:null;
 const change=delta===null?'':delta===0?'Unchanged':(delta>0?'+':'')+delta+' pts';
 const log=trend.map(t=>`<div class="between ready-entry"><span class="flex">${esc(t.label)}<small>${displayAttempt({start:t.time})}</small></span>
 <span class="track"><i style="width:${t.score}%"></i></span><b>${t.score}</b></div>`).join('');
 modal('Coding readiness',`${readinessCard(true)}
 ${log?`<section class="ready-log"><div class="between"><h3>Recent scores</h3><b class="${delta>0?'green':'muted'}">${change}</b></div>${log}</section>`:''}
 <details><summary>How your score works</summary><div class="flow small">
 <p>Only the latest five graded coding mocks count for performance, accuracy and speed. Fixed and adaptive papers count equally. Blank answers earn zero. Sample runs, checklist marks and manually logged scores are excluded.</p>
 <p><b>40% · Mock performance</b> uses the average points earned, including partial credit. <b>25% · Accuracy</b> is the share of questions that passed all five hidden tests.</p>
 <p><b>15% · Solving speed</b> uses total mock time, including time on unfinished questions. Each full solution earns up to 50 speed points per mock. If the average time per solve exceeds 37.5 minutes, multiply those points by 37.5 divided by that average. The target leaves 15 minutes for checking two solutions. Average the speed points across mocks.</p>
 <p><b>20% · Revision progress</b> uses all distinct missed questions. Half comes from passing all five tests on the latest attempt and half from completing the three spaced reviews. A miss resets that question. With no misses, the other weights scale to 100%.</p>
 <p>The rating starts after three mocks covering four topics in the recent window. Below 50, focus on fundamentals. At 50–69, build consistency. At 70–84, you’re nearly ready. At 85 or more, you’re ready for timed coding practice.</p>
 </div></details>
 <small>This practice estimate covers coding only. TCS does not issue this score. It cannot predict selection.</small>`)
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-act="readiness"]'))showReadiness()
});
