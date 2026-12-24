'use strict';

// Store the actual required task IDs, including the forecast for days when the
// app may stay closed. A missed mock or review keeps its own scheduling rules.
function validPlanLog(log){
 if(log===undefined)return true;
 if(!log||Object.getPrototypeOf(log)!==Object.prototype)return false;
 return Object.entries(log).every(([key,entry])=>{
  const day=Number(key);
  if(String(day)!==key||!Number.isInteger(day)||!days[day]||!entry)return false;
  const {from,ids,carry}=entry;
  return Number.isInteger(from)&&from>=-1&&from<=day&&Array.isArray(ids)&&ids.length<=10&&
   Array.isArray(carry)&&carry.length<=2&&new Set([...ids,...carry]).size===ids.length+carry.length&&
   ids.every(id=>days[day].tasks.some(t=>t.id===id)||drillById.has(id))&&
   carry.every(id=>tasks.some(t=>t.id===id&&t.day<day)||drillById.has(id))
 })
}
function recordForecast(schedule,first,now,previous={}){
 const log={...previous};
 for(const d of schedule.slice(first)){
  log[d.index]={from:Math.max(-1,Math.min(now,first)),
   ids:d.run.filter(t=>!t.kind&&t.day===d.index).map(t=>t.id),
   carry:d.carry.slice(0,2).map(t=>t.id)}
 }
 return log
}
// Forecast metadata is derived. Prefer the closest forecast for a missed day,
// without creating a sync conflict for a device that has just signed in.
function mergeForecasts(base={},device={},cloud={}){
 const result={...cloud};
 for(const [day,entry] of Object.entries(device)){
  const other=cloud[day];
  if(!other||entry.from>other.from||
   entry.from===other.from&&JSON.stringify(base[day])===JSON.stringify(other))result[day]=entry
 }
 return result
}
function catchupPolicy(d){
 if(d.topic||d.archive||d.blocked||d.left<=2||d.full||d.run.some(t=>t.type===5))return {max:0,minutes:0};
 if(d.graded)return {max:1,minutes:30};
 if(d.left<=7||d.policy.maintain)return {max:1,minutes:45};
 const rebuild=!d.metric||d.metric.score<70;
 return rebuild?{max:2,minutes:60}:{max:1,minutes:45}
}
function backlogPriority(t,ranking,metric,left){
 const saved=data(t);
 const row=t.skill&&ranking.find(r=>r.skill===t.skill);
 const weak=row&&row.weak;
 const coding=t.type===0,urgent=left<=7,below=!metric||metric.score<85;
 const important=t.tag==='High priority'||t.tag==='TCS PYQ'||t.tag==='2026 practice';
 let value=coding?(below?45:25):10;
 if(weak)value+=80+(100-row.rate)/5;
 if(important)value+=urgent?45:28;
 if(saved.opened)value+=20;
 if(saved.review)value+=65;
 if(saved.code||saved.answer)value+=40;
 if(urgent&&t.min<=30)value+=12;
 const reason=saved.review?'Flagged':weak?'Weak topic':saved.code||saved.answer?'Draft saved':
  important?t.tag:saved.opened?'Started':coding?'Coding practice':'Aptitude practice';
 return {value,reason}
}

// Use empty time or replace a lower priority, untouched exercise. Avoid
// displacing reviews, targeted drills, drafts and the day's last coding slot.
function fitCatchup(d,task,ranking){
 const limit=catchupPolicy(d);
 if(d.carry.length>=limit.max||task.min+d.carry.reduce((n,t)=>n+t.min,0)>limit.minutes)return false;
 const room=d.budget-plannedMinutes(d);
 let replace=null;
 if(room<task.min){
  const priority=t=>backlogPriority(t,ranking,d.metric,d.left).value;
  const code=d.run.filter(t=>!t.kind&&t.type===0&&t.day===d.index);
  const eligible=d.run.filter(t=>!t.kind&&!t.skill&&t.day===d.index&&t.type!==5&&
    !done(t)&&!data(t).opened&&!data(t).review&&!data(t).code&&!data(t).answer&&
    (t.type!==0||code.length>1||d.graded)&&t.min+room>=task.min&&
    (task.type===0||t.type!==0)&&priority(t)<=priority(task));
  replace=eligible.sort((a,b)=>priority(a)-priority(b)||a.min-b.min)[0];
  if(!replace)return false
 }
 if(replace)d.run.splice(d.run.indexOf(replace),1);
 const index=d.run.findIndex(t=>!t.kind&&!t.skill&&t.day===d.index);
 d.run.splice(index<0?d.run.length:index,0,task);
 d.carry.push(task);
 d.optional=d.tasks.filter(t=>!d.run.includes(t));
 return true
}
function rescheduleMissed(schedule,first,ranking,log,original){
 const past=new Map();
 for(const d of schedule){
  d.carry=d.run.filter(t=>!t.kind&&t.day<d.index);
  if(!d.archive)continue;
  const ids=log[d.index]?.ids||original[d.index].run.filter(t=>!t.kind).map(t=>t.id);
  for(const t of d.tasks){
   if(ids.includes(t.id)||(!log[d.index]&&t.skill&&!data(t).optionalDrill&&data(t).opened))past.set(t.id,t)
  }
 }
 const waiting=new Map([...past].filter(([,t])=>!done(t)));
 const current=schedule[first];
 // A completed catch-up still uses its time allowance for the rest of today.
 // Otherwise every checkmark could silently add another requirement.
 const saved=log[first];
 if(saved?.from===first){
  for(const id of saved.carry){
   const t=past.get(id);
   if(t&&!current.carry.includes(t)&&(done(t)||data(t).opened)&&fitCatchup(current,t,ranking))waiting.delete(id)
  }
 }
 for(const d of schedule.slice(first)){
  const limit=catchupPolicy(d);
  if(!waiting.size||!limit.max)continue;
  const choices=[...waiting.values()].map(t=>({t,...backlogPriority(t,ranking,d.metric,d.left)}));
  choices.sort((a,b)=>b.value-a.value||a.t.day-b.t.day||a.t.id.localeCompare(b.t.id));
  for(const {t} of choices){
   if(d.carry.length>=limit.max)break;
   if(fitCatchup(d,t,ranking))waiting.delete(t.id)
  }
 }
 return {pending:[...past.values()].filter(t=>!done(t)),waiting:[...waiting.values()]}
}
function buildStudyPlan(ranking,first=today(),options={}){
 const log=options.log??state.planLog??{};
 // An unopened targeted drill can have an earlier deadline than today's
 // drill pool. Reserve its original ID before assigning new suggestions.
 const reserved=new Map();
 for(let i=0;i<first;i++){
  for(const id of log[i]?.ids||[])if(drillById.has(id)&&!reserved.has(id))reserved.set(id,i)
 }
 const minutes=Object.hasOwn(options,'minutes')?options.minutes:state.availability?.[iso(new Date())];
 const weekly=options.weekly??state.weekly??{};
 const schedule=baseStudyPlan(ranking,first,{reports:weeklyReports,...options,minutes,weekly,reserved});
 const missing=schedule.slice(0,first).some(d=>!log[d.index]);
 const original=missing?baseStudyPlan([],0,{now:0,target:options.target??dayNo(state.exam),
  coding:{history:[]},items:[],metric:null}):null;
 if(typeof applyFoundations==='function')applyFoundations(schedule,weekly);
 schedule.backlog=rescheduleMissed(schedule,first,ranking,log,original);
 if(options.arena!==false)planArena(schedule,first,ranking);
 for(const d of schedule.slice(first)){
  if(d.topic||!d.available||d.left<=0||d.run.length||d.blocked)continue;
  const task=d.tasks.find(t=>t.type===0&&t.min===30)||d.tasks.find(t=>t.type===0);
  if(task)d.run.push(warmupStep(task,Math.min(29,d.budget)))
 }
 return schedule
}

function plannedDay(t){
 return studyPlan.find(d=>d.carry.some(x=>x.id===t.id))?.index??t.day
}
function taskDateLabel(t,showDate,carry){
 if(carry)return '<b class="accent">Catch-up · '+fmt(date(t.day),false)+'</b> · ';
 const original=showDate?'Day '+pad(t.day+1)+' · ':'';
 if(t.day>=today())return original;
 if(done(t)&&data(t).completedDay!==undefined)return original+'Completed '+fmt(date(data(t).completedDay),false)+' · ';
 const next=plannedDay(t);
 return original+(next===t.day?'':'<b class="accent">Catch-up '+fmt(date(next),false)+'</b> · ')
}
function backlogSummary(d){
 const {pending,waiting}=studyPlan.backlog;
 if(!pending.length&&!d.carry.length)return '';
 const minutes=d.carry.reduce((sum,t)=>sum+t.min,0);
 const text=minutes?`${d.carry.length} catch-up · ${minutes} min included`:
  pending.length===waiting.length?'Missed work on hold':(pending.length-waiting.length)+' missed '+(pending.length-waiting.length===1?'task':'tasks')+' rescheduled';
 return `<div class="backlog-summary between">
 <span>${ic('calendar-days',17)}<b>${text}</b></span>
 ${button('backlog','Backlog ('+pending.length+')','chip')}</div>`
}
function showBacklog(){
 const {pending,waiting}=studyPlan.backlog;
 const next=studyPlan.slice(today()).filter(d=>d.carry.some(t=>!done(t)));
 const row=t=>{
  const {reason}=backlogPriority(t,topicRanking,studyPlan[today()].metric,studyPlan[today()].left);
  return button('missed:'+t.id,`<span class="flex">${esc(t.title)}<small>From ${fmt(date(t.day),false)} · ${esc(reason)}</small></span><small>${t.min} min</small>${ic('chevron-right',16)}`,'linkrow')
 };
 modal('Missed work',`<div class="flow backlog-list">
 <div class="note"><h3>${pending.length-waiting.length} scheduled · ${waiting.length} on hold</h3>
 <p>Catch-up uses your daily time budget. Flagged tasks, saved drafts, weak coding topics and high-priority exercises come first.</p></div>
 ${!pending.length?'<p>You’ve cleared your backlog.</p>':''}
 ${next.map(d=>`<section><div class="between"><h3>${d.index===today()?'Today':fmt(date(d.index),false)}</h3>
 ${button('day:'+d.index,'View plan','chip')}</div>${d.carry.filter(t=>!done(t)).map(row).join('')}</section>`).join('')}
 ${waiting.length?`<details><summary>On hold · ${waiting.length}</summary>
 <p>These tasks don’t fit before your target under the current limits. They stay available here and in Practice. The planner checks again when your plan changes.</p>
 ${waiting.map(row).join('')}</details>`:''}
 <details><summary>How rescheduling works</summary>
 <p>Only unfinished scheduled exercises roll over. For dates before plan tracking, the original course plan estimates what was due. Missed timed mocks and reviews stay on their own schedules.</p>
 <p>Below 70 or before your first score, you can get two tasks totalling up to 60 minutes. Otherwise the limit is one task of up to 45 minutes. The final week also uses this lower limit. Coding mock days allow one short task of up to 30 minutes. Full simulations and the last two days stay clear.</p>
 <p>Catch-up can replace an untouched exercise of equal or lower priority. The displaced exercise moves to optional practice. Completing a catch-up task checks off its original entry.</p></details>
 </div>`)
}
document.addEventListener('click',e=>{
 const [act,id]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(act==='backlog')showBacklog();
 if(act==='missed'){
  const t=get(id);
  if(t)openTask(t)
 }
});
