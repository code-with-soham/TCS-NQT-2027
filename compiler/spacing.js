'use strict';

// All scheduling uses local calendar days relative to the plan start. A midnight
// or daylight-saving change doesn't shorten a review to a fixed number of hours.
const reviewDays=[1,3,7];
const localDay=(stamp=Date.now())=>dayNo(iso(new Date(stamp)));
const reviewDate=d=>fmt(date(d),false);
const reviewRules='Review on days 1, 3 and 7 after a miss. Pass all five hidden cases when due to advance. A miss restarts the sequence tomorrow. Early passes count as practice. Late reviews shift the remaining dates.';

// Rebuild from scored history so old attempts and imported backups follow the
// same rules. Only a scored mock or hidden-test submission affects the dates.
function reviewSchedule(events,now=localDay()){
 const visits=new Map();
 let round=0,due=null,dates=[];
 for(const e of events){
  const when=localDay(e.submitted),score=questionScore(e.result);
  const scheduled=due!==null&&when>=due;
  if(scheduled)visits.set(when,{round,score,due});
  if(score<50){
   if(!scheduled&&visits.has(when))visits.get(when).score=score;
   round=0;dates=reviewDays.map(offset=>when+offset);due=dates[0]
  }else if(scheduled){
   dates[round]=when;
   round++;
   due=round===reviewDays.length?null:when+reviewDays[round]-reviewDays[round-1]
  }
 }
 // Forecast later rounds assuming the next pass happens on time (or today
 // for an overdue item). A past-due question appears only once on today's list.
 if(due!==null){
  for(let i=round;i<reviewDays.length;i++){
   dates[i]=Math.max(due,now)+reviewDays[i]-reviewDays[round]
  }
 }
 return {round,due,dates,visits,ready:due!==null&&due<=now}
}
function dueLabel(x,now=localDay()){
 const s=x.schedule;
 if(x.mastered)return 'All 3 reviews passed';
 if(s.due<now)return 'Overdue · '+reviewDate(s.due);
 if(s.due===now)return 'Due today';
 return (s.due===now+1?'Tomorrow · ':'Next · ')+reviewDate(s.due)
}
function spacingLine(x){
 const s=x.schedule;
 return `<div class="spacing-line">
 <span class="${x.mastered?'green':s.ready?'accent':'muted'}">${dueLabel(x)}</span>
 <span class="review-steps">${reviewDays.map((offset,i)=>`<span class="${i<s.round?'passed':i===s.round?'next':''}" title="${reviewDate(s.dates[i])}">${i<s.round?ic('check',13):''}Day ${offset}</span>`).join('')}</span>
 </div>`
}
function scheduleDetails(x){
 const s=x.schedule;
 return `<div class="spacing-info">${spacingLine(x)}
 <small>${s.dates.map((dateNo,i)=>(i<s.round?'Passed ':i===s.round?'Due ':'Planned ')+reviewDate(i===s.round?s.due:dateNo)).join(' · ')}</small></div>`
}

// For past dates show actual submissions. Future rows are provisional until
// graded. Overdue work is carried forward instead of cloning it on every day.
function dailyReviews(selected,items=revisionItems(),now=localDay()){
 const actual=selected===days.length-1&&now>selected?now:selected;
 const rows=[];
 for(const x of items){
  const s=x.schedule;
  const visit=s.visits.get(actual);
  if(visit){
   rows.push({x,round:visit.round,score:visit.score,status:'done'});
   continue
  }
  if(x.mastered)continue;
  if((actual===now||selected===0&&now<0)&&s.ready){
   rows.push({x,round:s.round,status:'due'});
   continue
  }
  const round=s.dates.indexOf(actual);
  if(actual>now&&round>=s.round)rows.push({x,round,status:'planned'});
 }
 return rows.sort((a,b)=>Number(a.status==='done')-Number(b.status==='done'))
}
function dailyReviewBlock(selected,items,rows){
 const now=localDay(),isToday=selected===today()&&now>=0;
 const elsewhere=items.filter(x=>x.schedule.ready).length;
 const jump=selected!==today()&&elsewhere?button('today',ic('calendar-days',16)+'Today · '+elsewhere+' due','chip'):'';
 if(!rows.length){
  if(jump)return `<div class="actions">${jump}</div>`;
  const upcoming=items.filter(x=>!x.mastered).sort((a,b)=>a.schedule.due-b.schedule.due)[0];
  if(!isToday||!upcoming)return '';
  return `<div class="card review-preview between"><span class="row">${ic('calendar-days',17)}Next review · ${reviewDate(upcoming.schedule.due)}</span>${button('smart','View schedule','chip')}</div>`
 }
 const title=isToday&&selected!==now?'Reviews · '+reviewDate(now):'Spaced reviews';
 const count=rows.filter(r=>r.status==='done').length;
 return `<section class="card due-card">
 <div class="between cardhead">
 <h2 class="label">${ic('rotate-ccw',20)}${title}</h2>
 ${jump||button('smart',isToday?count+' of '+rows.length+' attempted':'Schedule','chip')}
 </div>
 ${rows.map(({x,round,status,score})=>{
  const due=status==='due',done=status==='done';
  const tag=x.record?.pending?'Grading…':done?(score===50?'Passed':score+'/50'):due?dueLabel(x):'Planned';
   const detail=done?'Reviewed':due?'Last score '+x.score+'/50':round>x.schedule.round?'If earlier reviews pass':'Scheduled';
  const action=done?'retry-history:':'retry-question:';
  return button(action+x.id,`<span class="tile">${ic(done?'circle-check':'code-xml',20)}</span>
   <span class="flex">${esc(x.q.title)}<small>Day ${reviewDays[round]} review · ${questionOrigin(x.q)} · ${detail}</small></span>
   <span class="small ${done&&score===50?'green':due?'accent':'muted'}">${tag}</span>${ic('chevron-right',16)}`,'linkrow')
 }).join('')}
 </section>`
}
function roadmapReviews(index,items){
 const d=studyPlan[index];
 const rows=d.archive?dailyReviews(index,items):d.run.filter(t=>t.kind==='review')
  .map(t=>({status:t.complete?'done':index===today()?'due':'planned'}));
 if(!rows.length)return '';
 const outstanding=rows.filter(r=>r.status!=='done').length;
 const n=outstanding||rows.length;
 return `<span class="${outstanding?'accent':'muted'}"> · ${n} review${n===1?'':'s'} ${outstanding?(rows.some(r=>r.status==='due')?'due':'planned'):'attempted'}</span>`
}
function nextDueReview(){
 return revisionItems().find(x=>x.schedule.ready&&!x.record?.pending&&!activeQuestion(x.id))
}

let calendarAtRender;
function refreshCalendar(){
 const now=localDay();
 if(now===calendarAtRender)return;
 const prior=calendarAtRender;
 calendarAtRender=now;
 if(day===Math.max(0,Math.min(44,prior)))day=today();
 if(['today','coach','plan','progress','practice','pyq'].includes(view))render();
 if($('dialog').open&&$('#retry-list'))smartRevision($('#retry-list').dataset.tab)
}
