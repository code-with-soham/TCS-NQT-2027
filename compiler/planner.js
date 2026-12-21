'use strict';

const codingGoal=85;
const stepDone=t=>t.kind?t.complete:done(t);
const plannedCount=d=>d.run.filter(stepDone).length;
const plannedMinutes=d=>d.run.reduce((sum,t)=>sum+t.min,0);

// A forecast is rebuilt from the same synced inputs on every device.
// Only opening or marking a drill binds it to a date. Course IDs never move.
function planPolicy(metric,left){
 const building=!metric||metric.provisional;
 const maintain=!building&&metric.score>=codingGoal;
 const rebuilding=metric&&metric.score<70;
 const phase=left<0?'Target passed':left===0?'Exam day':left<=2?'Final review':
  !metric?'First assessment':building?'Build a baseline':maintain?'Maintain 85+':
  left<=7?'Final week':rebuilding?'Build accuracy':'Timed practice';
 const budget=left<=0?0:left===1?45:left===2?90:left<=7?150:maintain?150:180;
 const cadence=left<=7?2:building?3:maintain?5:rebuilding?4:3;
 const limit=left<=0?0:left<=2||maintain?1:rebuilding||metric?.accuracy<75?2:1;
 return {phase,budget,cadence,limit,maintain,building}
}
function mockStep(attempt,active,adaptive){
 const title=attempt?attemptLabel(attempt):active?'Coding mock in progress':adaptive?'Adaptive coding mock':'Fixed coding mock';
 return {kind:'mock',title,min:90,complete:!!attempt,stamp:attempt?.start,
  action:adaptive?'adaptive':'coding',detail:attempt?examScore(attempt)+'/100 · View results':
   active?'Resume your saved answers':adaptive?'Two questions from your weakest topics':'Two questions · Choose a new paper'}
}
function reviewStep(row){
 const {x,status,round,score}=row;
 const complete=status==='done';
 return {kind:'review',title:x.q.title,complete,min:15,action:(complete?'retry-history:':'retry-question:')+x.id,
  detail:'Day '+reviewDays[round]+' review · '+(complete?score+'/50':x.record?.pending?'Grading…':status==='due'?'Due now':'Planned')}
}
function baseStudyPlan(ranking,first=today(),options={}){
 const {now=localDay(),target=dayNo(state.exam),coding=state.coding,items=revisionItems(coding),
  metric=assessCoding(coding,items)}=options;
 const schedule=days.map((d,index)=>({...d,index,tasks:[...d.tasks],extra:[],optional:[]}));
 const free=new Set(topicDrills);
 for(const t of topicDrills){
  const i=data(t).assignedDay??options.reserved?.get(t.id);
  if(Number.isInteger(i)&&schedule[i]){
   schedule[i].extra.push({...t,day:i});free.delete(t)
  }
 }
 const history=coding?.history||[];
 const taken=new Map();
 for(const a of history){
  const stamp=localDay(a.submitted);
  if(!taken.has(stamp)||taken.get(stamp).submitted<a.submitted)taken.set(stamp,a)
 }
 let previous=Math.max(-Infinity,...[...taken.keys()].filter(n=>n<first));
 const weak=ranking.filter(r=>r.weak);
 const focuses=weak.length?weak:ranking.filter(r=>r.rate!==null&&r.rate<codingGoal);
 for(const d of schedule){
  const i=d.index,course=d.tasks,at=i===first?Math.max(i,now):i;
  const left=target-at,policy=planPolicy(metric,left);
  d.left=left;d.policy=policy;d.metric=metric;
  d.archive=i<first;
  const attach=()=>{
   d.tasks=[...course,...d.extra];
   d.optional=d.tasks.filter(t=>!d.run.includes(t))
  };
  if(d.archive){
   d.run=[...course,...d.extra];attach();continue
  }
  const attempt=taken.get(at)||(i===first&&now<0?taken.get(now):null);
  const active=i===first&&coding?.current;
  const rows=dailyReviews(i,items,now);
  const reviews=rows.slice().sort((a,b)=>Number(b.status==='done')-Number(a.status==='done'));
  // Keep a stable amount of review time even as individual retries are graded.
  const reviewLimit=left===1?2:3;
  const slots=reviews.slice(0,reviewLimit).map(reviewStep);
  d.moreReviews=reviews.filter(r=>r.status!=='done').length-slots.filter(r=>!r.complete).length;
  if(left<=0){
   d.run=active?[mockStep(null,active,false)]:[];
   attach();continue
  }
  // Forecast later mock slots from the latest real or planned assessment.
  const gap=at-previous;
  const full=!!d.mock&&left>2;
  const nextFull=days[i+1]?.mock&&left>3;
  const due=gap>=policy.cadence||left===3&&gap>=2;
  const scheduled=left>2&&(full&&gap>=2||due&&(!nextFull||!Number.isFinite(previous)));
  const mock=!!(active||attempt||scheduled);
  const adaptive=active?active.mode==='adaptive':attempt?attempt.mode==='adaptive':!!metric&&!metric.provisional&&weak.length>0;
  if(mock)previous=at;
  d.graded=mock;
  d.full=full&&mock&&left>7;
  d.budget=d.full?190:policy.budget;
  d.run=[];
  const add=(step,required=false)=>{
   if(!step||d.run.includes(step)||!required&&plannedMinutes(d)+step.min>d.budget)return;
   d.run.push(step)
  };
  const timed=mock?mockStep(active?null:attempt,active,adaptive):null;
  if(active)add(timed,true);
  if(mock&&left<=2){
   // A user-started mock can cross into the taper. Don't stack new work on it.
   add(timed,true);d.moreReviews=reviews.filter(r=>r.status!=='done').length;
   attach();continue
  }
  // Keep full simulations together. Due reviews take precedence over aptitude.
  for(const t of slots)add(t,true);
  if(d.full&&!slots.length)add(course.find(t=>t.type===5),true);
  if(!metric&&i>first&&left>2)policy.phase=mock?'Timed practice':'Core practice';
  add(timed,true);
  const limit=d.full?0:mock||slots.length>=2?1:policy.limit;
  const used=new Set(d.extra.map(t=>t.skill));
  if(i<first+3){
   for(const row of focuses){
    if(d.extra.length>=limit||plannedMinutes(d)+20*(d.extra.length+1)>d.budget)break;
    if(used.has(row.skill))continue;
    const t=[...free].find(t=>t.skill===row.skill);
    if(!t)continue;
    used.add(t.skill);free.delete(t);
    d.extra.push({...t,day:i})
   }
  }
  d.extra.sort((a,b)=>ranking.findIndex(r=>r.skill===a.skill)-ranking.findIndex(r=>r.skill===b.skill));
  for(const t of d.extra)add(t);
  // When the drill bank runs low, a hidden-test retry still trains the weak topic.
  if(i===first&&!mock&&!slots.length&&metric&&left>1){
   const retries=items.filter(x=>x.latest.kind==='Retry'&&localDay(x.latest.submitted)===at);
   const missed=items.filter(x=>x.score<50&&!x.record?.pending&&localDay(x.latest.submitted)<at);
   const retry=retries[0]||ranking.map(row=>missed.find(x=>x.q.skill===row.skill)).find(Boolean);
   if(retry&&(retries.length||!d.extra.length||metric.revision<50)){
    const complete=!!retries.length;
    add({kind:'retry',min:20,title:retry.q.title,complete,action:(complete?'retry-history:':'retry-question:')+retry.id,
     detail:complete?'Practice retry · '+retry.score+'/50':'Practice retry · Five hidden tests'})
   }
  }
  const code=course.filter(t=>t.type===0);
  const apt=course.filter(t=>t.type>0&&t.type<5);
  // Keep course order stable when the user opens a task out of sequence.
  if(!d.full){
   if(left===1){
    if(!d.run.length)add(code.find(t=>t.min===30))
   }else{
    if(!mock||(!d.extra.length&&left>2))add(code.find(t=>t.min===30));
    if(!mock&&left>2)add(code.find(t=>t.min===45));
    add(apt[0]);
    if(left>2&&!mock)for(const t of code)add(t);
    if(left>2)add(apt[1])
   }
  }
  attach()
 }
 return schedule
}

function planTitle(d){
 if(d.archive)return d.name;
 const topic=d.run.find(t=>t.skill);
 if(d.left<=0)return d.policy.phase;
 if(d.left<=2)return topic?'Review · '+topic.tag:'Final review';
 if(d.run.some(t=>t.type===5))return d.name;
 if(d.graded)return d.run.find(t=>t.kind==='mock').action==='adaptive'?'Adaptive coding mock':'Timed coding practice';
 if(topic)return topic.tag;
 if(d.mock)return 'Coding practice';
 return d.name
}
function planSummary(d){
 if(d.archive)return '';
 const m=d.metric;
 const gap=m?Math.max(0,codingGoal-m.score):null;
 const score=!m?'Goal · 85+':gap?gap+(gap===1?' point':' points')+' to 85':m.provisional?'85+ · Provisional':'85+ reached';
 const until=d.left>0?d.left+' day'+(d.left===1?'':'s')+' to target':d.left===0?'Target date':'Target passed';
 const timed=d.run.find(t=>t.kind==='mock');
 const review=d.run.filter(t=>t.kind==='review'&&!t.complete);
 const focus=d.run.filter(t=>t.skill);
 const advice=[];
 if(d.left<=0)advice.push(d.left===0?'Keep today light. Use the optional exercises only if you want a warm-up.':'Set a new exam target to restart planning. Your study materials are still available.');
 else{
  if(review.length)advice.push('Review '+review.length+' missed question'+(review.length===1?'':'s')+'.');
  if(d.left<=2)advice.push('Keep the last two days light. Skip new timed mocks.');
  else if(timed&&!timed.complete)advice.push(!m?'Take a graded mock to measure your starting point.':m.provisional?'Choose a different paper to cover more topics.':'Aim to solve both in 75 minutes and check your answers in the last 15.');
  else if(d.policy.maintain)advice.push('Protect your score with consistent full solutions.');
  else if(m?.accuracy<75)advice.push('You fully solved '+m.solved+' of '+2*m.n+'. Check boundary inputs and formatting before submitting.');
  else if(m?.speed<85)advice.push('Aim for a full solution in 37½ minutes.');
  else if(m?.missed&&m.revision<85)advice.push('You recovered '+m.recovered+' of '+m.missed+' missed questions. Keep your spaced reviews on schedule.');
  if(focus.length)advice.push('Focus on '+focus.map(t=>t.tag+' ('+topicRanking.find(r=>r.skill===t.skill).rate+'%)').join(' and ')+'.');
  if(!advice.length)advice.push('Practise today’s coding topics and check every test case.');
 }
 return `<div class="plan-summary">
 <div class="between"><b>${d.policy.phase}</b>${button('plan-info','Why this plan?','chip')}</div>
 <div class="plan-goal"><b>${score}</b><span>${until} · ${fmt(new Date(state.exam+'T12:00'),false)}</span></div>
 <p>${esc(advice.join(' '))}</p>
 ${backlogSummary(d)}
 ${d.moreReviews>0&&d.left>0?button('smart',d.moreReviews+' more reviews in Smart revision','chip'):''}
 </div>`
}
function planRows(d){
 const steps=d.run.map(t=>{
  if(!t.kind)return taskRow(t,false,d.carry.includes(t));
  const future=d.index>today()&&!t.complete;
  const icon=t.complete?'circle-check':t.kind==='mock'?'timer':'rotate-ccw';
  return button('planned:'+d.run.indexOf(t),`<span class="tile t0">${ic(icon,19)}</span>
   <span class="flex">${esc(t.title)}<small>${esc(t.detail)}${future?' · Preview':''}</small></span>
   <span class="duration row">${t.min} min</span>${ic('chevron-right',16)}`,'linkrow plan-action'+(t.complete?' done':''))
 }).join('');
 const extras=d.optional.length?`<details class="plan-optional" ${d.left<=0?'open':''}><summary>Optional practice · ${d.optional.length} tasks</summary>
 ${d.optional.map(t=>taskRow(t)).join('')}</details>`:'';
 return steps+extras
}
function openPlanStep(d,step){
 if(!step.kind){openTask(step);return}
 if(!step.complete&&d.index>today()){
  modal('Planned for '+fmt(date(d.index)),`<h3>${esc(step.title)}</h3>
   <p>This is a forecast. A graded attempt counts on the day you submit it. Your plan updates as your scores change.</p>
   <div class="actions">${button('today','Go to today','btn primary')+button(step.kind==='mock'?step.action:'smart','Practise now')}</div>`);
  return
 }
 if(step.kind==='mock'){
  if(step.complete){
   const index=state.coding.history.findIndex(a=>a.start===step.stamp);
   if(index>=0)reviewAttempt(index)
  }else openCoding(step.action==='adaptive')
 }else{
  const id=step.action.split(':')[1];
  if(step.complete)retryHistory(id);else retryEditor(id)
 }
}
function planInfo(){
 const d=current(),m=d.metric;
 const next=studyPlan.slice(day).find(x=>x.run.some(t=>t.kind==='mock'&&!t.complete));
 const reason=m?`Your latest score is ${m.score}/100. ${m.provisional?'Complete three graded mocks across four topics for a rating.':m.score>=codingGoal?'Keep your score at 85 or higher.':'You need '+(codingGoal-m.score)+' more points to reach 85.'}`:'Complete a timed coding mock to calculate your first readiness score.';
 modal('Your plan for 85+',`<div class="flow plan-info">
 <p>${reason}</p>
 <div class="actions">${button('readiness','Score breakdown','chip')+button('topic-analysis','Weak topics','chip')+button('settings','Edit exam date','chip')}</div>
 <h3>${next?'Next timed mock · '+fmt(date(next.index),false):'No more timed mocks scheduled'}</h3>
 <p>${d.left>2?'Your current pace is a graded mock every '+d.policy.cadence+' days. Full simulations and the last week can change this rhythm. Start with fixed papers to cover different topics, then practise weak areas in adaptive mocks.':'No new timed mocks in the final two days. Review earlier errors and keep the day before your exam short.'}</p>
 <h3>Daily workload</h3>
 <p>The next three days prioritise your lowest topic scores. Each day can include up to two 20-minute drills. Started drills keep their dates. Timed papers and spaced reviews replace exercises to make room.</p>
 <p>Allow 15 minutes per spaced review. The first three fit into most days. Extra reviews remain in Smart revision. Complete the scheduled steps to finish your daily plan. Optional practice stays accessible.</p>
 <p>Missed tasks use spare time or replace an untouched exercise. Optional practice stays optional. Timed mocks and spaced reviews follow their own schedules.</p>
 <p>Only graded mocks and hidden-test retries change readiness. Checking off a task tracks practice.</p>
 <h3>Upcoming sessions</h3>
 ${studyPlan.slice(day,day+7).filter(x=>!x.archive&&x.left>=0).map(x=>button('day:'+x.index,`<span class="flex">${fmt(date(x.index),false)} · ${x.policy.phase}<small>${x.run.filter(t=>t.kind||t.skill||x.carry.includes(t)).map(t=>esc(t.title)).join(' · ')||x.name}</small></span>${x.run.length?duration(plannedMinutes(x)):'Optional'}${ic('chevron-right',16)}`,'linkrow')).join('')||'<p>Update your target date to see new sessions.</p>'}
 </div>`)
}
document.addEventListener('click',e=>{
 const [action,value]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(action==='plan-info')planInfo();
 if(action==='planned')openPlanStep(current(),current().run[Number(value)])
});
