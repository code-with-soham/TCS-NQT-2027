'use strict';

const mockDuration=90*60*1000;
const verdicts=['Passed','Wrong answer','Output format','Runtime error','Time limit','Compile error','Unanswered','Output limit'];
let grading=null;
function validCoding(c){
 if(c===undefined)return true;
 const record=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 const draft=d=>record(d)&&['code','stdin','expected','note'].every(k=>typeof d[k]==='string');
 const result=r=>record(r)&&Array.isArray(r.verdicts)&&r.verdicts.length===5&&r.verdicts.every(v=>verdicts.includes(v))&&
  validDebug(r)&&typeof r.diagnostic==='string'&&typeof r.note==='string'&&typeof r.reviewed==='boolean';
 const attempt=(a,finished)=>record(a)&&validSelection(a)&&(a.fullExam===undefined||validFullExam(a))&&[0,1].includes(a.index)&&
  Number.isSafeInteger(a.start)&&a.start>0&&a.start<8640000000000000-mockDuration&&Number.isSafeInteger(a.submitted)&&
  (a.submitted===0?!finished&&a.results?.length===0:a.submitted>=a.start&&a.submitted<=a.start+mockDuration)&&
  Array.isArray(a.drafts)&&a.drafts.length===2&&a.drafts.every(draft)&&Array.isArray(a.results)&&a.results.length<=2&&
  (!finished||a.results.length===2)&&a.results.every(result);
 return record(c)&&(c.current===null||attempt(c.current,false))&&Array.isArray(c.history)&&c.history.every(a=>attempt(a,true))&&validRevisions(c,draft,result)
}
function mockSave(){
 if(!save()){toast('Storage full or unavailable. Export a backup before closing.');return false}
 return true
}
function editingMock(){
 return $('dialog').open&&$('#exam-switch')?state.coding?.current:null
}
function mockExpired(a){return Date.now()>=a.start+mockDuration}
function examTime(a){
 if(a.fullExam&&inObjective(a))return objectiveClock(a);
 const left=Math.max(0,Math.min(5400,Math.ceil((a.start+mockDuration-Date.now())/1000)));
 return pad(Math.floor(left/60))+':'+pad(left%60)
}
function mockBanner(){
 const a=state.coding.current;
 return `<div class="mock-banner between"><b class="row">${ic('timer')}${a.fullExam?'Exam · '+(a.fullExam.section+1)+'/5':a.mode==='pyq'?'PYQ mock':a.mode==='adaptive'?'Adaptive mock':'Coding mock'} <span data-exam-clock>${a.submitted?'Submitted':examTime(a)}</span></b>${button('coding',a.submitted?'View grading':'Resume mock','chip')}</div>`
}
function mockTick(){
 const a=state.coding?.current;if(!a||a.submitted)return;
 if(a.fullExam&&inObjective(a)){objectiveTick(a);return}
 if(mockExpired(a)){submitCoding();return}
 $$('[data-exam-clock]').forEach(el=>{
  el.textContent=examTime(a);
  el.classList.toggle('bad',a.start+mockDuration-Date.now()<=300000)
 })
}
function resumeCoding(){
 resumeRevisions();
 const a=state.coding?.current;
 if(a)openCoding()
}
function questionScore(r){return r.verdicts.filter(v=>v==='Passed').length*10}
function examScore(a){return a.results.reduce((n,r)=>n+questionScore(r),0)}
function displayAttempt(a){
 return new Date(a.fullExam?.started??a.start).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
}
function codingHistory(){
 const list=(state.coding?.history||[]).map((a,i)=>({a,i})).filter(({a})=>a.mode!=='pyq');
 if(!list.length)return '<p>Completed attempts and mistakes will appear here.</p>';
 return `<div class="attempts">${list.map(({a,i})=>{
  const pending=a.results.filter(r=>questionScore(r)<50&&!r.reviewed).length;
  return button('attempt-review:'+i,`<span class="flex">${attemptLabel(a)} · ${examScore(a)}/100<small>${a.mode==='adaptive'?a.ids.map(id=>revisionQuestion(id).level).join(' + ')+' · ':''}${displayAttempt(a)} · ${pending?pending+' to review':examScore(a)===100?'All passed':'Reviewed'}</small></span>${ic('chevron-right')}`,'linkrow')
 }).join('')}</div>`
}
function openCoding(adaptive=false){
 const c=state.coding??={current:null,history:[]};
 if(c.current){
  if(c.current.fullExam&&inObjective(c.current))return objectiveTick(c.current,true);
  if(c.current.submitted||mockExpired(c.current)){submitCoding(true);return}
  showQuestion(c.current.index);return
 }
 const next=papers.findIndex((_,i)=>!c.history.some(a=>a.paper===i));
 const pick=next<0?(c.history.find(a=>papers[a.paper]).paper+1)%papers.length:next;
 const selection=adaptive?adaptiveSelection(c):null;
 modal('Coding mock',`<div class="mock-intro flow">
  <div class="actions"><span class="badge">C++17</span><b>2 questions</b><span class="muted">·</span><b>90 minutes</b></div>
  <div class="mock-mode row" role="group" aria-label="Mock mode">
   <button class="choice flex" data-act="coding" aria-pressed="${!adaptive}">Fixed paper</button>
   <button class="choice flex" data-act="adaptive" aria-pressed="${adaptive}">${ic('target',16)}Adaptive</button>
  </div>
  ${button('pyq-mock','Adaptive PYQ mock · Previous-year questions','btn')}
  ${adaptive?adaptivePreview(selection):'<p>Choose a fixed paper or switch to Adaptive for two questions matched to your topic scores.</p>'}
  <div class="note flow"><b>Practice score · 100 points</b>
  <p>Each question has 5 hidden cases worth 10 points each. Samples are unscored. A blank or uncompilable answer earns zero for that question.</p></div>
  <p>The clock continues when you close the editor. At zero, both drafts lock. If the page is closed, grading starts when you return.</p>
  ${adaptive?'':`<label>Choose a paper<select id="paper">${papers.map((_,i)=>{
   const taken=c.history.filter(a=>a.paper===i).length;
   return `<option value="${i}" ${i===pick?'selected':''}>Paper ${pad(i+1)} · ${taken?taken+' previous attempt'+(taken===1?'':'s'):'New'}</option>`
  }).join('')}</select></label>`}
  ${button(adaptive?'begin-adaptive':'begin-exam',ic('play',16)+(adaptive?'Start adaptive mock':'Start 90-minute mock'),'btn primary')}
  <div class="between"><h3>Attempts & mistakes</h3>${button('smart','Smart revision','chip')}</div>${codingHistory()}</div>`);
 if(adaptive)$('#panel [data-act="begin-adaptive"]').onclick=()=>{
  // A pending revision may finish while the preview is open.
  const updated=adaptiveSelection(c);
  if(JSON.stringify(updated)!==JSON.stringify(selection)){
   openCoding(true);toast('New scores arrived. Check your updated topics before starting.');return
  }
  startCoding(selection)
 }
}
function startCoding(selection,form=0){
 if(state.coding.current)return openCoding();
 state.coding.current={...selection,index:0,start:Date.now(),submitted:0,
  drafts:Array.from({length:2},()=>({code:cppTemplate,stdin:'',expected:'',note:''})),results:[]};
 const a=state.coding.current;
 if(form)a.fullExam=newExam(a.start,form);
 if(!mockSave()){state.coding.current=null;return}
 render();if(form)showObjective(a);else showQuestion(0)
}
function saveMockDraft(a,key,value){
 if(a.submitted||mockExpired(a)){submitCoding();return}
 a.drafts[a.index][key]=value;mockSave()
}
function showQuestion(i){
 const a=state.coding.current;
 if(a.fullExam&&inObjective(a))return objectiveTick(a,true);
 if(a.submitted||mockExpired(a)){submitCoding(true);return}
 a.index=i;mockSave();
 const q=mockQuestion(a,i);
 const nav=`<div class="actions" id="exam-switch">${a.drafts.map((d,j)=>
  button('exam-question:'+j,'Question '+(j+1)+(hasAnswer(d)?ic('pencil',13):''),'chip'+(i===j?' active':''))).join('')}</div>`;
 const notes=`<details><summary>Scratch notes</summary><textarea aria-label="Scratch notes" data-field="note" placeholder="Keep track of a tricky case or a mistake…">${esc(a.drafts[i].note)}</textarea></details>`;
 const actions=`<div class="note"><b>50 points · 5 hidden tests</b><p>Only the sample and your custom input are available before submission.</p></div>
 <div class="actions">${button('exam-question:'+(1-i),i?'Previous question':'Next question')+button('submit-exam','Submit both','btn primary')}</div>
 <small>Both drafts save automatically. Closing this window keeps the clock running.</small>`;
 const draft=a.drafts[i];
 modal(a.fullExam?(a.fullExam.form===1?'Original':'P'+pad(a.fullExam.form-1))+' · Coding 5/5':a.mode==='pyq'?'Adaptive PYQ mock':a.mode==='adaptive'?'Adaptive mock':'Coding mock · '+pad(a.paper+1),codingWorkspace({},nav+questionLevel(a,i),notes,actions,{title:q.title,prompt:q.prompt,cases:[q.sample],draft}));
 $('#dlgTitle').insertAdjacentHTML('afterend',`<b class="exam-clock row">${ic('timer',17)}<span data-exam-clock>${examTime(a)}</span></b>`);
 setupEditor()
}
function hasAnswer(d){return d.code.trim()!==''&&d.code.trim()!==cppTemplate.trim()}
function confirmCoding(){
 const a=editingMock();if(!a)return;
 const blank=a.drafts.flatMap((d,i)=>hasAnswer(d)?[]:[i+1]);
 const message=blank.length?'Unanswered questions ('+blank.join(', ')+') earn zero. ':'';
 if(confirm(message+'Submit both answers now? They will lock and the hidden tests will run.'))submitCoding(true)
}
function gradingPanel(){
 modal('Scoring your mock',`<div id="grading" class="flow"><h3>Both answers locked</h3>
 <p id="grade-step">Preparing the local compiler…</p>
 <div class="track"><i id="grade-bar" style="width:0"></i></div>
 <small>You can close this window. If you reload, scoring resumes from your saved answers.</small></div>`)
}
function gradeStep(text,step){
 if(!$('#grading'))return;
 $('#grade-step').textContent=text;$('#grade-bar').style.width=step*10+'%'
}
function submitCoding(show=false){
 const a=state.coding?.current;if(!a)return;
 if(a.fullExam&&inObjective(a))return objectiveTick(a,show);
 const visible=show||!!editingMock()||!$('dialog').open;
 if(!a.submitted){
  a.submitted=Math.max(a.start,Math.min(Date.now(),a.start+mockDuration));
  mockSave();render()
 }
 if(visible)gradingPanel();
 if(grading===a)return;
 grading=a;
 scoreAttempt(a).catch(err=>{
  if(state.coding?.current!==a)return;
  if($('#grading')&&$('dialog').open)modal('Grading interrupted',`<p>Your answers are locked. ${esc(err.message)}</p>${button('coding','Retry grading','btn primary')}`);
  else toast('Open Coding mock to retry grading.')
 }).finally(()=>{if(grading===a)grading=null})
}

// The grader never forwards hidden stdin, expected answers or program output to the UI.
function gradeBatch(worker,source,tests,offset,onCase){
 return new Promise((resolve,reject)=>{
  const marks=[],causes=new Set(),caseCauses=[];let alarm;
  function finish(extra={}){
   clearTimeout(alarm);worker.onmessage=worker.onerror=null;
   resolve({marks,causes:[...causes],caseCauses,...extra})
  }
  function fail(){clearTimeout(alarm);reject(Error('The compiler did not respond. Close unused tabs and retry.'))}
  function timeout(fn,ms){clearTimeout(alarm);alarm=setTimeout(fn,ms)}
  timeout(fail,60000);
  worker.onerror=fail;
  worker.onmessage=({data:m})=>{
   const index=offset+m.index;
   switch(m.stage){
    case 'error':fail();break;
    case 'diagnostics':finish({diagnostic:m.message.slice(0,2000)});break;
    case 'run':
     onCase(index);
     timeout(()=>{marks.push('Time limit');caseCauses.push('timeout');causes.add('timeout');finish({restart:true})},3000);break;
    case 'result':{
     timeout(fail,10000);
     const kind=m.error?runtimeCause(m.error):compareOutput(tests[index][1],m.output)?.kind;
     caseCauses.push(kind||null);
     if(kind)causes.add(kind);
     marks.push(m.error?(kind==='outputLimit'?'Output limit':'Runtime error'):
       !kind?'Passed':kind==='format'?'Output format':'Wrong answer');
     break
    }
    case 'done':finish();break
   }
  };
  worker.postMessage({source,inputs:tests.slice(offset).map(([s])=>(typeof s==='function'?s():s)+'\n')})
 })
}
// Both the exam and untimed retries use the same tests, scoring and limits.
async function gradeQuestion(session,d,tests,progress,isCurrent){
 const r={verdicts:[],diagnostic:'',note:'',reviewed:false};
 if(!hasAnswer(d))r.verdicts=tests.map(()=>'Unanswered');
 while(r.verdicts.length<tests.length){
  if(!isCurrent())return null;
  progress('Compiling C++17…',r.verdicts.length);
  await loadCompiler();
  session.worker??=compilerWorker();
  const batch=await gradeBatch(session.worker,d.code,tests,r.verdicts.length,
   index=>progress(`Checking hidden case ${index+1} of ${tests.length}`,index));
  if(batch.diagnostic){
   r.diagnostic=batch.diagnostic;delete r.caseCauses;r.verdicts=tests.map(()=>'Compile error')
  }else{
   if(!batch.marks.length)throw Error('No results returned.');
   (r.caseCauses??=[]).push(...batch.caseCauses);
   if(batch.causes.length)r.causes=[...new Set([...(r.causes||[]),...batch.causes])];
   r.verdicts.push(...batch.marks)
  }
  if(batch.restart){session.worker.terminate();session.worker=null}
 }
 return r
}
async function scoreAttempt(a){
 const session={};
 try{
  for(let i=a.results.length;i<2;i++){
   const r=await gradeQuestion(session,a.drafts[i],mockQuestion(a,i).tests,
    (message,step)=>gradeStep(`Question ${i+1} · ${message}`,5*i+step),()=>state.coding?.current===a);
   if(!r||state.coding?.current!==a)return;
   a.results.push(r);mockSave()
  }
  if(state.coding?.current!==a)return;
  state.coding.history.unshift(a);state.coding.current=null;
  if(a.fullExam)recordExamDay(a);
  const saved=mockSave();render();
  if($('#grading')&&$('dialog').open)reviewAttempt(0);
  else if(a.fullExam)toast(`Exam complete · ${fullStats(a).percent}% · See Progress`);
  else toast(`Mock complete · ${examScore(a)}/100 · See Progress`);
  if(!saved)toast('Storage unavailable. Export your results from Settings.')
 }finally{session.worker?.terminate()}
}

function mistakeReport(q,r,code=''){
 const points=questionScore(r);
 if(points===50)return '<p class="green">All five hidden cases passed.</p>';
 if(r.diagnostic)return debugResult(q,r,code);
 if(r.verdicts[0]==='Unanswered')return '<p>Unanswered. Try the sample first and leave time for both questions.</p>';
 return debugResult(q,r,code)+r.verdicts.map((v,j)=>v==='Passed'?'':`<div class="mistake"><b class="bad">Case ${j+1} · ${v}</b>${v==='Wrong answer'&&q.tests[j][2]?'<p>'+esc(q.tests[j][2])+'</p>':''}</div>`).join('')
}
function reviewAttempt(i,codeOnly=false){
 const a=state.coding.history[i];
 if(a.fullExam&&!codeOnly)return fullReport(a,i);
 const seconds=Math.floor((a.submitted-a.start)/1000);
 const expired=a.submitted===a.start+mockDuration;
 modal(attemptLabel(a)+' · Review',`<div class="exam-summary between">
 <div><small>${displayAttempt(a)}</small><h3>${expired?'Time expired':'Submitted'} · ${Math.floor(seconds/60)}m ${seconds%60}s</h3></div>
 <strong class="accent">${examScore(a)}<small> / 100</small></strong></div>
 ${a.fullExam?button('attempt-review:'+i,'Back to exam report','chip'):''}
 ${a.mode==='pyq'?button('pyq','PYQ results & revision','chip'):readinessLink()+notebookButton()}
 ${a.results.map((r,j)=>{
  const q=mockQuestion(a,j),d=a.drafts[j],score=questionScore(r);
  return `<section class="review-question flow">
   <div class="between"><h3>${j+1}. ${esc(q.title)}</h3><b>${score}/50</b></div>
   ${questionLevel(a,j)}
   <div class="marks" aria-label="${score/10} of 5 tests passed">${r.verdicts.map(v=>`<span title="${v}" class="${v==='Passed'?'pass':'miss'}"></span>`).join('')}</div>
   ${mistakeReport(q,r,d.code)}
   ${coachResultButton(q.id,a.submitted)}
   <details><summary>Question & submitted code</summary><div>${esc(q.prompt)}</div><pre>${esc(d.code)}</pre>
   ${d.note?`<small>Scratch notes</small><pre>${esc(d.note)}</pre>`:''}</details>
   <label>Review notes<textarea data-mistake="${i}:${j}" placeholder="What went wrong? How will you catch it next time?">${esc(r.note)}</textarea></label>
   ${score<50?`<div class="actions between"><label class="row"><input type="checkbox" data-reviewed="${i}:${j}" ${r.reviewed?'checked':''}>Mistakes reviewed</label>${button((a.mode==='pyq'?'arena-question:':'retry-question:')+questionId(a,j),ic('rotate-ccw',15)+'Retry question','chip')}</div>`:''}
  </section>`
 }).join('')}
 <div class="actions">${a.mode==='pyq'?button('pyq-mock','Next PYQ mock','btn primary'):button('coding','All attempts')+button('topic-analysis','Weak topics')+(a.fullExam?button('simulator','Full exam papers','btn primary'):a.mode==='adaptive'?button('adaptive','Next adaptive mock','btn primary'):button('retake:'+a.paper,'Retake paper','btn primary'))}</div>`);
 // Another attempt may finish in the background and shift history indices.
 $$('.review-question').forEach((section,j)=>{
  section.addEventListener('input',e=>{
   const el=e.target,r=a.results[j];
   if(el.dataset.reviewed)r.reviewed=el.checked;
   else if(el.dataset.mistake)r.note=el.value;
   else return;
   mockSave();if(el.dataset.reviewed&&view==='progress')render()
  })
 })
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [action,value]=el.dataset.act.split(':');
 switch(action){
  case 'coding':openCoding();break;
  case 'adaptive':openCoding(true);break;
  case 'pyq-mock':openPaperMock();break;
  case 'begin-exam':startCoding({paper:Number($('#paper').value)});break;
  case 'exam-question':showQuestion(Number(value));break;
  case 'submit-exam':confirmCoding();break;
  case 'attempt-review':reviewAttempt(Number(value));break;
  case 'retake':if(confirm('Start a fresh 90-minute attempt? This result will stay in your history.'))startCoding({paper:Number(value)});break
 }
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mockTick()});

