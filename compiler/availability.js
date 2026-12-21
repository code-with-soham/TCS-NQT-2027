'use strict';

const timeLabel=m=>m===0?'Day off':duration(m);
function availabilityButton(d,hero=false){
 const text=d.available===null?'Set study time':timeLabel(d.available)+' today';
 return button('study-time',ic('clock-3',16)+text,hero?'btn study-time':'chip')
}
function timeNotice(d,plan=studyPlan){
 if(d.available===null||d.available===undefined)return '';
 if(d.blocked)return state.coding?.current?'Your timed mock is still running. Resume it from the banner. No extra tasks today.':
  'Completed work already covers your available time. Your progress is saved.';
 if(!d.available)return 'No required tasks today. Automatic planning resumes tomorrow.';
 const notes=[];
 if(d.available>d.budget)notes.push('Final review limits today to '+duration(d.budget)+'.');
 if(d.deferred){
  const next=plan.slice(d.index+1).find(x=>x.graded);
  notes.push('The 90-minute mock won’t fit.'+(next?' Next slot · '+fmt(date(next.index),false)+'.':''))
 }
 if(d.run.some(t=>t.kind==='warmup'&&!t.complete))notes.push('Try an approach and one edge case. The full exercise stays in Practice.');
 return notes.join(' ')
}
function showStudyTime(){
 const d=studyPlan[today()];
 modal('Today’s study time',`<form id="study-time-form" class="flow" data-date="${iso(new Date())}">
 <p>Set your total time for today, including completed work. Tomorrow returns to automatic planning.</p>
 <div class="time-choices">${[0,30,45,60,90,120,150,180].map(m=>
  `<button type="button" class="chip" data-minutes="${m}">${timeLabel(m)}</button>`).join('')}</div>
 <div class="between"><label for="available-minutes">Total minutes</label>
 <input id="available-minutes" type="number" required min="0" max="1440" step="1" inputmode="numeric" value="${d.available??d.budget}"></div>
 <div class="note" id="time-preview" role="status"></div>
 <small>Due reviews come first. New coding mocks need 90 minutes. A running mock keeps its original clock. Extra time can stay free.</small>
 <div class="actions"><button type="submit" class="btn primary">Update plan</button>
 <button type="button" class="btn" data-act="auto-time">Use automatic plan</button></div>
 </form>`);
 previewTime()
}
function previewTime(){
 const input=$('#available-minutes'),minutes=input.valueAsNumber;
 for(const btn of $$('[data-minutes]')){
  const on=Number(btn.dataset.minutes)===minutes;
  btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on))
 }
 const panel=$('#time-preview');
 if(!input.validity.valid){panel.textContent='Enter a whole number from 0 to 1,440 minutes.';return}
 const plan=buildStudyPlan(topicRanking,today(),{minutes}),d=plan[today()];
 const groups=new Map();
 for(const t of d.run){
  const group=stepDone(t)?'Completed':d.carry.includes(t)?'Catch-up':t.kind==='mock'?'Coding mock':
   t.kind==='review'||t.kind==='retry'?'Revision':t.kind==='warmup'?'Warm-up':t.type===0?'Coding':'Aptitude';
  groups.set(group,(groups.get(group)||0)+t.min)
 }
 const sum=plannedMinutes(d);
 const details=[...groups].map(([name,min])=>name+' '+duration(min)).join(' · ');
 const note=d.left<=0?'No new work on or after your exam target.':timeNotice(d,plan);
 panel.innerHTML=`<b>${sum?duration(sum)+' planned':'No new tasks'}${minutes>sum&&!d.blocked?' · '+duration(minutes-sum)+' free':''}</b>
 ${details?'<div>'+details+'</div>':''}${note?'<p>'+esc(note)+'</p>':''}
 ${d.moreReviews?'<small>'+d.moreReviews+' still due in Smart revision</small>':''}`
}
function setStudyTime(minutes){
 const key=iso(new Date());
 if($('#study-time-form').dataset.date!==key){
  refreshCalendar();showStudyTime();toast('The day changed. Check today’s time.');return
 }
 state.availability??={};
 if(minutes===null)delete state.availability[key];
 else state.availability[key]=minutes;
 navigate('today');
 if(!save())toast('Could not save. Export a backup in Settings.')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(!el)return;
 if(el.dataset.act==='study-time')showStudyTime();
 if(el.dataset.act==='auto-time')setStudyTime(null);
 if(el.hasAttribute('data-minutes')){
  $('#available-minutes').value=el.dataset.minutes;previewTime()
 }
});
document.addEventListener('input',e=>{if(e.target.id==='available-minutes')previewTime()});
document.addEventListener('submit',e=>{
 if(e.target.id!=='study-time-form')return;
 e.preventDefault();
 if(e.target.reportValidity())setStudyTime($('#available-minutes').valueAsNumber)
});
