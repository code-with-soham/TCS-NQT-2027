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
 <section class="flow prompt">
 ${intro}
 <div class="flow question"><h3>${exam?esc(exam.title):t.key?'Practice variant':'Problem'}</h3>
 <div>${esc(prompt)}</div>
 <div class="split"><div><small>Sample input</small><pre>${esc(sample)}</pre></div><div><small>Sample output</small><pre>${esc(output)}</pre></div></div></div>
 ${hint?`<details><summary>Hint</summary>${esc(hint)}</details>`:''}
 ${exam?notes:`<details><summary>Resources & notes</summary>
 <div class="flow">${t.key?'<p>Use the input and output format shown above for these tests. The original PDF may use a different format.</p>':''}
 <div class="actions">${refs+source('How to take Input',0,'Input guide')+source('C++ STL',0,'STL')}</div>${notes}</div></details>`}
 ${actions}</section>
 <section class="flow lab">
 <div class="between"><h3 class="label">${ic('code-xml',20)}C++17</h3>
 <div class="actions"><small id="draft-status">Local draft</small>${icon('download','download','Download .cpp')}</div></div>
 <div class="editor"><pre id="lines" aria-hidden="true"></pre><textarea aria-label="C++17 source code" id="cpp-source" data-field="code" class="code" wrap="off" spellcheck="false" autocorrect="off" autocapitalize="off">${esc(draft.code??cppTemplate)}</textarea></div>
 <div class="actions run-actions">
 ${button('run-all',ic('play',16)+(exam?'Run sample':'Run tests ('+cases.length+')'),'btn primary','Run tests (Ctrl + Enter)')}
 ${button('run-input',ic('square-terminal',16)+'Run custom','btn','Run custom input (Ctrl + Shift + Enter)')}
 <button class="btn" data-act="stop" hidden>${ic('circle-stop',16)}Stop</button>
 </div>
 <div class="split io">
 <label>Custom input<textarea data-field="stdin" spellcheck="false" placeholder="Standard input">${esc(draft.stdin??sample)}</textarea></label>
 <label>Expected output <textarea data-field="expected" spellcheck="false" placeholder="Optional">${esc(draft.expected??'')}</textarea></label>
 </div>
 <div class="console"><div id="status" role="status">Ready · Ctrl + Enter to run ${exam?'sample':'tests'}</div><div id="results"></div></div>
 <small>Clang runs locally in your browser. Each case gets 3 seconds and 64 KiB of output. C++ exceptions and threads are unavailable.</small>
 </section></div>`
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
 editor.onscroll=()=>lines.scrollTop=editor.scrollTop;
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
 clearTimeout(job.limit);job=null;
 if(dispose)disposeEngine();
 else release=setTimeout(disposeEngine,120000);
 const status=$('#status');if(!status)return;
 status.textContent=message;status.className=kind;
 $$('[data-act^="run-"]').forEach(el=>el.disabled=false);
 $('[data-act="stop"]').hidden=true;
}
function stopProgram(){if(job)finishRun('Stopped.','',true)}
function deadline(ms,message,kind){
 clearTimeout(job.limit);
 job.limit=setTimeout(()=>{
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
 if(!source.trim()){toast('Write your C++ solution first.');return}
 const mock=editingMock();
 if(mock&&mockExpired(mock)){submitCoding();return}
 const retry=editingRevision();
 const sample=mock?mockQuestion(mock,mock.index).sample:retry?revisionQuestion(retry).sample:arenaById.get(editingArena())?.sample;
 const cases=custom?[[$('[data-field="stdin"]').value,$('[data-field="expected"]').value||null]]:sample?[sample]:problemFor(active).cases;
 const question=mock?null:retry?revisionQuestion(retry):arenaById.get(editingArena());
 if(example&&!question?.worked)return;
 const current=job={cases:example?[question.worked]:cases,custom,source,question,example,passed:0};
 clearTimeout(release);
 $('#results').replaceChildren();
 $('#status').className='';
 $('#status').textContent=engine?'Preparing program…':'Loading local compiler…';
 $$('[data-act^="run-"]').forEach(el=>el.disabled=true);
 $('[data-act="stop"]').hidden=false;
 $('#status').scrollIntoView({block:'nearest'});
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
