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
function warmupStep(task,min){
 return {kind:'warmup',task,min,title:'Coding warm-up',detail:task.title+' · Plan an approach and test an edge case',
  complete:!!data(task).warmup}
}
function retryStep(x,complete){
 return {kind:'retry',min:20,title:x.q.title,complete,action:(complete?'retry-history:':'retry-question:')+x.id,
  detail:complete?'Practice retry · '+x.score+'/50':'Practice retry · Five hidden tests'}
}
function reviewStep(row){
 const {x,status,round,score}=row;
 const complete=status==='done';
 return {kind:'review',title:x.q.title,complete,min:15,action:(complete?'retry-history:':'retry-question:')+x.id,
  detail:'Day '+reviewDays[round]+' review · '+(complete?score+'/50':x.record?.pending?'Grading…':status==='due'?'Due now':'Planned')}
}
// Forecast one round at a time. A postponed review shifts later rounds
// without changing the actual due date or recording a pass.
function reviewForecast(items){
 const pending=items.filter(x=>!x.mastered&&x.schedule.due!=null)
  .map(x=>({x,round:x.schedule.round,due:x.schedule.due}));
 return {
  rows(at,current){
   const rows=[];
   for(const x of items){
    const visit=x.schedule.visits.get(at);
    if(visit)rows.push({x,round:visit.round,score:visit.score,status:'done'})
   }
   for(const row of pending.filter(r=>r.due<=at&&!r.x.schedule.visits.has(at)).sort((a,b)=>a.due-b.due)){
    rows.push({...row,status:current?'due':'planned',pending:row})
   }
   return rows
  },
  reserve(row,at){
   const next=++row.round;
   row.due=next<reviewDays.length?at+reviewDays[next]-reviewDays[next-1]:Infinity
  }
 }
}
function baseStudyPlan(ranking,first=today(),options={}){
 const {now=localDay(),target=dayNo(state.exam),coding=state.coding,items=revisionItems(coding),
  metric=assessCoding(coding,items)}=options;
 const schedule=days.map((d,index)=>({...d,index,tasks:[...d.tasks],extra:[],practice:[],optional:[]}));
 const free=new Set(topicDrills);
 const forecast=reviewForecast(items);
 const weekly=options.weekly||{};
 const recurring=i=>weekly[date(i).getDay()]??null;
 let focusDays=0;
 const sessions=new Map();
 const reports=options.reports||[];
 const preferredLater=new Map();
 for(const report of reports){
  for(const task of report.strategy?.targets||[]){
   if(task.preferred)preferredLater.set(task.preferred,Math.max(preferredLater.get(task.preferred)??-Infinity,report.start+7))
  }
 }
 for(const t of topicDrills){
  const i=data(t).assignedDay??options.reserved?.get(t.id);
  if(Number.isInteger(i)&&schedule[i]){
   const group=data(t).optionalDrill?schedule[i].practice:schedule[i].extra;
   group.push({...t,day:i});free.delete(t)
  }
 }
 const history=(coding?.history||[]).filter(a=>a.mode!=='pyq');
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
   d.tasks=[...course,...d.extra,...d.practice];
   d.optional=d.tasks.filter(t=>!d.run.includes(t))
  };
  if(d.archive){
   d.run=[...course,...d.extra];attach();continue
  }
  // Last week's results steer the current calendar week. This week's
  // results shape the upcoming week, including previews before Monday.
  const report=reports.find(r=>at>=r.start+7&&at<r.start+14);
  const coach=left>2&&report?.strategy;
  if(coach){
   d.strategy=coach;
   if(left>7)policy.cadence=coach.cadence
  }
  const attempt=taken.get(at)||(i===first&&now<0?taken.get(now):null);
  const active=i===first&&coding?.current?.mode!=='pyq'&&coding?.current;
  const reviews=forecast.rows(at,i===first);
  d.weekly=recurring(at);
  d.override=i===first&&Number.isInteger(options.minutes);
  d.available=d.override?options.minutes:d.weekly;
  const custom=d.available!==null;
  const reviewLimit=left===1?2:3;
  const dueCount=reviews.filter(r=>r.status!=='done').length;
  d.moreReviews=dueCount;
  d.run=[];
  if(left<=0){
   d.budget=0;
   if(active&&!custom)d.run.push(mockStep(null,active,false));
   attach();continue
  }
  // Forecast later mock slots from the latest real or planned assessment.
  const gap=at-previous;
  const full=!!d.mock&&left>2;
  // Avoid skipping a usable mock slot for a simulation day with too little time.
  const nextFull=days[i+1]?.mock&&left>3&&
   (recurring(i+1)??190)>=90+15*Math.min(3,forecast.rows(i+1,false).length);
  const due=gap>=policy.cadence||left===3&&gap>=2;
  const scheduled=left>2&&(full&&gap>=2||due&&(!nextFull||!Number.isFinite(previous)));
  const adaptive=active?active.mode==='adaptive':attempt?attempt.mode==='adaptive':!!metric&&!metric.provisional&&weak.length>0;
  const timed=mockStep(active?null:attempt,active,adaptive);
  const committed=!!(active||attempt);
  const normal=full&&(committed||scheduled)&&left>7?190:policy.budget;
  d.budget=custom?Math.min(d.available,left<=7?policy.budget:Infinity):normal;
  const add=step=>{
   if(!step||d.run.includes(step)||plannedMinutes(d)+step.min>d.budget)return;
   d.run.push(step)
  };
  const slots=reviews.slice(0,reviewLimit);
  const retries=i===first?items.filter(x=>x.latest?.kind==='Retry'&&localDay(x.latest.submitted)===at):[];
  if(committed)previous=at;
  if(custom){
   // Treat the input as a total for the day. Already finished tasks, reviews
   // and any running paper reserve time before we choose new work.
   const carry=schedule.slice(0,i).flatMap(x=>x.tasks).filter(t=>done(t)&&data(t).completedDay===i);
   const completed=[...course,...d.extra,...d.practice].filter(done);
   const spent=[...completed,...carry,...reviews.filter(r=>r.status==='done').map(reviewStep)];
   for(const x of retries)if(!x.schedule.visits.has(at))spent.push(retryStep(x,true));
   const warm=course.find(t=>data(t).warmup);
   if(warm)spent.push(warmupStep(warm,data(warm).warmup));
   if(committed)spent.unshift(timed);
   d.reserved=spent.reduce((sum,t)=>sum+t.min,0);
   if(d.reserved>d.budget){
    d.blocked=true;
    attach();continue
   }
   d.run.push(...spent)
  }else if(active)d.run.push(timed);
  if(committed&&left<=2){
   // A user-started mock can cross into the taper. Don't stack new work on it.
   if(!custom&&!active)d.run.push(timed);
   d.graded=true;attach();continue
  }
  for(const row of slots){
   if(custom&&row.status==='done')continue;
   const step=reviewStep(row);
   add(step);
   if(row.pending&&d.run.includes(step))forecast.reserve(row.pending,at)
  }
  d.moreReviews=dueCount-d.run.filter(t=>t.kind==='review'&&!t.complete).length;
  // A short day never shortens the exam clock or pretends a mock took place.
  const mock=committed||scheduled&&plannedMinutes(d)+90<=d.budget;
  d.deferred=scheduled&&!mock;
  if(mock)previous=at;
  d.graded=mock;
  const mockCost=d.run.includes(timed)?0:90;
  const aptitude=course.find(t=>t.type===5);
  const canSimulate=d.run.includes(aptitude)||plannedMinutes(d)+mockCost+100<=d.budget;
  d.full=full&&mock&&left>7&&(!custom||canSimulate);
  if(d.full&&!slots.length)add(aptitude);
  if(!metric&&i>first&&left>2)policy.phase=mock?'Timed practice':'Core practice';
  if(mock)add(timed);
  const usedDays=sessions.get(report)||0;
  const coached=coach&&coach.targets.length&&usedDays<coach.days;
  const limit=d.full?0:mock||slots.length>=2?1:coached&&left>7?coach.limit:policy.limit;
  const used=new Set(d.extra.map(t=>t.skill));
  if((focusDays<3||coached)&&limit&&d.budget-plannedMinutes(d)>=20){
   focusDays++;
   const order=coached?[...coach.targets.slice(usedDays%coach.targets.length),...coach.targets.slice(0,usedDays%coach.targets.length)]:[];
   if(coached)sessions.set(report,usedDays+1);
   // Continue to use daily rankings for spare slots, while keeping the
   // weekly practice block tied to the specific topics that prompted it.
   if(focusDays<=3)order.push(...focuses);
   for(const row of order){
    if(d.extra.length>=limit||plannedMinutes(d)+20*(d.extra.length+1)>d.budget)break;
    if(used.has(row.skill))continue;
    const pool=[...free].filter(t=>t.skill===row.skill);
    const t=pool.find(t=>t.id===row.preferred)||pool.find(t=>!(preferredLater.get(t.id)>i))||pool[0];
    if(!t)continue;
    used.add(t.skill);free.delete(t);
    d.extra.push({...t,day:i})
   }
  }
  d.extra.sort((a,b)=>ranking.findIndex(r=>r.skill===a.skill)-ranking.findIndex(r=>r.skill===b.skill));
  for(const t of d.extra)add(t);
  if(coach){
   d.reportDrills=d.extra.filter(t=>d.run.includes(t)&&coach.targets.some(row=>row.skill===t.skill));
  }
  // When the drill bank runs low, a hidden-test retry still trains the weak topic.
  if(i===first&&!mock&&!slots.length&&metric&&left>1&&!(custom&&retries.length)){
   const missed=items.filter(x=>x.score<50&&!x.record?.pending&&localDay(x.latest.submitted)<at);
   const retry=retries[0]||ranking.map(row=>missed.find(x=>x.q.skill===row.skill)).find(Boolean);
   if(retry&&(retries.length||!d.extra.length||metric.revision<50)){
    add(retryStep(retry,!!retries.length))
   }
  }
  const code=course.filter(t=>t.type===0);
  const apt=course.filter(t=>t.type>0&&t.type<5);
  // Keep course order stable when the user opens a task out of sequence.
  if(!d.full){
   if(left===1){
    if(!d.run.length)add(code.find(t=>t.min===30))
   }else{
    const room=d.budget-plannedMinutes(d);
    if(custom&&left>2&&room>=45&&room<60)add(code.find(t=>t.min===45));
    if(!mock||(!d.extra.length&&left>2))add(code.find(t=>t.min===30));
    if(!mock&&left>2)add(code.find(t=>t.min===45));
    add(apt[0]);
    if(left>2&&!mock)for(const t of code)add(t);
    if(left>2)add(apt[1])
   }
  }
  if(custom&&left>2&&!d.full){
   for(const t of code)add(t);
   for(const t of apt)add(t)
  }
  attach()
 }
 return schedule
}

function planTitle(d){
 if(d.topic)return d.topic.name;
 if(d.archive)return d.name;
 if(d.left>0&&d.blocked)return 'No more tasks today';
 if(d.left>0&&d.available===0)return 'Day off';
 if(d.run[0]?.kind==='warmup'&&d.run.length===1)return 'Coding warm-up';
 if(d.run.length&&d.run.every(t=>t.kind==='review'||t.kind==='retry'))return 'Smart revision';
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
 if(d.topic)return topicPanel(d);
 if(d.archive)return '';
 const m=d.metric;
 const gap=m?Math.max(0,codingGoal-m.score):null;
 const score=!m?'Goal · 85+':gap?gap+(gap===1?' point':' points')+' to 85':m.provisional?'85+ · Provisional':'85+ reached';
 const until=d.left>0?d.left+' day'+(d.left===1?'':'s')+' to target':d.left===0?'Target date':'Target passed';
 const timed=d.run.find(t=>t.kind==='mock');
 const review=d.run.filter(t=>t.kind==='review'&&!t.complete);
 const focus=d.run.filter(t=>t.skill);
 const advice=[],notice=timeNotice(d);
 if(d.blocked||d.left>0&&d.available===0)advice.push(notice);
 else if(d.left<=0)advice.push(d.left===0?'Keep today light. Use the optional exercises only if you want a warm-up.':'Set a new exam target to restart planning. Your study materials are still available.');
 else{
  if(notice)advice.push(notice);
  if(review.length)advice.push('Review '+review.length+' missed question'+(review.length===1?'':'s')+'.');
  if(d.left<=2)advice.push('Keep the last two days light. Skip new timed mocks.');
  else if(timed&&!timed.complete)advice.push(!m?'Take a graded mock to measure your starting point.':m.provisional?'Choose a different paper to cover more topics.':'Aim to solve both in 75 minutes and check your answers in the last 15.');
  else if(d.policy.maintain)advice.push('Protect your score with consistent full solutions.');
  else if(m?.accuracy<75)advice.push('You fully solved '+m.solved+' of '+2*m.n+'. Check boundary inputs and formatting before submitting.');
  else if(m?.speed<85)advice.push('Aim for a full solution in 37½ minutes.');
  else if(m?.missed&&m.revision<85)advice.push('You recovered '+m.recovered+' of '+m.missed+' missed questions. Keep your spaced reviews on schedule.');
  if(d.reportDrills?.length)advice.push('Weekly focus · '+d.strategy.title+'.');
  if(focus.length)advice.push('Focus on '+focus.map(t=>t.tag+' ('+(topicRanking.find(r=>r.skill===t.skill)?.rate??'–')+'%)').join(' and ')+'.');
  if(!advice.length)advice.push('Practise today’s coding topics and check every test case.');
 }
 return `<div class="plan-summary">
 <div class="between"><b>${d.policy.phase}</b>${button('plan-info','Why this plan?','chip')}</div>
 <div class="plan-goal"><b>${score}</b><span>${until} · ${fmt(new Date(state.exam+'T12:00'),false)}</span></div>
 <p>${esc(advice.join(' '))}</p>
 ${d.left>0?`<div class="week-summary"><small>${weekdayName(date(d.index).getDay())} · ${d.available===null?'Automatic':timeLabel(d.available)}${d.override?' override':''}</small>${weeklyButton()}</div>`:''}
 ${backlogSummary(d)}
 ${d.moreReviews>0&&d.left>0&&d.index===today()?button('smart',d.moreReviews+' more reviews in Smart revision','chip'):''}
 </div>`
}
function planRows(d){
 const steps=d.run.map(t=>{
  if(!t.kind)return taskRow(t,false,d.carry.includes(t));
  const future=d.index>today()&&!t.complete;
  const icon=t.complete?'circle-check':t.kind==='mock'?'timer':t.kind==='warmup'||t.kind==='arena'?'code-xml':'rotate-ccw';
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
 if(step.kind==='arena'){openArena(step.id);return}
 if(step.kind==='warmup'&&d.index<=today()){openTask(step.task,step);return}
 if(!step.complete&&d.index>today()){
  modal('Planned for '+fmt(date(d.index)),`<h3>${esc(step.title)}</h3>
   <p>This is a forecast. A graded attempt counts on the day you submit it. Your plan updates as your scores change.</p>
   <div class="actions">${button('today','Go to today','btn primary')+(step.kind==='warmup'?'':button(step.kind==='mock'?step.action:'smart','Practise now'))}</div>`);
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
 <p>The next three available study days prioritise your lowest topic scores. Each day can include up to two 20-minute drills. Started drills keep their dates. Timed papers and spaced reviews replace exercises to make room.</p>
 <p>Allow 15 minutes per spaced review. The first three fit into most days. Extra reviews remain in Smart revision. Complete the scheduled steps to finish your daily plan. Optional practice stays accessible.</p>
 <p>Missed tasks use spare time or replace an untouched exercise. Optional practice stays optional. Timed mocks and spaced reviews follow their own schedules.</p>
 <p>Only graded mocks and hidden-test retries change readiness. Checking off a task tracks practice.</p>
 <h3>Upcoming sessions</h3>
 ${studyPlan.slice(day,day+7).filter(x=>!x.archive&&x.left>=0).map(x=>button('day:'+x.index,`<span class="flex">${fmt(date(x.index),false)} · ${x.available===0?'Day off':x.policy.phase}<small>${x.run.filter(t=>t.kind||t.skill||x.carry.includes(t)).map(t=>esc(t.title)).join(' · ')||x.name}</small></span>${x.run.length?duration(plannedMinutes(x)):'Optional'}${ic('chevron-right',16)}`,'linkrow')).join('')||'<p>Update your target date to see new sessions.</p>'}
 </div>`)
}
document.addEventListener('click',e=>{
 const [action,value]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(action==='plan-info')planInfo();
 if(action==='planned')openPlanStep(current(),current().run[Number(value)])
});
