'use strict';

// Fixed-paper feedback identifies what a case tests. It cannot prove why a
// solution failed. These tags are practice cues, only for wrong answers.
const caseSkills=[
 ['64-bit arithmetic',/64-bit/i,{rules:2,windows:4,strings:8,prefix:16,grids:28}],
 ['Boundary checks',/slab boundary|exactly|both endpoints|single candidate|single desk|one-stop|even when usage is zero/i,{rules:0,maps:12,numbers:20,greedy:24,windows:4}],
 ['Tie-breaking',/sums tie|first maximum/i,{windows:4,grids:28}],
 ['Negative values',/negative (readings|numbers|values|grids)/i,{rules:3,prefix:19,grids:28}],
 ['Final element',/flush the last|final window|last station|end of the route/i,{strings:8,windows:4,prefix:17}]
];
const practiceTips={
 '64-bit arithmetic':'Test the largest allowed values. Widen operands before multiplying or accumulating.',
 'Boundary checks':'Try the smallest input and test just below, at and above each threshold.',
 'Tie-breaking':'Make two answers equally good and verify which one the statement requires.',
 'Negative values':'Try an all-negative input. Check initial values and validation rules.',
 'Final element':'Try a case where the answer only appears on the last iteration.',
 'Wrong answer':'Work out a small counterexample by hand and compare it with your output.',
 'Compile error':'Read the first compiler diagnostic. Compile a minimal solution before adding more logic.',
 'Output format':'Match the sample exactly, including separators and line breaks. Remove prompts.',
 'Runtime error':'Trace the smallest allowed input. Check indices and divisors before using them.',
 'Time limit':'Estimate the number of operations at the maximum input size. Check whether every loop makes progress.',
 'Output limit':'Check loop termination and remove debug output before submitting.',
 'Unanswered':'Start with input parsing and a working sample. Leave time for the second problem.'
};
function mistakeTags(q,result){
 const tags=new Set();
 result.verdicts.forEach((v,i)=>{
  if(v==='Passed')return;
  if(v==='Wrong answer'){
   const hint=q.tests[i]?.[2]||'';
   for(const [label,rule] of caseSkills)if(rule.test(hint))tags.add(label)
  }
  tags.add(v)
 });
 for(const [title,fix] of debugPatterns(result)){
  tags.add(title);
  practiceTips[title]=fix
 }
 return [...tags]
}
// Keep references to the original results so notes, review flags and sync
// all use the same records. Never store a second copy of a submission.
function mistakeBook(items){
 const entries=[],counts=new Map();
 let open=0;
 for(const x of items){
  if(x.score<50)open++;
  for(const e of x.events){
   const tags=mistakeTags(x.q,e.result);
   if(!tags.length)continue;
   const entry={x,e,tags,source:e.kind==='Retry'?'Revision':e.kind,score:questionScore(e.result)};
   entries.push(entry);
   for(const tag of tags){
    if(!counts.has(tag))counts.set(tag,{tag,hits:0,questions:new Set(),last:0});
    const row=counts.get(tag);
    row.hits++;row.questions.add(x.id);row.last=Math.max(row.last,e.submitted)
   }
  }
 }
 entries.sort((a,b)=>b.e.submitted-a.e.submitted);
 const patterns=[...counts.values()].sort((a,b)=>b.hits-a.hits||b.last-a.last);
 return {entries,patterns,open,passed:items.length-open}
}
function notebookPractice(entries,tag,read=data){
 const skills=new Map();
 for(const {x,tags} of entries){
  const skill=x.q.skill;
  if(!skills.has(skill))skills.set(skill,{skill,weight:0,tags:new Map()});
  const row=skills.get(skill);
  const weight=x.score<50?3:1;
  row.weight+=weight;
  for(const name of tags)row.tags.set(name,(row.tags.get(name)||0)+weight)
 }
 const focus=[...skills.values()].sort((a,b)=>b.weight-a.weight)[0];
 if(!focus)return null;
 const specific=caseSkills.filter(([name])=>focus.tags.has(name)).sort(([a],[b])=>focus.tags.get(b)-focus.tags.get(a))[0];
 const issue=tag||specific?.[0]||[...focus.tags].sort((a,b)=>b[1]-a[1])[0][0];
 const preferred=caseSkills.find(([name])=>name===issue)?.[2][focus.skill];
 const rank=t=>Number(!!read(t).done)*10-Number(t.id==='drill-'+preferred)*2-Number(!!read(t).opened);
 const drills=topicDrills.filter(t=>t.skill===focus.skill).sort((a,b)=>rank(a)-rank(b)).slice(0,2);
 return {skill:focus.skill,issue,drills}
}
function notebookButton(){
 return button('notebook',ic('notebook-pen',16)+'Mistake notebook','chip')
}
function notebookCard(){
 const book=mistakeBook([...revisionItems(),...arenaMistakes()]);
 return `<section class="card pad flow"><h2 class="label">${ic('notebook-pen',20)}Mistake notebook</h2>
 <p>${book.entries.length?book.entries.length+' failed submissions · '+book.open+' questions to retry · '+book.passed+' now passing':'Graded mistakes from the Arena, mocks and revision appear here with practice questions.'}</p>
 ${button('notebook','Open notebook '+ic('arrow-right',16))}</section>`
}
function showNotebook(){
 if(state.coding?.current){
  modal('Coding mistake notebook',`<p>Finish the active mock to review submitted code and practice questions.</p>${button('coding','Resume mock','btn primary')}`);
  return
 }
 const book=mistakeBook([...revisionItems(),...arenaMistakes()]);
 if(!book.entries.length){
  modal('Coding mistake notebook',`<h3>No mistakes recorded</h3><p>Each Arena, mock or revision question scoring below 50/50 will appear here with its code, feedback and related practice.</p>${arenaButton()+button('coding','Open coding mocks','btn primary')}`);
  return
 }
 const repeated=book.patterns.filter(p=>p.hits>1);
 const skills=[...new Set(book.entries.map(r=>r.x.q.skill))];
 const options=(list,label)=>list.map(v=>`<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
 modal('Coding mistake notebook',`<div id="notebook" class="flow">
 <div class="retry-stats"><div><strong>${book.entries.length}</strong><small>Failed attempts</small></div>
 <div><strong class="accent">${book.open}</strong><small>To retry</small></div>
 <div><strong class="green">${book.passed}</strong><small>Now passing</small></div></div>
 <div><h3>Recurring patterns</h3>
 <p>${repeated.length?'Each pattern counts once per failed submission. Select one to focus your practice.':'A pattern appears after the same issue occurs in two submissions.'}</p>
 <div class="actions pattern-list">${repeated.map(p=>`<button class="chip" data-pattern="${p.tag}" title="${p.hits} submissions across ${p.questions.size} ${p.questions.size===1?'question':'questions'}">${p.tag} · ${p.hits}</button>`).join('')}</div></div>
 <div class="book-filters">
 <select aria-label="Error pattern" id="book-issue"><option value="">All patterns</option>${options(book.patterns.map(p=>p.tag),v=>v)}</select>
 <select aria-label="Coding topic" id="book-topic"><option value="">All topics</option>${options(skills,v=>practiceTopics[v])}</select>
 <select aria-label="Attempt type" id="book-source"><option value="">All attempts</option><option>Mock</option><option>Revision</option><option>Arena</option></select>
 <select aria-label="Question status" id="book-status"><option value="">All statuses</option><option value="open">To retry</option><option value="pass">Now passing</option><option value="new">Unreviewed</option></select>
 </div>
 <div id="book-results" class="flow"></div>
 <small>To retry and Now passing count questions by latest score. Practice cues come from failed case feedback. Only graded mocks and Smart Revision affect readiness and spaced reviews.</small>
 </div>`);
 const issue=$('#book-issue');
 const refresh=()=>{
  const topic=$('#book-topic').value,source=$('#book-source').value,status=$('#book-status').value;
  for(const el of $$('[data-pattern]')){
   const on=el.dataset.pattern===issue.value;
   el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
  }
  const filtered=book.entries.filter(({x,e,tags,source:kind})=>
   (!issue.value||tags.includes(issue.value))&&(!topic||topic===x.q.skill)&&(!source||source===kind)&&
   (!status||(status==='new'?!e.result.reviewed:status==='pass'?x.score===50:x.score<50)));
  renderNotebook(filtered,issue.value)
 };
 $('#notebook').addEventListener('change',e=>{if(e.target.matches('select'))refresh()});
 for(const el of $$('[data-pattern]'))el.onclick=()=>{issue.value=issue.value===el.dataset.pattern?'':el.dataset.pattern;refresh()};
 refresh()
}
function renderNotebook(entries,tag){
 const el=$('#book-results'),pick=notebookPractice(entries,tag);
 if(!pick){el.innerHTML=`<p>No matching mistakes.</p>${button('notebook','Clear filters','chip')}`;return}
 const questions=new Set(entries.map(r=>r.x.id)).size;
 const mocks=entries.filter(r=>r.source==='Mock').length;
 const arena=entries.filter(r=>r.source==='Arena').length;
 el.innerHTML=`<section class="note book-practice">
 <h3>${practiceTopics[pick.skill]} · ${pick.issue}</h3><p>${practiceTips[pick.issue]}</p>
 ${tag?`<small>${mocks} mock misses · ${entries.length-mocks-arena} revision misses · ${arena} Arena misses</small>`:''}
 ${pick.drills.map(t=>button('book-drill:'+t.id,`<span class="flex">${esc(t.title)}<small>${done(t)?'Completed · Practise again':data(t).opened?'Resume drill':'Practice question'} · ${t.min} min</small></span>${ic('chevron-right',16)}`,'linkrow')).join('')}
 </section>
 <div class="between"><h3>${entries.length} ${entries.length===1?'attempt':'attempts'} · ${questions} ${questions===1?'question':'questions'}</h3>${button('notebook','Clear filters','chip')}</div>
 <div class="book-list">${entries.map(({x,e,score,tags,source})=>`<details>
 <summary><span class="between"><b>${esc(x.q.title)}</b><b class="accent">${score}/50</b></span>
 <small>${source} · ${displayAttempt({start:e.submitted})} · ${x.score===50?'Now passing':'To retry'}</small>
 <small>${tags.join(' · ')}<span class="green">${e.result.reviewed?' · Reviewed':''}</span></small></summary>
 <div class="flow"></div></details>`).join('')}</div>`;
 el.querySelectorAll('.book-list>details').forEach((node,i)=>{
  node.ontoggle=()=>{
   if(!node.open||node.dataset.loaded)return;
   node.dataset.loaded='1';
   const {x,e}=entries[i],r=e.result,isArena=e.kind==='Arena';
   const body=node.querySelector('div');
   body.innerHTML=`<small>${isArena?'Arena · '+x.q.level:questionOrigin(x.q)} · ${practiceTopics[x.q.skill]} · Latest ${x.score}/50</small>
    <div class="actions">${isArena?button('arena-question:'+x.id,'Retry in Arena','btn primary')+arenaButton():button('retry-question:'+x.id,'Retry with hidden tests','btn primary')+button('retry-history:'+x.id,'Score history','chip')}</div>
    ${isArena?arenaFeedback(x.q,r,e.code):mistakeReport(x.q,r,e.code)}
    <details><summary>Question and submitted C++</summary><p>${esc(x.q.prompt)}</p><pre>${esc(e.code)}</pre></details>
    <label>Review notes<textarea placeholder="What will you check next time?">${esc(r.note)}</textarea></label>
    <label class="row"><input type="checkbox" ${r.reviewed?'checked':''}>Reviewed this attempt</label>`;
   body.querySelector('textarea').oninput=ev=>{r.note=ev.target.value;mockSave()};
   body.querySelector('input').onchange=ev=>{
    r.reviewed=ev.target.checked;mockSave();
    node.querySelector('summary .green').textContent=r.reviewed?' · Reviewed':'';
    if(view==='progress')render();
    if($('#book-status').value==='new')$('#book-status').dispatchEvent(new Event('change',{bubbles:true}))
   }
  }
 })
}
document.addEventListener('click',e=>{
 const [action,id]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(action==='notebook')showNotebook();
 if(action==='book-drill'){
  const task=get(id);
  if(task?.skill)openTask(task);
  else if(drillById.has(id)){
   const extra={...drillById.get(id),day:today()};
   set(extra,'optionalDrill',true);openTask(extra)
  }
 }
});
