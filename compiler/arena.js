'use strict';

const practiceTopics={...codingTopics,arrays:'Arrays',search:'Binary search',dp:'Dynamic programming'};
const arenaById=new Map([...arenaBank,...(typeof arjunBank==='undefined'?[]:arjunBank)].map(q=>[q.id,q]));
const arenaLevels=['Easy','Medium','Hard'];
const arenaTime=q=>({Easy:20,Medium:30,Hard:45})[q.level];
const arenaRecord=q=>state.arena?.[q.id];
const arenaScore=q=>{
 const last=arenaRecord(q)?.history.at(-1);
 return last?questionScore(last.result):null
};
function validArena(records){
 if(records===undefined)return true;
 const object=x=>x&&Object.getPrototypeOf(x)===Object.prototype;
 return object(records)&&Object.entries(records).every(([id,r])=>
  arenaById.has(id)&&object(r)&&object(r.draft)&&['code','note','stdin','expected'].every(k=>typeof r.draft[k]==='string')&&
  (r.day==null||Number.isInteger(r.day)&&!!days[r.day])&&Array.isArray(r.history)&&
  r.history.every(a=>object(a)&&Number.isSafeInteger(a.submitted)&&a.submitted>0&&a.submitted<8640000000000000&&
   typeof a.code==='string'&&object(a.result)&&Array.isArray(a.result.verdicts)&&a.result.verdicts.length===5&&
   a.result.verdicts.every(v=>verdicts.includes(v))&&validDebug(a.result)&&typeof a.result.diagnostic==='string'&&
   typeof a.result.note==='string'&&typeof a.result.reviewed==='boolean'))
}
function arenaMistakes(){
 const items=[];
 for(const [id,record] of Object.entries(state.arena||{})){
  if(!record.history.some(a=>questionScore(a.result)<50))continue;
  items.push({id,q:arenaById.get(id),events:record.history.map(a=>({...a,kind:'Arena'})),
   score:questionScore(record.history.at(-1).result)})
 }
 return items
}
// Only the Arena uses these practice scores. Keep the timed readiness rating independent.
function rankArena(ranking){
 const stats=new Map();
 for(const row of ranking){
  const recent=arenaBank.filter(q=>q.skill===row.skill).flatMap(q=>arenaRecord(q)?.history||[])
   .sort((a,b)=>b.submitted-a.submitted).slice(0,5);
  const practice=recent.length?recent.reduce((n,a)=>n+questionScore(a.result)*2,0)/recent.length:null;
  const rate=practice===null?row.rate:row.rate===null?practice:(practice+row.rate)/2;
  stats.set(row.skill,{rate,level:levelFor(rate)})
 }
 return arenaBank.filter(q=>!q.no).map((q,index)=>{
  const {rate,level}=stats.get(q.skill)||{rate:null,level:'Easy'};
  const score=arenaScore(q),started=!!arenaRecord(q);
  const gap=Math.abs(arenaLevels.indexOf(level)-arenaLevels.indexOf(q.level));
  const priority=score===50?-1000:(score!==null?150:started?95:0)+(rate===null?20:100-rate)-gap*55;
  const reason=score===50?'Solved':score!==null?'Retry · '+score+'/50':started?'Resume draft':
    rate===null?'Build a baseline':Math.round(rate)+'% topic score';
  return {q,reason,priority,index}
 }).sort((a,b)=>b.priority-a.priority||a.index-b.index)
}
function arenaPicks(ranked,count=3){
 const picks=[],skills=new Set();
 for(const row of ranked){
  if(arenaScore(row.q)===50||skills.has(row.q.skill))continue;
  skills.add(row.q.skill);picks.push(row);
  if(picks.length===count)break
 }
 return picks
}
// Reserve existing work and protected slots first. Reuse a normal practice
// slot when necessary and leave the original exercise available as optional.
function planArena(schedule,first,ranking){
 const ranked=rankArena(ranking).filter(r=>arenaScore(r.q)!==50);
 const used=new Set();
 const lastUsed=new Map();
 for(const d of schedule.slice(first)){
  if(d.topic||d.left<=2||d.blocked||d.full||!d.budget||d.run.some(t=>t.type===5))continue;
  const pinned=arenaBank.find(q=>arenaRecord(q)?.day===d.index);
  const space=d.budget-plannedMinutes(d);
  const swappable=d.run.filter(t=>!t.kind&&t.day===d.index&&!t.skill&&t.type!==5&&
    !done(t)&&!data(t).warmup&&!data(t).opened&&!data(t).review&&!data(t).code&&!data(t).answer);
  const room=space+Math.max(0,...swappable.map(t=>t.min));
  const candidates=ranked.filter(({q})=>!used.has(q.id)&&arenaTime(q)<=room);
  const selection=candidates.filter(r=>r.priority>=candidates[0].priority-15)
   .sort((a,b)=>(lastUsed.get(a.q.skill)??-1)-(lastUsed.get(b.q.skill)??-1))[0];
  const q=pinned||selection?.q;
  if(!q||arenaTime(q)>room)continue;
  const min=arenaTime(q);
  if(space<min){
   const replace=swappable.filter(t=>t.min+space>=min).sort((a,b)=>
    Number(a.type===0)-Number(b.type===0)||Number(a.tag==='High priority')-Number(b.tag==='High priority')||a.min-b.min)[0];
   if(!replace)continue;
   d.run.splice(d.run.indexOf(replace),1);
   d.optional=d.tasks.filter(t=>!d.run.includes(t))
  }
  const step={kind:'arena',id:q.id,title:q.title,action:'arena-question:'+q.id,
   min,complete:arenaScore(q)===50,detail:'Arena · '+practiceTopics[q.skill]+' · '+q.level};
  const i=d.run.findIndex(t=>!t.kind&&!t.skill&&t.day===d.index);
  d.run.splice(i<0?d.run.length:i,0,step);
  used.add(q.id);lastUsed.set(q.skill,d.index)
 }
}
function arenaButton(){
 return button('arena',ic('code-xml',16)+'Coding Arena','chip')
}
function arenaStatus(q){
 const score=arenaScore(q);
 return score===50?'Solved':score!==null?'Retry':arenaRecord(q)?'Draft':'New'
}
const arenaFilters={topic:'',level:'',status:'',search:'',limit:20};
function arenaPage(){
 const ranked=rankArena(topicRanking);
 const topic=studyPlan[today()].topic;
 const picks=topic?topic.ids.map(id=>arenaById.get(id)).filter(q=>arenaScore(q)!==50).slice(0,3).map(q=>({q,reason:(typeof arjunLabel==='function'&&arjunLabel(q.id)?arjunLabel(q.id)+' · ':q.no?'PYQ · ':'')+topic.name})):arenaPicks(ranked);
 const count=status=>arenaBank.filter(q=>arenaStatus(q)===status).length;
 const solved=count('Solved');
 const options=(name,placeholder,choices)=>`<select aria-label="${placeholder}" data-arena-filter="${name}">
 <option value="">${placeholder}</option>${Object.entries(choices).map(([v,label])=>`<option value="${v}" ${arenaFilters[name]===v?'selected':''}>${label}</option>`).join('')}</select>`;
 const choices=xs=>Object.fromEntries(xs.map(x=>[x,x]));
 return heading('Coding Practice Arena',button('practice','Back to Practice','chip'))+`<div class="flow arena-page">
 <section class="card pad flow">
 <div class="actions">${previousLink()+button('topics','14 coding lessons','chip')}</div><div class="between actions"><h2>${solved} / ${arenaBank.length} solved</h2>${notebookButton()}</div>
 <div class="track"><i style="width:${100*solved/arenaBank.length}%"></i></div>
 <p>${count('Retry')} to retry · ${count('Draft')} drafts · C++17 · Five hidden tests per question</p>
 ${picks.length?`<div><h3>Recommended for you</h3>
 <p>${topic?'Today’s topic · '+topic.name:'Based on your recent Arena scores, mock and revision results, and unfinished questions.'}</p></div>
 <div class="arena-picks">${picks.map(({q,reason})=>button('arena-question:'+q.id,`<small>${reason}</small><b>${q.title}</b>
 <span>${practiceTopics[q.skill]}</span><span class="accent">${q.level} · ${arenaTime(q)} min ${ic('arrow-right',14)}</span>`,'arena-pick')).join('')}</div>`:topic?'<h3>All five topic questions passed.</h3>':'<h3>Every question passed. Try a timed mock.</h3>'}
 </section>
 ${typeof arjunCard==='function'?arjunCard():''}
 <section class="card">
 <div class="pad flow"><div class="between"><h2>Question bank</h2>${button('arena-reset','Reset filters','chip')}</div>
 <div class="arena-filters"><input type="search" aria-label="Find a question" placeholder="Search questions…" data-arena-filter="search" value="${esc(arenaFilters.search)}">
 ${options('topic','All topics',practiceTopics)}
 ${options('level','All levels',choices(arenaLevels))}
 ${options('status','All statuses',choices(['New','Draft','Retry','Solved']))}</div>
 <small id="arena-count"></small></div>
 <div id="arena-list"></div></section></div>`
}
function arenaResults(){
 const f=arenaFilters;
 const matches=arenaBank.filter(q=>(!f.topic||q.skill===f.topic)&&(!f.level||q.level===f.level)&&
  (!f.status||arenaStatus(q)===f.status)&&[q.title,q.prompt,practiceTopics[q.skill]].join(' ').toLowerCase().includes(f.search.trim().toLowerCase()));
 $('#arena-count').textContent=matches.length?'Showing '+Math.min(f.limit,matches.length)+' of '+matches.length:'No matching questions. Try another filter.';
 $('#arena-list').innerHTML=matches.slice(0,f.limit).map(q=>{
  const score=arenaScore(q);
  return button('arena-question:'+q.id,`<span class="flex">${q.title}<small>${q.no?previousLabel(q)+' · ':''}${practiceTopics[q.skill]} · ${q.level} · ${arenaTime(q)} min</small></span>
  <span class="small ${score===50?'green':score===null?'muted':'accent'}">${arenaStatus(q)}${score===null?'':' · '+score+'/50'}</span>${ic('chevron-right',16)}`,'linkrow')
 }).join('')+(matches.length>f.limit?' <div class="pad">'+button('arena-more','Show more questions')+'</div>':'')
}

function editingArena(){
 return $('dialog').open&&$('#arena-editor')?.dataset.id
}
function arenaFeedback(q,r,code=''){
 const counts=new Map();
 for(const v of r.verdicts)if(v!=='Passed')counts.set(v,(counts.get(v)||0)+1);
 return `<div class="marks">${r.verdicts.map(v=>`<span title="${v}" class="${v==='Passed'?'pass':'miss'}"></span>`).join('')}</div>
 ${counts.size?`<small>${[...counts].map(([v,n])=>v+' × '+n).join(' · ')}</small>`:''}
 ${debugResult(q,r,code)}`
}
function arenaHistory(q){
 const history=arenaRecord(q)?.history||[];
 return history.length?`<details class="arena-history"><summary>Past submissions · ${history.length}</summary>
 ${[...history].reverse().map(a=>`<details><summary>${questionScore(a.result)}/50 · ${displayAttempt({start:a.submitted})}</summary>
 ${arenaFeedback(q,a.result,a.code)}<pre>${esc(a.code)}</pre>${a.result.note?`<pre>${esc(a.result.note)}</pre>`:''}</details>`).join('')}</details>`:''
}
function openArena(id){
 const q=arenaById.get(id);
 if(!q)return;
 if(state.coding?.current){
  modal('Timed mock active',`<p>Finish this mock before opening an Arena solution.</p>${button('coding','Resume mock','btn primary')}`);return
 }
 if(arenaJob?.id===id){arenaProgress(q);return}
 state.arena??={};
 const rec=state.arena[id]??={draft:{code:cppTemplate,stdin:'',expected:'',note:''},history:[]};
 if(studyPlan[today()].run.some(t=>t.id===id))rec.day=today();
 mockSave();
 const intro=`<div class="between actions" id="arena-editor" data-id="${id}">
 <span class="badge">${typeof arjunLabel==="function"&&arjunLabel(id)?arjunLabel(id)+" · ":""}${q.level} · ${foundationById.get(id)?.name||practiceTopics[q.skill]}</span>${q.no?button('pyq','Previous-year list','chip'):arenaButton()}</div>
 ${q.no?`<small>${previousLabel(q)} · ${q.shift?'TCS 2026 Solutions':'Previous Year Coding Questions'} · Portal test format</small>`:''}
 ${q.no?paperReviewNotice(q):''}
 ${taskTimer(arenaTime(q))}
 ${rec.history.length?`<small>Latest score · ${arenaScore(q)}/50</small>`:''}`;
 const previous=rec.history.at(-1);
 const notes=`${previous&&questionScore(previous.result)<50?`<details class="last-debug"><summary>Debug last submission</summary>
 ${debugResult(q,previous.result,previous.code,previous.code===rec.draft.code)}
 <p>Check your current draft against the second public example. Your grade and custom input stay unchanged.</p>
 ${button('run-example','Run worked example','chip')}</details>`:''}
 <details class="arena-hints"><summary>Hints · 3 steps</summary>
 <p>${esc(q.hints[0])}</p><details><summary>Hint 2 · Approach</summary><p>${esc(q.hints[1])}</p>
 <details><summary>Hint 3 · Try another example</summary><small>Input</small><pre>${esc(q.worked[0])}</pre>
 <small>Expected output</small><pre>${esc(q.worked[1])}</pre></details></details></details>
 <details class="arena-answer"><summary>Reveal C++17 solution</summary>
 <p>${esc(q.hints[1])}</p><small>Time O(${q.time}) · Space O(${q.space}) including input storage</small>
 <pre>${esc(q.solution)}</pre></details>
 ${arenaHistory(q)}
 <details><summary>Practice notes</summary><textarea data-field="note" aria-label="Practice notes" placeholder="Remember this next time…">${esc(rec.draft.note)}</textarea></details>`;
 const actions=`<div class="flow">${button('arena-submit','Submit to 5 hidden tests','btn primary')}
 <small>Pass all five to solve. Graded misses go to your mistake notebook. Arena practice leaves mock readiness unchanged.</small></div>`;
 modal('Coding Practice Arena',codingWorkspace({},intro,notes,actions,{title:q.title,prompt:q.prompt,cases:[q.sample],draft:rec.draft}));
 setupEditor();render()
}
let arenaJob=null;
function arenaProgress(q){
 modal('Grading Arena submission',`<div id="arena-grade" data-id="${q.id}"><h3>${q.title}</h3>
 <p role="status">Preparing the compiler…</p><div class="track"><i style="width:0%"></i></div>
 <small>Keep this page open while grading. Your draft is saved.</small></div>`)
}
async function gradeArena(){
 const id=editingArena();
 if(!id)return;
 if(arenaJob){toast('Another Arena submission is being scored.');return}
 const rec=state.arena[id],q=arenaById.get(id);
 if(!hasAnswer(rec.draft)){toast('Write a solution before submitting.');return}
 const {code,note}=rec.draft;
 const session=arenaJob={id};
 const current=()=>state.arena?.[id]===rec;
 const visible=()=>$('dialog').open&&$('#arena-grade')?.dataset.id===id;
 const progress=(text,i)=>{
  if(!visible())return;
  $('#arena-grade p').textContent=text;$('#arena-grade i').style.width=i*20+'%'
 };
 arenaProgress(q);
 try{
  const result=await gradeQuestion(session,{code},q.tests,progress,current);
  if(!result||!current())return;
  result.note=note;
  if(studyPlan[today()].run.some(t=>t.id===id))rec.day=today();
  rec.history.push({submitted:Date.now(),code,result});
  const saved=mockSave();
  render();
  if(visible()){
   const score=questionScore(result);
   const daily=foundationById.has(id)&&view!=='pyq';
   const next=daily?topicNext(id):q.course?null:q.no?previousNext(q):
    rankArena(topicRanking).find(row=>row.q.id!==id&&arenaScore(row.q)!==50);
   modal('Arena result',`<div class="flow" id="arena-result">
    <div class="between"><h3>${q.title}</h3><h2 class="${score===50?'green':'accent'}">${score}/50</h2></div>
    <p>${score===50?'Solved · All five hidden tests passed.':score/10+' of 5 passed. This attempt is in your mistake notebook.'}</p>
    ${q.no?paperReviewNotice(q):''}
    ${arenaFeedback(q,result,code)}
    ${coachResultButton(id,rec.history.at(-1).submitted)}
    <div class="actions">${button('arena-question:'+id,score===50?'View solution':'Try again','btn primary')+(q.no?button('pyq','Previous-year list','chip'):arenaButton())+notebookButton()}</div>
    ${next?button('arena-question:'+next.q.id,`<span class="flex">Next · ${next.q.no?'PYQ · ':''}${next.q.title}<small>${next.reason} · ${next.q.level}</small></span>${ic('arrow-right',17)}`,'linkrow'):''}
    ${arenaHistory(q)}</div>`)
  }else toast(q.title+' · '+questionScore(result)+'/50');
  if(!saved)toast('Storage unavailable. Export a backup.')
 }catch(error){
  if(visible())modal('Grading interrupted',`<p>${esc(error.message)} Your draft is saved.</p>${button('arena-question:'+id,'Back to editor')}`);
  else toast('Arena grading interrupted. Reopen your draft.')
 }finally{session.worker?.terminate();arenaJob=null}
}
document.addEventListener('click',e=>{
 const [action,id]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(action==='arena')navigate('arena');
 if(action==='arena-question')openArena(id);
 if(action==='arena-submit')gradeArena();
 if(action==='arena-more'){arenaFilters.limit+=20;arenaResults()}
 if(action==='arena-reset'){
  Object.assign(arenaFilters,{search:'',level:'',topic:'',status:'',limit:20});render()
 }
});
document.addEventListener('input',e=>{
 const key=e.target.dataset.arenaFilter;
 if(key){arenaFilters[key]=e.target.value;arenaFilters.limit=20;arenaResults()}
});
