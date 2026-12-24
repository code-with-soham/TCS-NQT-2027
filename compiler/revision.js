'use strict';

function validRevisions(c,isDraft,isResult){
 if(c.revisions===undefined)return true;
 const record=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 const submission=o=>record(o)&&Number.isSafeInteger(o.submitted)&&o.submitted>0&&
  o.submitted<8640000000000000&&typeof o.code==='string';
 return record(c.revisions)&&Object.entries(c.revisions).every(([id,r])=>{
  if(!revisionQuestion(id))return false;
  return c.history.some(a=>a.results.some((r,j)=>questionId(a,j)===id&&questionScore(r)<50))&&
   record(r)&&isDraft(r.draft)&&typeof r.edited==='boolean'&&
   (r.pending===null||submission(r.pending))&&Array.isArray(r.history)&&
   r.history.every(entry=>submission(entry)&&isResult(entry.result))
 })
}
function revisionItems(coding=state.coding){
 const byId=new Map();
 for(const a of [...(coding?.history||[])].reverse()){
  if(a.mode==='pyq')continue;
  a.results.forEach((result,j)=>{
   const id=questionId(a,j);
   if(!byId.has(id)){
    if(questionScore(result)===50)return;
    byId.set(id,{id,q:revisionQuestion(id),events:[],misses:0})
   }
   const item=byId.get(id);
   if(questionScore(result)<50)item.misses++;
   item.events.push({submitted:a.submitted,code:a.drafts[j].code,result,kind:'Mock'})
  })
 }
 const items=Array.from(byId.values());
 for(const x of items){
  x.record=coding.revisions?.[x.id];
  const retries=x.record?.history||[];
  x.retries=retries.length;
  x.events.push(...retries.map(r=>({...r,kind:'Retry'})));
  x.events.sort((a,b)=>a.submitted-b.submitted);
  x.latest=x.events.at(-1);
  x.first=questionScore(x.events[0].result);
  x.score=questionScore(x.latest.result);
  x.best=x.events.reduce((best,e)=>Math.max(best,questionScore(e.result)),0);
  x.schedule=reviewSchedule(x.events);
  x.mastered=x.schedule.round===reviewDays.length;
  x.delta=x.score-x.first;
 }
 return items.sort((a,b)=>Number(a.mastered)-Number(b.mastered)||a.schedule.due-b.schedule.due||b.misses-a.misses||
  a.score-b.score||a.latest.submitted-b.latest.submitted)
}
function revisionItem(id){return revisionItems().find(x=>x.id===id)}
function editingRevision(){
 return $('dialog').open&&$('#retry-editor')?.dataset.id
}
function gain(delta){
 if(!delta)return '<span class="muted">No change</span>';
 return `<span class="${delta>0?'green':'bad'}">${delta>0?'+':''}${delta} pts</span>`
}
function revisionStats(items){
 const mastered=items.filter(x=>x.mastered).length,due=items.filter(x=>x.schedule.ready).length;
 const attempts=items.reduce((n,x)=>n+x.retries,0);
 return `<div class="retry-stats">
 <div><strong>${due}</strong><small>Due now</small></div>
 <div><strong class="green">${mastered}</strong><small>Mastered</small></div>
 <div><strong>${attempts}</strong><small>Retries</small></div></div>`
}
function revisionCard(){
 const list=revisionItems();
 const passed=list.reduce((sum,x)=>sum+x.score/10,0);
 const initial=list.reduce((sum,x)=>sum+x.first/10,0);
 const total=list.length*5;
 return `<section class="card pad flow"><h2 class="label">${ic('rotate-ccw',19)}Smart revision</h2>
 ${list.length?revisionStats(list)+`<div class="flow retry-comparison">
 <b>Hidden tests passed</b>
 <div class="between"><small>First misses</small><span>${initial} / ${total}</span></div>
 <div class="track"><i style="width:${100*initial/total}%"></i></div>
 <div class="between"><small>Latest scores</small><span>${passed} / ${total}</span></div>
 <div class="track"><i style="width:${100*passed/total}%"></i></div>
 </div>`:'<p>Missed coding mock questions appear here automatically.</p>'}
 ${button('smart','Open revision '+ic('arrow-right',16))}</section>`
}
function revisionRow(x){
 const status=x.record?.pending?'Grading…':x.mastered?'Mastered':x.record?.edited?'Resume draft':x.latest.result.verdicts.find(v=>v!=='Passed')||'5/5 passed';
 return `<div class="revision-row flow">
 <div class="between"><span class="small muted">${questionOrigin(x.q)} · ${x.misses} mock miss${x.misses===1?'':'es'}</span>
 <span class="small ${x.mastered?'green':'accent'}">${status}</span></div>
 <h3>${esc(x.q.title)}</h3>
 ${scheduleDetails(x)}
 <div class="retry-trend">${x.events.length===1?`<b>Mock score ${x.first}/50</b>`:`<span>First ${x.first}/50</span>${ic('arrow-right',14)}<b>Latest ${x.score}/50</b>${gain(x.delta)}`}</div>
 <div class="between actions"><small>Best ${x.best}/50 · ${x.retries} ${x.retries===1?'retry':'retries'}</small>
 <div class="actions">${button('retry-history:'+x.id,'History','chip')+button('retry-question:'+x.id,x.record?.pending?'View grading':x.record?.edited?'Resume':x.schedule.ready?'Review now':x.mastered?'Retry':'Practice early','chip')}</div></div>
 </div>`
}
function smartRevision(tab='open'){
 const list=revisionItems(),mastered=tab==='mastered';
 const visible=list.filter(x=>x.mastered===mastered);
 const first=visible.find(x=>!x.record?.pending&&!activeQuestion(x.id));
 if(!list.length){
  modal('Smart revision',`<h3>No missed questions yet</h3>
   <p>Questions below 50/50 in a coding mock appear here automatically and return in your daily plan.</p>
   <p>${reviewRules}</p>
   ${button('coding',state.coding?.current?'Resume coding mock':'Open coding mocks','btn primary')}${button('review','Flagged study tasks ('+flagged().length+')')}`);
  return
 }
 modal('Smart revision',`<div id="retry-list" data-tab="${tab}" class="flow">
 ${revisionStats(list)}
 ${notebookButton()}
 <p>${reviewRules}</p>
 <div class="actions">
 ${button('smart:open','Scheduled ('+list.filter(x=>!x.mastered).length+')','chip'+(!mastered?' active':''))+button('smart:mastered','Mastered','chip'+(mastered?' active':''))}
 ${!mastered&&first?.schedule.ready?button('retry-question:'+first.id,ic('play',14)+'Start next','chip primary'):''}
 </div>
 ${visible.length?visible.map(revisionRow).join(''):`<div class="note">${mastered?'Pass all three scheduled reviews to move a question here.':'You’ve cleared every missed question.'}</div>`}
 ${button('review','Flagged study tasks ('+flagged().length+')','btn')}
 </div>`)
}
function saveRevisionDraft(id,field,value){
 const rec=state.coding.revisions[id];
 rec.draft[field]=value;
 if(field==='code')rec.edited=true;
 mockSave()
}
function retryEditor(id){
 const x=revisionItem(id);if(!x)return smartRevision();
 if(activeQuestion(x.id)){
  modal('Coding mock in progress',`<p>Finish the current mock before retrying this question.</p>${button('coding','Return to mock','btn primary')+button('smart','Back to revision')}`);
  return
 }
 const records=state.coding.revisions??={};
 const rec=records[id]??={draft:{code:x.latest.code,stdin:'',expected:'',note:''},edited:false,history:[],pending:null};
 if(rec.pending){retryGrading(id);return}
 if(!rec.edited)rec.draft.code=x.schedule.ready?cppTemplate:x.latest.code;
 const intro=`<div class="between" id="retry-editor" data-id="${id}">
 <span class="badge">${questionOrigin(x.q)}</span>
 ${button('retry-history:'+id,'Score history','chip')}</div>
 ${spacingLine(x)}
 <div class="retry-trend"><span>First ${x.first}/50</span>${ic('arrow-right',14)}<b>Latest ${x.score}/50</b>${gain(x.delta)}</div>`;
 const notes=`<details><summary>Last result & mistakes</summary>
 <div class="flow">${mistakeReport(x.q,x.latest.result,x.latest.code)}
 ${x.latest.result.note?`<pre>${esc(x.latest.result.note)}</pre>`:''}</div></details>
 <details><summary>Revision notes</summary><textarea data-field="note" aria-label="Revision notes" placeholder="What did you change?">${esc(rec.draft.note)}</textarea></details>`;
 const controls=`<div class="flow"><div class="actions">
 ${button('submit-retry','Submit to 5 hidden tests','btn primary')}
 ${button('smart:'+(x.mastered?'mastered':'open'),'Back to queue','btn')}</div>
 <small>${x.schedule.ready?'Try it from memory. Score 50/50 to advance.':x.mastered?'A new miss starts the sequence again.':'Early practice won’t advance your review date.'} A miss schedules a review for tomorrow. Sample and custom runs don’t count.</small></div>`;
 modal('Smart revision',codingWorkspace({},intro,notes,controls,{title:x.q.title,prompt:x.q.prompt,cases:[x.q.sample],draft:rec.draft}));
 setupEditor()
}
function retryHistory(id,after=false){
 const list=revisionItems(),x=list.find(v=>v.id===id);
 if(!x)return smartRevision();
 const next=list.find(v=>v.id!==id&&v.schedule.ready&&!v.record?.pending&&!activeQuestion(v.id));
 const previous=x.events.at(-2);
 const change=after&&previous?x.score-questionScore(previous.result):x.delta;
 const marks=x.latest.result.verdicts.map(v=>`<span title="${v}" class="${v==='Passed'?'pass':'miss'}"></span>`).join('');
 modal(after?'Retry result':'Score history',`<div class="flow" id="retry-report">
 <div class="between exam-summary"><div><small>${questionOrigin(x.q)}</small>
 <h3>${esc(x.q.title)}</h3></div><strong class="${x.mastered?'green':'accent'}">${x.score}<small> / 50</small></strong></div>
 <div class="marks">${marks}</div>
 ${after?readinessLink():''}
 ${notebookButton()}
 ${scheduleDetails(x)}
 <div class="retry-trend"><b>${x.mastered?'Mastered':x.score/10+' of 5 passed'}</b>
 ${gain(change)} <span>vs ${after?'previous score':'first miss'}</span></div>
 <div class="actions">${button('retry-question:'+id,'Retry again',x.mastered?'btn':'btn primary')+
 (next?button('retry-question:'+next.id,'Next question '+ic('arrow-right',16),x.mastered?'btn primary':'btn'):'')+
 button('smart','Queue','btn')}</div>
 ${mistakeReport(x.q,x.latest.result,x.latest.code)}
 ${coachResultButton(id,x.latest.submitted)}
 <h3>First ${x.first}/50 · Best ${x.best}/50 · ${x.retries} ${x.retries===1?'retry':'retries'}</h3>
 <div class="retry-events">${[...x.events].reverse().map(e=>`<details><summary>${e.kind} · ${questionScore(e.result)}/50 <small>${displayAttempt({start:e.submitted})}</small></summary>
 <div class="flow">${mistakeReport(x.q,e.result,e.code)}${e.result.note?`<pre>${esc(e.result.note)}</pre>`:''}
 <pre>${esc(e.code)}</pre></div></details>`).join('')}</div></div>`)
}

// Snapshot the solution before grading. Resuming a saved submission never grades
// a later edit or changes a mock result. Only one retry compiler runs at a time.
let retryChain=Promise.resolve();
const retryJobs=new WeakSet();
function resumeRevisions(){
 for(const [id,rec] of Object.entries(state.coding?.revisions||{})){
  if(rec.pending)queueRetry(id,rec)
 }
}
function submitRetry(){
 const id=editingRevision();if(!id)return;
 const rec=state.coding.revisions[id];
 if(!hasAnswer(rec.draft)){toast('Write a solution before submitting.');return}
 if(!rec.pending){
  rec.pending={submitted:Date.now(),code:rec.draft.code};
  if(!mockSave()){rec.pending=null;return}
 }
 retryGrading(id)
}
function retryGrading(id){
 const rec=state.coding.revisions[id];
 modal('Scoring your retry',`<div class="flow" id="retry-grade" data-id="${id}">
 <h3>${esc(revisionQuestion(id).title)}</h3><p role="status">Preparing the local compiler…</p>
 <div class="track"><i style="width:0"></i></div>
 <small>Grading continues if you close this window. Find the result in Smart revision.</small></div>`);
 queueRetry(id,rec)
}
function queueRetry(id,rec){
 const attempt=rec.pending;
 if(retryJobs.has(attempt))return;
 retryJobs.add(attempt);
 retryChain=retryChain.then(async()=>{
  const session={};
  const current=()=>state.coding?.revisions?.[id]?.pending===attempt;
  const visible=()=>$('dialog').open&&$('#retry-grade')?.dataset.id===id;
  const progress=(msg,n)=>{
   if(!current()||!visible())return;
   $('#retry-grade p').textContent=msg;$('#retry-grade i').style.width=(n*20)+'%'
  };
  try{
   if(!current())return;
   const r=await gradeQuestion(session,attempt,revisionQuestion(id).tests,progress,current);
   if(!current()||!r)return;
   r.note=rec.draft.note;
   rec.history.push({...attempt,result:r});
   rec.pending=null;rec.edited=false;
   const saved=mockSave();
   render();
   if(visible())retryHistory(id,true);
   else{
    if($('#retry-list')&&$('dialog').open)smartRevision($('#retry-list').dataset.tab);
    toast(`Retry scored ${questionScore(r)}/50 · See Smart revision`)
   }
   if(!saved)toast('Storage unavailable. Export a backup before closing.')
  }catch(err){
   if(!current())return;
   rec.pending=null;mockSave();render();
   if(visible())modal('Grading interrupted',`<p>${esc(err.message)} Your draft is saved. No retry was counted.</p>${button('retry-question:'+id,'Return to editor')}`);
   else toast('Grading interrupted. Reopen Smart revision to resubmit.')
  }finally{session.worker?.terminate();retryJobs.delete(attempt)}
 })
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [action,value]=el.dataset.act.split(':');
 switch(action){
  case 'smart':smartRevision(value);break;
  case 'retry-question':retryEditor(value);break;
  case 'retry-history':retryHistory(value);break;
  case 'submit-retry':submitRetry();break
 }
});
