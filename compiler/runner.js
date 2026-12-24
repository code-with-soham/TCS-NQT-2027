'use strict';
const cppTemplate=`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read input and solve here.

    return 0;
}`;

function codingWorkspace(t,intro,notes,actions,exam=null){
 const {prompt,cases,hint}=exam||problemFor(t);
 const [sample,output]=cases[0],draft=exam?exam.draft:data(t);
 const refs=t.key?source(books[t.key][0],t.page,'PDF · Q'+t.question)+(t.sol?source(books[t.key][1],t.sol,'Solution'):''):'';
 return `<div class="workbench">
 <section class="flow prompt" id="problem-pane" aria-label="Problem and submission" tabindex="0">
 ${intro}
 <div class="flow question"><h3>${exam?esc(exam.title):t.key?'Practice variant':'Problem'}</h3>
 <div class="problem-statement">${esc(prompt)}</div>
 <details class="sample-case" open><summary>Sample test case</summary>
 <div class="split"><div><small>Input</small><pre>${esc(sample)}</pre></div><div><small>Expected output</small><pre>${esc(output)}</pre></div></div></details></div>
 ${hint?`<details><summary>Hint</summary>${esc(hint)}</details>`:''}
 ${exam?notes:`<details><summary>Resources & notes</summary>
 <div class="flow">${t.key?'<p>Use the input and output format shown above for these tests. The original PDF may use a different format.</p>':''}
 <div class="actions">${refs+source('How to take Input',0,'Input guide')+source('C++ STL',0,'STL')}</div>${notes}</div></details>`}
 ${actions}</section>
 <div class="pane-divider" tabindex="0" role="separator" aria-label="Resize problem sidebar" aria-orientation="vertical" aria-controls="problem-pane" aria-valuemin="24" aria-valuemax="48" aria-valuenow="34" title="Drag or use arrow keys to resize"></div>
 <section class="lab" aria-label="C++ editor">
 <div class="editor-tools between">
 <div class="row"><button class="chip sidebar-toggle" aria-controls="problem-pane" aria-expanded="true">${ic('chevron-left',16)}Hide problem</button>
 <h3 class="label">${ic('code-xml',19)}C++17</h3></div>
 <div class="row"><small id="draft-status">Local draft</small>
 <div class="editor-jumps" role="group" aria-label="Scroll code">
 ${icon('code-start','chevron-down','Scroll to first line')+icon('code-end','chevron-down','Scroll to last line')}
 </div>${icon('download','download','Download .cpp')}
 <button class="chip focus-toggle" aria-pressed="false" title="Expand editor">${ic('code-xml',16)}Expand</button></div></div>
 <div class="editor"><pre id="lines" aria-hidden="true"></pre><textarea aria-label="C++17 source code" id="cpp-source" data-field="code" class="code" wrap="off" spellcheck="false" autocorrect="off" autocapitalize="off">${esc(draft.code??cppTemplate)}</textarea></div>
 <div class="run-actions">
 <div class="actions">
 ${button('run-all',ic('play',16)+(exam?'Run sample':'Run tests ('+cases.length+')'),'btn primary','Run tests (Ctrl + Enter)')}
 ${button('run-input',ic('square-terminal',16)+'Run custom','btn','Run custom input (Ctrl + Shift + Enter)')}
 <button class="btn" data-act="stop" hidden>${ic('circle-stop',16)}Stop</button>
 </div>
 <div class="case-tabs">
 <button class="chip" aria-controls="custom-case" aria-expanded="false">Custom input ${ic('chevron-down',15)}</button>
 <button class="chip" aria-controls="test-results" aria-expanded="false">Test results ${ic('chevron-down',15)}</button>
 </div></div>
 <div class="test-drawer" aria-label="Tests and output" role="region" tabindex="0" hidden>
 <div class="split io" id="custom-case" hidden>
 <label>Custom input<textarea data-field="stdin" spellcheck="false" placeholder="Standard input">${esc(draft.stdin??sample)}</textarea></label>
 <label>Expected output <textarea data-field="expected" spellcheck="false" placeholder="Optional">${esc(draft.expected??'')}</textarea></label>
 </div>
 <div class="console" id="test-results" hidden aria-label="Test output"><div id="status" role="status">Ready · Ctrl + Enter to run ${exam?'sample':'tests'}</div><div id="results"></div>
 <small>Clang runs locally. Each case gets 3 seconds and 64 KiB of output. C++ exceptions and threads are unavailable.</small></div>
 </div>
 </section></div>`
}

// Keep layout preferences on this device. No changes to the draft or clock.
function setupWorkspace(editor){
 const bench=editor.closest('.workbench'),dialog=bench.closest('dialog');
 const divider=bench.querySelector('.pane-divider'),sidebar=bench.querySelector('.sidebar-toggle');
 const expand=bench.querySelector('.focus-toggle'),head=dialog.querySelector('.dialoghead');
 const narrow=matchMedia('(max-width:850px)');
 const lab=bench.querySelector('.lab'),tabs=bench.querySelectorAll('.case-tabs button'),drawer=bench.querySelector('.test-drawer');
 head.insertAdjacentHTML('afterend',`<div class="mobile-panes" role="group" aria-label="Coding workspace">
 <button aria-controls="problem-pane" aria-pressed="true">${ic('book-open',16)}Problem & submit</button>
 <button aria-controls="cpp-source" aria-pressed="false">${ic('code-xml',16)}Code</button></div>`);
 const [problem,code]=dialog.querySelectorAll('.mobile-panes button');
 for(const jump of bench.querySelectorAll('.editor-jumps button')){
  jump.onclick=()=>{
   editor.scrollTop=jump.dataset.act==='code-start'?0:editor.scrollHeight;
   editor.scrollLeft=0
  }
 }
 function mobileEditor(on){
  bench.classList.toggle('mobile-code',on);
  problem.setAttribute('aria-pressed',!on);
  code.setAttribute('aria-pressed',on);
  if(narrow.matches)dialog.scrollTop=0
 }
 problem.onclick=()=>mobileEditor(false);
 code.onclick=()=>mobileEditor(true);
 function toggleSidebar(hide){
  bench.classList.toggle('hide-problem',hide);
  sidebar.setAttribute('aria-expanded',!hide);
  sidebar.innerHTML=ic(hide?'chevron-right':'chevron-left',16)+(hide?'Show problem':'Hide problem')
 }
 sidebar.onclick=()=>toggleSidebar(!bench.classList.contains('hide-problem'));
 let previousPanel='';
 function setExpanded(on){
  bench.classList.toggle('expanded',on);
  expand.setAttribute('aria-pressed',on);
  expand.title=on?'Restore workspace':'Expand editor';
  expand.innerHTML=ic(on?'rotate-ccw':'code-xml',16)+(on?'Restore':'Expand');
  if(on){
   previousPanel=drawer.dataset.open||'';
   displayPanel('')
  }else if(!drawer.dataset.open)displayPanel(previousPanel);
  editor.focus({preventScroll:true})
 }
 expand.onclick=()=>setExpanded(!bench.classList.contains('expanded'));
 function displayPanel(id){
  const oldHeight=editor.clientHeight;
  const oldTop=editor.scrollTop;
  drawer.dataset.open=id;
  drawer.hidden=!id;
  for(const tab of tabs){
   const panel=document.getElementById(tab.getAttribute('aria-controls'));
   panel.hidden=panel.id!==id;
   tab.setAttribute('aria-expanded',!panel.hidden)
  }
  drawer.scrollTop=0;
  // Opening a panel should keep a previously visible cursor in view, even
  // for a short program that fit completely before the panel was opened.
  if(oldHeight>editor.clientHeight){
   const style=getComputedStyle(editor);
   const row=editor.value.slice(0,editor.selectionEnd).split('\n').length;
   const bottom=row*parseFloat(style.lineHeight)+parseFloat(style.paddingTop);
   if(bottom<=oldTop+oldHeight&&bottom>oldTop+editor.clientHeight){
    editor.scrollTop=bottom-editor.clientHeight+parseFloat(style.paddingBottom)
   }
  }
  if(id&&lab.scrollHeight>lab.clientHeight)drawer.scrollIntoView({block:'nearest'});
  if(!id)lab.scrollTop=0
 }
 for(const tab of tabs)tab.onclick=()=>{
  const id=tab.getAttribute('aria-controls');
  displayPanel(drawer.dataset.open===id?'':id);
 };
 bench.showTests=()=>{
  if(narrow.matches&&!bench.classList.contains('mobile-code'))mobileEditor(true);
  displayPanel('test-results');
 };
 function resize(percent,save=false){
  percent=Math.max(24,Math.min(48,Math.round(percent)));
  bench.style.setProperty('--sidebar',percent+'%');
  divider.setAttribute('aria-valuenow',percent);
  if(save)try{localStorage.setItem('nqt.sidebarWidth',percent)}catch{}
 }
 try{resize(Number(localStorage.getItem('nqt.sidebarWidth'))||34)}catch{}
 divider.onpointerdown=e=>{
  if(e.button!==0)return;
  divider.setPointerCapture(e.pointerId)
 };
 divider.onpointermove=e=>{
  if(!divider.hasPointerCapture(e.pointerId))return;
  const box=bench.getBoundingClientRect();
  resize(100*(e.clientX-box.left)/box.width)
 };
 divider.onlostpointercapture=()=>resize(+divider.getAttribute('aria-valuenow'),true);
 divider.ondblclick=()=>resize(34,true);
 divider.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  resize(+divider.getAttribute('aria-valuenow')+(e.key==='ArrowLeft'?-2:2),true)
 };
 // A long source line may add a horizontal scrollbar. Match the actual
 // scrollable viewport so the gutter can follow the last line exactly.
 const lines=bench.querySelector('#lines');
 lines.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  const top=editor.scrollTop;
  const unit=e.deltaMode===1?parseFloat(getComputedStyle(editor).lineHeight):e.deltaMode===2?editor.clientHeight:1;
  editor.scrollTop+=e.deltaY*unit;
  if(editor.scrollTop!==top)e.preventDefault()
 },{passive:false});
 let height=0;
 function syncLines(){lines.scrollTop=editor.scrollTop}
 new ResizeObserver(()=>{
  if(!editor.clientHeight)return;
  // Preserve the visible end of a long file when an output panel opens.
  if(height>editor.clientHeight&&editor.scrollTop+height>=editor.scrollHeight-14&&editor.scrollHeight>height){
   editor.scrollTop=editor.scrollHeight
  }
  height=editor.clientHeight;lines.style.height=height+'px';
  syncLines()
 }).observe(editor);
 editor.onscroll=syncLines;
 bench.revealEditor=()=>{if(narrow.matches)mobileEditor(true)}
}
function setupEditor(){
 const editor=$('#cpp-source'),lines=$('#lines');
 function numberLines(){
  const total=editor.value.split('\n').length;
  if(total!==Number(lines.dataset.count)){
   lines.dataset.count=total;
   lines.textContent=Array.from({length:total},(_,i)=>i+1).join('\n')
  }
  lines.scrollTop=editor.scrollTop
 }
 numberLines();
 setupWorkspace(editor);
 editor.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){
   e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');
   editor.dispatchEvent(new Event('input',{bubbles:true}))
  }
 };
 $('.lab').addEventListener('input',e=>{
  numberLines();
  if(job)stopProgram();
  if(e.target===editor)$$('.last-debug [data-act^="debug-line:"]').forEach(el=>el.remove());
  $('#status').className='';
  $('#status').textContent='Ready · Run again to check your changes';
  $('.case-tabs [aria-controls="test-results"]').dataset.outcome='';
  $('#results').replaceChildren();
  queueMicrotask(()=>{if($('#draft-status'))$('#draft-status').textContent=$('#storage').textContent.includes('Saved')?'Saved locally':'Save unavailable'})
 })
}

// A classic script and a Blob worker also work when index.html is opened via file://.
let bundleReady,engine,job,release;
function loadCompiler(){
 if(window.nqtEngine)return Promise.resolve();
 if(!bundleReady)bundleReady=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src='compiler/engine.js';
  tag.onload=()=>window.nqtEngine?resolve():tag.onerror();
  tag.onerror=()=>{bundleReady=null;tag.remove();reject(Error('Cannot load compiler/engine.js. Keep the compiler folder beside index.html.'))};
  document.head.append(tag)
 });
 return bundleReady
}
function disposeEngine(){
 engine?.terminate();engine=null;
}
function compilerWorker(){
 const url=URL.createObjectURL(new Blob(['('+window.nqtEngine.toString()+')()'],{type:'text/javascript'}));
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
function normalizeOutput(s){return s.replaceAll('\r\n','\n').trimEnd()}
function finishRun(message,kind='',dispose=false){
 if(!job)return;
 if(kind==='bad')coachCaptureRun(job,message);
 clearTimeout(job.limit);job=null;
 if(dispose)disposeEngine();
 else release=setTimeout(disposeEngine,120000);
 const status=$('#status');if(!status)return;
 status.textContent=message;status.className=kind;
 $$('[data-act^="run-"]').forEach(el=>el.disabled=false);
 $('[data-act="stop"]').hidden=true;
 const resultTab=$('.case-tabs [aria-controls="test-results"]');
 if(resultTab)resultTab.dataset.outcome=kind;
}
function stopProgram(){if(job)finishRun('Stopped.','',true)}
function deadline(ms,message,kind){
 clearTimeout(job.limit);
 job.limit=setTimeout(()=>{
  if(kind)job.feedback.push({kind,label:'Run'});
  if(kind)$('#results').insertAdjacentHTML('beforeend',debugHint(kind,job.source,{live:true}));
  finishRun(message,'bad',true)
 },ms)
}
function showResult(msg){
 const [input,expected]=job.cases[msg.index];
 const compared=expected!==null;
 const diff=compared&&!msg.error?compareOutput(expected,msg.output):null;
 const ok=!msg.error&&!diff;
 if(ok)job.passed++;
 const title=msg.error?'Runtime error':!compared?'Output':ok?'Passed':diff.kind==='format'?'Output format':'Wrong answer';
 if(!ok){
  const kind=msg.error?runtimeCause(msg.error):diff.kind;
  job.feedback.push({kind,label:job.custom?'Custom':job.example?'Worked example':'Case '+(msg.index+1),
   location:diff?'First difference at output line '+diff.line+', column '+diff.column+'.':'',clue:sourceCheck(job.source,kind)})
 }
 const debug=ok?'':debugHint(msg.error?runtimeCause(msg.error):diff.kind,job.source,{diff,live:true,q:job.question});
 const text=msg.error?`<p class="bad">${esc(msg.error)}</p>`:'';
 const preview=(name,s)=>`<div><small>${name}</small><pre>${esc(s)||'(empty)'}</pre></div>`;
 $('#results').insertAdjacentHTML('beforeend',`<details ${!ok||job.custom?'open':''}>
 <summary class="${ok?'green':'bad'}">${job.example?'Worked example':job.custom?'Custom':msg.index===0?'Sample':'Case '+(msg.index+1)} · ${title}</summary>
 ${debug}${text}${preview('Input',input)}<div class="${compared?'split':''}">${compared?preview('Expected',expected):''}${preview('Your output',msg.output)}</div>
 ${msg.stderr?preview('Standard error',msg.stderr):''}</details>`)
}
function receive({data:m,target}){
 if(!job||target!==engine)return;
 switch(m.stage){
  case 'compile':$('#status').textContent='Compiling C++17…';break;
  case 'warning':$('#results').innerHTML=`<details><summary>Compiler warnings</summary><pre>${esc(m.message)}</pre></details>`;break;
  case 'diagnostics':
  case 'error':
   if(m.stage==='diagnostics'){
    const {title,why,fix,line}=compileIssue(m.message);
    job.feedback.push({compile:{title,why,fix,line}})
   }
   $('#results').innerHTML=m.stage==='diagnostics'?debugCompile(m.message,job.source,true):`<pre>${esc(m.message)}</pre>`;
   finishRun(m.stage==='diagnostics'?'Compilation failed':'Compiler error','bad',m.stage==='error');break;
  case 'run':
   $('#status').textContent=`Running case ${m.index+1} of ${job.cases.length}…`;
   deadline(3000,`Time limit exceeded on case ${m.index+1} (3 seconds).`,'timeout');break;
  case 'result':clearTimeout(job.limit);showResult(m);break;
  case 'done':{
   const total=job.cases.length,ok=job.passed===total;
   const message=job.custom?(ok?(job.cases[0][1]===null?'Run complete':'Output matches'):'Check the custom result'):`${job.passed} / ${total} tests passed`;
   finishRun(message,ok?'green':'bad');break
  }
 }
}
async function runProgram(custom,example=false){
 if(job)return;
 const source=$('#cpp-source').value;
 const mock=editingMock();
 if(mock&&mockExpired(mock)){submitCoding();return}
 if(custom&&$('#custom-case').hidden&&!$('[data-field="stdin"]').value){
  $('.workbench').revealEditor();
  $('.case-tabs [aria-controls="custom-case"]').click();
  $('[data-field="stdin"]').focus();
  return
 }
 if(!source.trim()){toast('Write your C++ solution first.');return}
 const retry=editingRevision();
 const sample=mock?mockQuestion(mock,mock.index).sample:retry?revisionQuestion(retry).sample:arenaById.get(editingArena())?.sample;
 const cases=custom?[[$('[data-field="stdin"]').value,$('[data-field="expected"]').value||null]]:sample?[sample]:problemFor(active).cases;
 const question=mock?null:retry?revisionQuestion(retry):arenaById.get(editingArena());
 if(example&&!question?.worked)return;
 const current=job={cases:example?[question.worked]:cases,custom,source,question,example,passed:0,feedback:[]};
 clearTimeout(release);
 $('#results').replaceChildren();
 $('.case-tabs [aria-controls="test-results"]').dataset.outcome='';
 $('#status').className='';
 $('#status').textContent=engine?'Preparing program…':'Loading local compiler…';
 $$('[data-act^="run-"]').forEach(el=>el.disabled=true);
 $('[data-act="stop"]').hidden=false;
 $('.workbench').showTests();
 deadline(60000,'Compiler timed out. Try a smaller program.');
 try{
  await loadCompiler();if(job!==current)return;
  if(!engine){
   engine=compilerWorker();
   engine.onmessage=receive;
   engine.onerror=e=>{if(e.target===engine)finishRun(e.message||'Compiler stopped unexpectedly. Try again.','bad',true)}
  }
  engine.postMessage({source,inputs:current.cases.map(([s])=>s&& !s.endsWith('\n')?s+'\n':s)})
 }catch(e){if(job===current)finishRun(e.message,'bad',true)}
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act;
 if(action==='stop')stopProgram();
 if(action==='run-example'&&editingArena())runProgram(false,true);
 if(action==='run-all'||action==='run-input')runProgram(action==='run-input')
});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&$('dialog').open&&$('.workbench')){
  e.preventDefault();runProgram(e.shiftKey)
 }
});
document.querySelector('dialog').addEventListener('close',()=>{if(!$('dialog').open)stopProgram()});
