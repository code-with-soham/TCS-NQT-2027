'use strict';
icons.chat='<path d="M21 13a5 5 0 0 1-5 5H9l-6 4V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5z"/><path d="M8 9h8M8 13h5"/>';
const chatStorage='soham.nqt.coach.v1';
let chatWriting=false,chatDay,chatDraft='',chatLog,chatContext;
function coachResultButton(id,stamp){
 return button('coach-result:'+id+'@'+stamp,ic('chat',16)+'Discuss in chat','chip')
}
function coachLoad(){
 const stamp=iso(new Date());
 if(chatDay===stamp)return;
 resetTutor();chatDay=stamp;chatDraft='';chatLog=[];chatContext={};
 try{
  const saved=JSON.parse(localStorage.getItem(chatStorage));
  if(saved?.date===stamp&&Array.isArray(saved.log)){
   chatLog=saved.log.filter(m=>typeof m?.text==='string'&&Array.isArray(m.actions)&&m.actions.every(a=>Array.isArray(a)&&a.length===2&&a.every(v=>typeof v==='string'))).slice(-50);
   if(saved.ctx&&typeof saved.ctx==='object')chatContext=saved.ctx
  }
 }catch{}
}
function coachSave(){
 if(chatLog.length>50)chatLog.splice(0,chatLog.length-50);
 try{localStorage.setItem(chatStorage,JSON.stringify({date:chatDay,log:chatLog,ctx:chatContext}))}
 catch{toast('Chat could not be saved on this device.')}
}
function coachBlocked(){
 return coachReply('A timed attempt is active. Finish it to discuss test cases and solutions. The clock keeps running.',[['Resume attempt','resume']])
}
function coachNext(d,steps){
 const first=steps.find(s=>!s.done);
 if(state.coding?.current)return coachReply('Your timed attempt is still running. Resume it before starting another step.',[['Resume attempt','resume']]);
 if(first)return coachDetail(first,chatContext);
 chatContext.step=null;
 return steps.length?coachReply('All of today’s planned steps are complete. Review your results or finish for the day.',[['Progress','ask:Progress'],['Today’s mistakes','ask:Errors today']]):coachPlan(d,steps,chatContext)
}
function coachDone(s,d,steps,then){
 chatWriting=true;
 try{return coachCheckStep(s,d,steps,then)}finally{chatWriting=false}
}
function coachCheckStep(s,d,steps,then){
 if(!s)return coachReply('Which step did you finish? Ask for the next step or type “Step 3 done” using the number in today’s plan.',[['Today’s plan','ask:Today']]);
 if(s.done){
  const answer=then&&steps[then-1]?coachDetail(steps[then-1],chatContext):coachNext(d,steps);
  return coachReply('Step '+s.num+' is already complete. I left it checked.\n\n'+answer.text,answer.actions)
 }
 if(!s.manual){
  const rule=s.task.kind==='arena'?'Pass all five hidden tests to complete this Arena step.':s.task.kind==='mock'?'Submit both answers in the timed mock to record this step.':'Submit the retry in Smart Revision to record this step.';
  return coachReply(rule+' Chat can’t award a score.',[coachAction(s),['Progress','ask:Progress']])
 }
 if(s.task.kind==='warmup'){set(s.task.task,'warmup',s.task.min);render()}
 else toggle(s.task);
 const updated=studyPlan[today()],fresh=coachSteps(updated);
 const requested=then&&steps[then-1];
 const target=requested&&fresh.find(step=>step.key===requested.key);
 const next=target?coachDetail(target,chatContext):coachNext(updated,fresh);
 chatContext.lastChecked=s.key;
 return coachReply('Checked off '+s.task.title+'. '+coachSummary(fresh)+'\n\n'+next.text,[...next.actions,['Undo check','undo:'+s.key]])
}
function coachAnswer(message){
 const req=coachParse(message),ctx=chatContext,d=studyPlan[today()],steps=coachSteps(d);
 if(/\b(?:pyqs?|previous[- ]year)\b/i.test(message)&&/revis|review|due|improv/i.test(message)){
  const items=paperReviews(),s=paperImprovement(items);
  const first=items.find(x=>!x.mastered);
  return coachReply(`PYQ revision · ${s.due} due, ${s.mastered} mastered. ${first?first.q.title+' · '+dueLabel(first)+'. ':''}${s.reviewed?'First misses to latest scheduled reviews · '+s.before+' → '+s.after+' cases passed out of '+5*s.reviewed+'.':'A missed PYQ returns after 1, 3 and 7 days.'}`,[['Smart PYQ Revision','pyq']])
 }
 if(/\b(?:pyqs?|previous[- ]year)\b/i.test(message)&&/progress|performance|accuracy|results|solved|score/i.test(message)){
  const p=paperStats();
  return coachReply(p.attempted?`PYQs · ${p.solved}/${p.total} solved. ${p.firstPass} on the first try, ${p.recovered} recovered. Latest hidden tests · ${p.passed}/${p.cases} passed (${p.accuracy}%).`:'Submit a previous-year question to start tracking your score.',[['PYQ performance','pyq']])
 }
 const s=req.number!==null?steps[req.number-1]:steps.find(x=>x.key===ctx.step);
 if(localDay()!==today()&&['step','done','next','today','morning','afternoon','evening','coding','pending','aptitude','revision','completed'].includes(req.kind))
  return coachReply('Today is outside the 45-day course. Your saved progress and graded mistakes are still available.',[['Progress','ask:Progress']]);
 if(req.kind==='done')return coachDone(s,d,steps,req.then);
 if(s&&!state.coding?.current&&req.score===null&&req.test===null&&/\b(?:hint|example|help me start|approach)\b/.test(req.text)&&!ctx.attempt&&!ctx.run)return coachStepHelp(s,req.text);
 if(req.kind==='step')return s?coachDetail(s,ctx):coachReply('Today has '+steps.length+' planned steps. Choose a number from today’s list.',[['Today’s plan','ask:Today']]);
 if(req.kind==='next')return coachNext(d,steps);
 if(req.kind==='progress'){
  ctx.attempt=null;ctx.run=null;
  return coachProgress(d,steps,coachAttempts(state))
 }
 if(req.kind==='discuss'||req.kind==='improve'){
  if(state.coding?.current)return coachBlocked();
  const rows=coachAttempts(state);
  const run=latestCoachRun;
  if(run&&localDay(run.stamp)===localDay()&&req.score===null&&!/mock|revision|graded|hidden/.test(req.text)&&
   (/\b(sample|custom|last run|practice run)\b/.test(req.text)||ctx.run===run.stamp||
    !ctx.attempt&&run.stamp>(rows[0]?.submitted||0)&&!/arena|mock|revision|today/.test(req.text))){
   return coachRunReply(run,req.text)
  }
  if(req.kind==='discuss')return coachDiscuss(req,ctx,rows);
  const focused=rows.find(e=>e.key===ctx.attempt);
  if(focused&&!/overall|topics|readiness/.test(req.text))return coachExplain(focused,ctx,ctx.caseNo,'fix');
  const weak=topicRanking.filter(v=>v.rate!==null).slice(0,2);
  const previous=rows.find(e=>e.passed<5);
  const lines=weak.map(r=>r.title+' · '+r.rate+'%'+(r.issue?' · '+r.issue:''));
  const actions=[['Next step','ask:Next step']];
  if(previous)actions.unshift(['Explain last miss','explain:'+previous.key]);
  return coachReply((lines.length?'Lowest recent mock and revision scores\n'+lines.join('\n'):'Take a coding mock to measure your topic accuracy.')+
   (previous?'\n\nReview '+previous.q.title+' first. '+(practiceTips[previous.result.verdicts.find(v=>v!=='Passed')]||'Trace one edge case before retrying.'):'\nRun the sample, then test one boundary before submitting.'),actions)
 }
 if(req.kind==='help')return coachReply('I can guide today’s steps, check off practice, show progress and discuss saved coding results. Try “Step 2”, “What’s in the afternoon?” or “Why did only 4/5 pass?”',[['Today’s steps','ask:Today'],['My errors','ask:My errors']]);
 return coachPlan(d,steps,ctx,req.kind)
}

function coachButton([label,action],primary=false){
 return `<button class="chip${primary?' coach-primary':''}" data-coach="${esc(action)}">${esc(label)}</button>`
}
function coachBubble(m){
 const user=m.user===true;
 return `<div class="coach-turn${user?' from-user':''}">
 ${user?'':`<span class="coach-mark">${ic('chat',17)}</span>`}
 <div class="coach-bubble"><div>${m.ai?'<small>'+(m.ai==='gemini'?'Gemini':m.ai==='cloud'?'Previous cloud reply':'On-device AI')+'</small>'+tutorMarkup(m.text):esc(m.text)}</div>${m.file?'<small>C++ · '+esc(m.file)+'</small>':''}${m.actions.length?`<div class="actions">${m.actions.map((a,i)=>coachButton(a,i===0)).join('')}</div>`:''}</div></div>`
}
const coachSignature=steps=>steps.map(s=>s.key+Number(s.done)).join('|');
function coachPage(){
 coachLoad();
 const d=studyPlan[today()],steps=coachSteps(d);
 const welcome=coachReply('Ask “What’s next?” or “Why did only 4/5 pass?”');
 const signature=coachSignature(steps);
 if(!chatLog.length){
  const reply=coachAnswer('Today');
  chatLog.push(reply)
 }else if(chatContext.plan!==signature&&!chatWriting){
  const next=steps.find(s=>!s.done);
  chatContext.step=next?.key||null;
  chatLog.push(coachReply('Your plan has updated. '+coachSummary(steps)+(next?'\nNext up · '+coachLine(next):''),next?[['Guide step '+next.num,'step:'+next.key],coachAction(next)]:[['Progress','ask:Progress']]))
 }
 if(chatContext.plan!==signature){chatContext.plan=signature;coachSave()}
 const prompts=['Today','Next step','Afternoon','Coding','Progress','My errors'];
 const summary=localDay()===today()?coachSummary(steps):'Outside the course dates';
 return `<section class="coach-shell card" aria-label="Study chat">
 <div class="coach-head between"><div class="row"><button class="icon" data-coach="today" title="Back to dashboard" aria-label="Back to dashboard">${ic('chevron-left',24)}</button>
 <div><h1>Study chat</h1><small>${fmt(new Date(),false)} · ${summary}</small></div></div>
 <div class="row coach-tools">${hosted?cloudSync.menu():''}${icon('theme',state.theme==='dark'?'sun':'moon','Switch theme')}${coachButton(['Clear','clear'])}</div></div>
 <div id="coach-log" role="log" aria-label="Today’s conversation" aria-live="polite" tabindex="0">
 ${coachBubble(welcome)}${chatLog.map(coachBubble).join('')}${tutorJob?'<div class="tutor-wait" role="status">'+(tutorMode==='cloud'?'Waiting for Gemini…':'Preparing on-device reply…')+'</div>':''}</div>
 <div class="coach-compose"><div class="coach-prompts">${prompts.map(label=>coachButton([label,'ask:'+label])).join('')}</div>
 ${tutorControls()}
 <form id="coach-form"><textarea rows="1" id="coach-input" aria-label="Ask about your studies" placeholder="${tutorMode&&!state.coding?.current?'Ask a question or paste C++…':'Ask or type “Step 3 done”'}" autocomplete="off" maxlength="12000" ${tutorJob?'disabled':''}>${esc(chatDraft)}</textarea>
 <button class="btn primary" aria-label="Send message" type="submit" ${tutorJob?'disabled':''}>${ic('arrow-right',20)}</button></form>
 <small>${tutorMode==='cloud'?'Gemini · Messages, progress and attachments shared with Google':tutorMode?'On-device AI · Check suggestions in the compiler':'Today’s chat stays in this browser'} · Shift + Enter for a new line</small></div></section>`
}
function mountCoach(){
 const log=$('#coach-log'),input=$('#coach-input');
 const last=log.lastElementChild;
 log.scrollTop=last&&last.offsetHeight>log.clientHeight?last.offsetTop-log.offsetTop-12:log.scrollHeight;
 const fit=()=>{input.style.height='auto';input.style.height=input.scrollHeight+2+'px'};
 fit();input.oninput=()=>{chatDraft=input.value;fit()};
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
   e.preventDefault();$('#coach-form').requestSubmit()
  }
 };
 $('#coach-form').onsubmit=e=>{
  e.preventDefault();
  const value=input.value.trim();if(!value)return;
  if(tutorJob)return;
  coachLoad();chatDraft='';
  if(tutorMode&&coachParse(value).kind!=='done'){
   if(state.coding?.current){chatDraft=value;coachSend('',coachBlocked());return}
   askTutor(value);return
  }
  coachSend(value);$('#coach-input').focus({preventScroll:true})
 }
}
function coachSend(message,reply){
 coachLoad();
 if(message)chatLog.push({user:true,text:message,actions:[]});
 const response=reply||coachAnswer(message);
 chatLog.push(response);
 chatContext.plan=coachSignature(coachSteps(studyPlan[today()]));
 coachSave();
 if(view!=='coach')navigate('coach');
 else{
  if($('dialog').open)$('dialog').close();
  $('main .coach-shell').outerHTML=coachPage();
  mountCoach()
 }
}
function coachDiscussKey(key,mode){
 if(state.coding?.current)return coachSend('',coachBlocked());
 if(tutorFile?.key!==key)resetTutor(tutorMode);
 const row=coachAttempts(state).find(e=>e.key===key);
 if(!row)return coachSend('',coachReply('That result is no longer in your saved history. Ask for your latest results.'));
 const caseNo=chatContext.attempt===key&&mode==='fix'?chatContext.caseNo:null;
 coachSend(mode==='example'?'Show a public example':mode==='fix'?'How do I fix this?':'Explain '+row.q.title,coachExplain(row,chatContext,caseNo,mode))
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act;
 if(action==='coach'){navigate('coach');return}
 if(action==='coach-run'&&latestCoachRun){
  coachLoad();resetTutor(tutorMode);coachSend('Explain this run',coachRunReply(latestCoachRun,''));return
 }
 if(action?.startsWith('coach-result:')){
  coachLoad();coachDiscussKey(action.slice('coach-result:'.length),'why');return
 }
 const control=e.target.closest('[data-coach]');
 if(!control||view!=='coach')return;
 if(chatDay!==iso(new Date())){refreshCalendar();render();return}
 const [cmd,value]=control.dataset.coach.split(':');
 const d=studyPlan[today()],steps=coachSteps(d),s=steps.find(x=>x.key===value);
 if(tutorControl(cmd))return;
 if(cmd==='ask')return coachSend(value);
 if(cmd==='clear'){
  if(confirm('Clear today’s chat on this device? Your study results and drafts will stay saved.')){
   resetTutor();chatLog=[];chatContext={};chatDraft='';render()
  }
  return
 }
 if(cmd==='today')return navigate('today');
 if(cmd==='pyq')return navigate('pyq');
 if(cmd==='notebook')return showNotebook();
 if(cmd==='resume')return state.coding?.current?openCoding():coachSend('Next step');
 if(cmd==='practice'){
  const task=get(value);
  if(task?.type===0)return openTask(task)
 }
 if(cmd==='latest'){
  const row=coachAttempts(state).find(x=>x.id===value);
  if(row)return coachDiscussKey(row.key,'why')
 }
 if(['explain','fix','example'].includes(cmd))return coachDiscussKey(value,cmd);
 if(cmd==='retry'){
  if(state.coding?.current)return coachSend('',coachBlocked());
  if(arenaById.has(value))return openArena(value);
  if(revisionItems().some(x=>x.id===value))return retryEditor(value)
 }
 if(!s||localDay()!==today())return coachSend('',coachReply('Your steps have changed. Check the current list before continuing.',[['Today’s steps','ask:Today']]));
 if(cmd==='open'){chatContext.step=s.key;chatContext.attempt=null;chatContext.run=null;coachSave();openPlanStep(d,s.task)}
 if(cmd==='step')coachSend('Guide step '+s.num,coachDetail(s,chatContext));
 if(cmd==='done')coachSend('Step '+s.num+' done',coachDone(s,d,steps));
 if(cmd==='undo'&&(!s.done||!s.manual||value!==chatContext.lastChecked))return coachSend('',coachReply('That check is no longer the latest change. Open the dashboard to review the checklist.',[['Dashboard','today']]));
 if(cmd==='undo'){
  chatWriting=true;
  try{
   if(s.task.kind==='warmup'){delete data(s.task.task).warmup;save();render()}
   else toggle(s.task)
  }finally{chatWriting=false}
  chatContext.lastChecked=null;
  coachSend('Undo check',coachReply('Reopened '+s.task.title+'.',[['Today’s steps','ask:Today']]))
 }
});

// Public practice runs are kept in memory only. Store bounded summaries,
// never custom input, program output, source text or the hidden judge data.
let latestCoachRun=null;
function coachCaptureRun(run,message){
 if(state.coding?.current||!run.feedback?.length)return;
 const q=run.question;
 const action=q?'retry:'+q.id:'practice:'+active?.id;
 const title=q?.title||active?.title;
 if(!title)return;
 latestCoachRun={stamp:Date.now(),title,action,message,feedback:run.feedback,
  hint:q?.advice||q?.hints?.[0]||(!q&&active?.type===0?problemFor(active).hint:'')};
 $('#results').insertAdjacentHTML('beforeend',button('coach-run',ic('chat',16)+'Discuss this run','chip'))
}
function coachRunReply(run,text){
 if(state.coding?.current)return coachBlocked();
 chatContext.run=run.stamp;chatContext.attempt=null;
 const lines=[run.title+' · '+run.message];
 for(const issue of run.feedback){
  if(issue.compile){
   const {title,why,fix,line}=issue.compile;
   lines.push('\n'+title+(line?' · Line '+line:''),why,fix)
  }else{
   const [title,why,fix]=debugGuide[issue.kind];
   lines.push('\n'+issue.label+' · '+title,why,fix);
   if(issue.location)lines.push(issue.location);
   if(issue.clue)lines.push('Check line '+issue.clue.line+' · '+issue.clue.tip)
  }
 }
 if(run.hint)lines.push('\nProblem hint · '+run.hint);
 if(/how|fix|example/.test(text))lines.push('\nChange one condition at a time. In Custom input, try the smallest valid input and enter your hand-calculated answer as Expected output. Then rerun the tests.');
 return coachReply(lines.join('\n'),[['Return to editor',run.action],['How to fix','ask:How do I fix this run?']])
}
