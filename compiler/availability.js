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
 if(!d.available)return 'No required tasks. Reviews and catch-up move to later study days when space is available.';
 const notes=[];
 if(d.available>d.budget)notes.push('Final review limits this session to '+duration(d.budget)+'.');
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
 <div class="between"><b>${weekdayName(date(d.index).getDay())} · ${d.weekly===null?'Automatic':timeLabel(d.weekly)}</b>
 <button type="button" class="chip" data-act="weekly">Weekly schedule</button></div>
 <p>Set your total time for today, including completed work. This change lasts one day.</p>
 <div class="time-choices">${[0,30,45,60,90,120,150,180].map(m=>
  `<button type="button" class="chip" data-minutes="${m}">${timeLabel(m)}</button>`).join('')}</div>
 <div class="between"><label for="available-minutes">Total minutes</label>
 <input id="available-minutes" type="number" required min="0" max="1440" step="1" inputmode="numeric" value="${d.available??d.budget}"></div>
 <div class="note" id="time-preview" role="status"></div>
 <small>Due reviews come first. New coding mocks need 90 minutes. A running mock keeps its original clock. Extra time can stay free.</small>
 <div class="actions"><button type="submit" class="btn primary">Update plan</button>
 <button type="button" class="btn" data-act="auto-time">${d.weekly===null?'Use automatic plan':'Use weekly schedule'}</button></div>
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
   t.kind==='review'||t.kind==='retry'?'Revision':t.kind==='warmup'?'Warm-up':t.kind==='arena'?'Coding Arena':t.type===0?'Coding':'Aptitude';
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

const weekdayName=i=>['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][i];
const weekOrder=[1,2,3,4,5,6,0];
function weeklyButton(){
 return button('weekly',ic('calendar-days',16)+'Weekly schedule','chip')
}
function showWeek(){
 const rows=weekOrder.map(i=>{
  const name=weekdayName(i),minutes=state.weekly?.[i];
  const mode=minutes===undefined?'Auto':minutes===0?'Off':'Study';
  const total=minutes||90;
  return `<div class="week-row" data-weekday="${i}">
   <label for="week-${i}">${name.slice(0,3)}</label>
   <select id="week-${i}" aria-label="${name} schedule">
   ${['Auto','Study','Off'].map(v=>`<option ${mode===v?'selected':''}>${v}</option>`).join('')}</select>
   <input aria-label="${name} hours" type="number" min="0" max="24" required inputmode="numeric" value="${Math.floor(total/60)}">
   <input aria-label="${name} minutes" type="number" min="0" max="59" required inputmode="numeric" value="${total%60}">
  </div>`
 }).join('');
 modal('Weekly schedule',`<form id="week-form" class="flow">
  <p>Choose <b>Study</b> to set hours, <b>Auto</b> for the usual plan or <b>Off</b> to rest. This repeats weekly.</p>
  <div class="week-grid">
  <div class="week-row"><small>Day</small><small>Plan</small><small>Hours</small><small>Min</small></div>
  ${rows}</div>
  <div class="actions"><button type="button" class="chip" data-act="week-copy">Copy Mon to Tue–Fri</button>
  <button type="button" class="chip" data-act="week-reset">All automatic</button></div>
  <div class="note" id="week-preview" role="status"></div>
  <div class="actions"><button class="btn primary" type="submit">Save schedule</button>
  <button class="btn" type="button" data-act="close">Cancel</button></div>
 </form>`);
 previewWeek()
}
function readWeek(){
 const values={};
 for(const row of $$('#week-form [data-weekday]')){
  const i=row.dataset.weekday,mode=row.querySelector('select').value;
  const [hours,minutes]=row.querySelectorAll('input');
  hours.disabled=minutes.disabled=mode!=='Study';
  const total=hours.valueAsNumber*60+minutes.valueAsNumber;
  minutes.setCustomValidity(mode==='Study'&&(total<1||total>1440)?'Choose 1 minute to 24 hours, or select Off.':'');
  if(mode!=='Auto')values[i]=mode==='Off'?0:total
 }
 return values
}
function previewWeek(){
 const weekly=readWeek(),panel=$('#week-preview');
 if(!$('#week-form').checkValidity()){
  panel.textContent='Use whole hours and minutes, up to 24 hours. Choose Off for zero time.';return
 }
 const plan=buildStudyPlan(topicRanking,today(),{weekly});
 const next=plan.slice(today(),today()+7).filter(d=>d.left>0);
 if(!next.length){panel.textContent='No study dates remain before your target. You can still save your weekly hours.';return}
 const sum=next.reduce((n,d)=>n+plannedMinutes(d),0);
 const mocks=next.filter(d=>d.graded).map(d=>fmt(date(d.index),false));
 const reviews=next.flatMap(d=>d.run).filter(t=>t.kind==='review').length;
 const carry=next.reduce((n,d)=>n+d.carry.length,0);
 const override=plan[today()].override?'Today’s override stays in effect. ':'';
 const upcoming=plan.slice(today()).some(d=>d.graded);
 const details=[mocks.length?'Mocks · '+mocks.join(', '):'No mocks this week'];
 if(reviews)details.push(reviews+(reviews===1?' review':' reviews'));
 if(carry)details.push(carry+' catch-up');
 panel.innerHTML=`<b>${sum?duration(sum)+' planned':'No tasks planned'} · Next ${next.length} day${next.length===1?'':'s'}</b>
 <div>${details.join(' · ')}</div>
 <small>${override}${!upcoming&&next[0].left>2?'No mock scheduled before the target. Allow 90 minutes plus due reviews.':'Due reviews come first. Final-week limits still apply.'}</small>`
}
document.addEventListener('click',e=>{
 const act=e.target.closest('button')?.dataset.act;
 if(act==='weekly')showWeek();
 if(act==='week-copy'||act==='week-reset'){
  const rows=$$('#week-form [data-weekday]');
  const original=rows[0].querySelectorAll('select,input');
  for(const row of act==='week-copy'?rows.slice(1,5):rows){
   if(act==='week-reset')row.querySelector('select').value='Auto';
   else row.querySelectorAll('select,input').forEach((el,i)=>el.value=original[i].value)
  }
  previewWeek()
 }
});
document.addEventListener('input',e=>{if(e.target.closest('#week-form'))previewWeek()});
document.addEventListener('submit',e=>{
 if(e.target.id!=='week-form')return;
 e.preventDefault();
 const weekly=readWeek();
 if(!e.target.reportValidity())return;
 state.weekly=weekly;
 $('dialog').close();render();
 if(save())toast('Weekly schedule saved');
 else toast('Could not save. Export a backup in Settings.')
});
