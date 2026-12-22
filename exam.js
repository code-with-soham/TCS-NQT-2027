'use strict';
const blockMs=25*60000;
const inObjective=a=>a.fullExam?.section<examSections.length;
const examKey=(s,i)=>s+'-'+i;
function newExam(started,form=1){
 return {form,started,section:0,at:0,elapsed:[],answers:{},flags:{}}
}
function validFullExam(a){
 const f=a.fullExam;
 if(!f||a.mode!==undefined||(f.form!==1&&(!Number.isInteger(f.form)||!paperFor(f)||paperFor(f).paper!==a.paper))||!Number.isSafeInteger(f.started)||f.started<=0||
    !Number.isInteger(f.section)||f.section<0||f.section>4||!Number.isInteger(f.at)||f.at<0||
    !Array.isArray(f.elapsed)||f.elapsed.length!==f.section||
    !f.elapsed.every(t=>Number.isInteger(t)&&t>=0&&t<=blockMs)||
    f.elapsed.reduce((n,t)=>n+t,f.started)!==a.start||
    (inObjective(a)?a.submitted||f.at>=sectionsFor(f)[f.section].questions.length:f.at!==0))return false;
 const validMap=(map,check)=>map&&Object.getPrototypeOf(map)===Object.prototype&&Object.entries(map).every(([k,v])=>{
  const [s,i]=k.split('-').map(Number);
  return k===examKey(s,i)&&s<=f.section&&!!sectionsFor(f)[s]?.questions[i]&&check(v)
 });
 return validMap(f.answers,n=>Number.isInteger(n)&&n>=0&&n<4)&&validMap(f.flags,x=>x===true)
}
function sectionStats(f,s){
 const {questions,name}=sectionsFor(f)[s];
 const rows=questions.map((q,i)=>{
  const k=examKey(s,i),answer=f.answers[k];
  return {q,i,answer,flag:f.flags[k],status:answer===undefined?'Skipped':answer===q.correct?'Correct':'Wrong'}
 });
 const count=status=>rows.filter(x=>x.status===status).length;
 const correct=count('Correct'),wrong=count('Wrong'),total=rows.length;
 return {name,rows,correct,wrong,skipped:total-correct-wrong,total,ms:f.elapsed[s]}
}
function fullStats(a){
 const f=a.fullExam,sections=sectionsFor(f).map((_,s)=>sectionStats(f,s));
 const sum=field=>sections.reduce((n,s)=>n+s[field],0);
 const correct=sum('correct'),wrong=sum('wrong'),coding=examScore(a);
 const points=correct+coding,max=sum('total')+100;
 return {sections,correct,wrong,skipped:sum('skipped'),coding,points,max,percent:Math.round(100*points/max),
  accuracy:correct+wrong?Math.round(100*correct/(correct+wrong))+'%':'—'}
}
function recordExamDay(a){
 // Count the scheduled aptitude block only after work in every section.
 const t=days[localDay(a.submitted)]?.tasks.find(t=>t.type===5);
 if(t&&examSections.every((_,s)=>sectionStats(a.fullExam,s).rows.some(r=>r.answer!==undefined))){
  (state.data[t.id]??={}).done=true
 }
}
function fullHistory(){
 const entries=(state.coding?.history||[]).flatMap((a,i)=>{
  if(!a.fullExam)return [];
  const r=fullStats(a);
  return [button('attempt-review:'+i,`<span class="flex">${paperLabel(a.fullExam)} · ${r.points}/${r.max}<small>${displayAttempt(a)} · ${r.correct}/80 MCQs · ${r.coding}/100 coding</small></span>${ic('chevron-right')}`,'linkrow')]
 });
 return entries.length?examHistorySummary()+'<div class="attempts">'+entries.join('')+'</div>':'<p>Completed exams and answer reviews will appear here.</p>'
}
function simulator(selected){
 const c=state.coding??={current:null,history:[]};
 if(c.current?.fullExam)return openCoding();
 const past=examAttempts();
 const records=examPapers.map(p=>past.filter(x=>x.a.fullExam.form===p.form));
 const chosen=selected??Math.max(2,records.findIndex(r=>!r.length)+2);
 modal('Full exam simulator',`<div class="between"><span class="badge">TCS NQT practice</span><b class="row">${ic('timer')}3 h 10 min</b></div>
 ${c.current?'':`<div class="flow paper-choice">
 <div class="between"><h3>Choose a paper</h3><small>${records.filter(r=>r.length).length} / 10 completed</small></div>
 <select aria-label="Full exam paper" id="full-paper">${examPapers.map((p,j)=>{
  const taken=records[j];
  return `<option value="${p.form}" ${chosen===p.form?'selected':''}>${paperLabel(p)} · ${taken.length?'Best '+Math.max(...taken.map(x=>x.stats.points))+'/180':'New'}</option>`
 }).join('')}</select>
 <div id="paper-info" aria-live="polite"></div></div>`}
 <div class="note exam-list">${[...examSections,{name:'C++ coding'}].map((s,i)=>`<div class="row"><small>${pad(i+1)}</small><b class="flex">${s.name}</b><span>${s.questions?.length||2} Q</span><b>${i===4?90:25} min</b></div>`).join('')}</div>
 <p>Each paper has its own 80 MCQs and two C++ problems. Retakes use the same questions. Each correct MCQ earns 1 point and each passed hidden test earns 10. No deductions. Total 180 points.</p>
 <p><b>Continuous timer.</b> Each section locks when submitted or timed out. Unused time expires. Closing the page keeps the clock running. Grading resumes when you return.</p>
 ${c.current?'<p>Finish the current coding mock before starting a full exam.</p>'+button('coding','Resume coding mock','btn primary'):button('full-start',ic('play',16)+'Start 190-minute exam','btn primary')}
 <small>Timings follow the ${external(official,'2026 hiring pattern','arrow-up-right','accent')}. Questions and scoring are for practice. The 2027 exam may change.</small>
 <h3>Exam reports</h3>${fullHistory()}`);
 if(!c.current){
  const select=$('#full-paper');
  select.onchange=()=>{
   const index=Number(select.value)-2,list=records[index];
   const description=['Build speed with direct calculations and basic C++ loops.','Combine multiple steps and handle edge cases in C++.','Plan multi-step solutions and choose efficient algorithms.'][index<3?0:index<7?1:2];
   $('#paper-info').innerHTML=`<small>${description}</small>${list.length?`<p>${list.length} taken · Last ${list[0].stats.points}/180</p>`:''}`
  };
  select.onchange()
 }
}
// a.start is the start of the current section. In the final block it is
// precisely the start used by the existing coding speed and grading logic.
function advanceSections(a,now,early=false){
 const f=a.fullExam;
 while(inObjective(a)&&(early||now>=a.start+blockMs)){
  const spent=Math.min(blockMs,Math.max(0,now-a.start));
  f.elapsed.push(spent);a.start+=spent;
  f.section++;f.at=0;early=false
 }
}
function objectiveClock(a){
 const left=Math.max(0,Math.min(blockMs/1000,Math.ceil((a.start+blockMs-Date.now())/1000)));
 return pad(Math.floor(left/60))+':'+pad(left%60)
}
function objectiveTick(a,open=false,early=false){
 const now=Date.now(),before=a.fullExam.section;
 advanceSections(a,now,early);
 const changed=before!==a.fullExam.section;
 if(changed){mockSave();render()}
 const visible=open||($('dialog').open&&!!$('#objective'));
 if(!inObjective(a)){
  if(mockExpired(a))submitCoding(visible);
  else if(visible)showQuestion(a.index);
  return
 }
 if(open||changed&&visible)showObjective(a);
 $$('[data-exam-clock]').forEach(el=>{
  el.textContent=objectiveClock(a);
  el.classList.toggle('bad',a.start+blockMs-now<=300000)
 })
}
function showObjective(a){
 const f=a.fullExam,s=f.section,i=f.at,{name,questions}=sectionsFor(f)[s],q=questions[i];
 modal((f.form===1?'Original':'P'+pad(f.form-1))+' · Section '+(s+1)+'/5',`<div id="objective" class="flow">
 <div><div class="between"><h3>${name}</h3><small>${i+1} / ${questions.length}</small></div>
 <div class="exam-steps">${Array.from({length:5},(_,j)=>`<i class="${j<s?'done':j===s?'now':''}"></i>`).join('')}</div></div>
 <div class="exam-prompt" tabindex="-1">${esc(q.prompt)}</div>
 <div class="exam-options">${q.options.map((opt,j)=>button('full-answer:'+j,`<b>${'ABCD'[j]}</b>${esc(opt)}`,'btn')).join('')}</div>
 <div class="between">${button('full-flag','Flag for review','chip')+button('full-clear','Clear answer','chip')}</div>
 <div class="between">${button('full-go:'+(i-1),'Previous')+button('full-go:'+(i+1),'Next question '+ic('arrow-right',15),'btn primary')}</div>
 <div><small id="exam-count" aria-live="polite"></small>
 <div class="exam-grid">${questions.map((_,j)=>button('full-go:'+j,j+1,'chip')).join('')}</div></div>
 ${button('full-next','Submit section & continue')}
 <small>Answers save automatically. You cannot return after submitting this section. The next timer starts immediately.</small></div>`);
 $('#dlgTitle').insertAdjacentHTML('afterend',`<b class="exam-clock row">${ic('timer',17)}<span data-exam-clock>${objectiveClock(a)}</span></b>`);
 refreshChoices(f);
 $('.exam-prompt').focus({preventScroll:true})
}
function refreshChoices(f){
 const s=f.section,i=f.at,k=examKey(s,i),selected=f.answers[k],{rows,skipped}=sectionStats(f,s);
 $$('.exam-options button').forEach((el,j)=>el.setAttribute('aria-pressed',selected===j));
 const flag=$('[data-act="full-flag"]');
 flag.setAttribute('aria-pressed',!!f.flags[k]);flag.textContent=f.flags[k]?'Unflag question':'Flag for review';
 $('[data-act="full-clear"]').disabled=selected===undefined;
 $('[data-act="full-go:'+(i-1)+'"]').disabled=!i;
 $('[data-act="full-go:'+(i+1)+'"]').disabled=i===rows.length-1;
 $('#exam-count').textContent=`${rows.length-skipped} answered · ${skipped} blank · ${rows.filter(r=>r.flag).length} flagged`;
 $$('.exam-grid button').forEach((el,j)=>{
  const done=rows[j].answer!==undefined;
  el.classList.toggle('answered',done);el.classList.toggle('flagged',!!rows[j].flag);
  el.setAttribute('aria-current',j===i?'step':'false');
  el.setAttribute('aria-label','Question '+(j+1)+(done?', answered':', blank')+(rows[j].flag?', flagged':''))
 })
}
document.addEventListener('click',e=>{
 const [act,arg]=e.target.closest('[data-act]')?.dataset.act.split(':')||[];
 if(act==='simulator')return simulator();
 if(act==='full-start'&&$('#full-paper')){
  const form=Number($('#full-paper').value);
  return startCoding({paper:examPapers[form-2].paper},form)
 }
 if(act==='full-compare')return compareExams(arg===undefined?null:+arg);
 if(act==='full-retake')return simulator(+arg);
 if(act==='full-code')return reviewAttempt(+arg,true);
 const a=state.coding?.current;
 if(!act?.startsWith('full-')||!a||!inObjective(a)||!$('#objective'))return;
 if(Date.now()>=a.start+blockMs)return objectiveTick(a,true);
 const f=a.fullExam,k=examKey(f.section,f.at);
 switch(act){
  case 'full-answer':f.answers[k]=+arg;break;
  case 'full-clear':delete f.answers[k];break;
  case 'full-flag':if(f.flags[k])delete f.flags[k];else f.flags[k]=true;break;
  case 'full-go':
   if(!sectionsFor(f)[f.section].questions[+arg])return;
   f.at=+arg;mockSave();showObjective(a);return;
  case 'full-next':{
   const {skipped,rows}=sectionStats(f,f.section);
   const next=examSections[f.section+1]?.name||'90-minute coding';
   if(confirm(`${skipped} blank, ${rows.filter(r=>r.flag).length} flagged. Lock this section and start ${next} now?`))objectiveTick(a,true,true);
   return
  }
  default:return
 }
 mockSave();refreshChoices(f)
});

function examDuration(ms){
 const seconds=Math.floor(ms/1000);
 return Math.floor(seconds/60)+'m '+pad(seconds%60)+'s'
}
function examAdvice(r){
 const topics=new Map();
 for(const {rows} of r.sections)for(const {q,status} of rows){
  const t=topics.get(q.topic)||{name:q.topic,missed:0,total:0};
  t.total++;if(status!=='Correct')t.missed++;
  topics.set(q.topic,t)
 }
 const weak=[...topics.values()].filter(t=>t.missed).sort((a,b)=>b.missed-a.missed||a.total-b.total).slice(0,3);
 const advice=[];
 if(r.coding<100)advice.push('Recover coding points first. Review the failed cases below and retry each unfinished problem in Smart Revision.');
 if(weak.length)advice.push('Practise five more questions per topic. Most missed or blank — '+weak.map(t=>t.name+' ('+t.missed+'/'+t.total+')').join(', ')+'.');
 if(r.skipped>r.wrong){
  const s=r.sections.filter(t=>t.skipped).sort((a,b)=>b.skipped/b.total-a.skipped/a.total)[0];
  advice.push('For '+s.name.toLowerCase()+', aim for about '+Math.floor(blockMs/1000/s.total)+' seconds per question. Flag slower items and return before time runs out.')
 }else if(r.wrong)advice.push('Redo the incorrect answers before reading the explanations. Note where you misread a condition or used the wrong rule.');
 return advice.length?advice:['Full marks. Try a different coding paper next time and work on reducing your solving time.']
}
function examBreakdown(name,score,total,ms,detail){
 return `<div class="exam-band"><div class="between"><b>${esc(name)}</b><b>${score}/${total} · ${Math.round(100*score/total)}%</b></div>
 <div class="track"><i style="width:${100*score/total}%"></i></div>
 <small>${detail} · ${examDuration(ms)}${ms===(total===100?mockDuration:blockMs)?' · Time up':''}</small></div>`
}
function fullReport(a,index){
 const r=fullStats(a),f=a.fullExam;
 modal('Full exam report',`<div class="exam-summary between">
 <div><b>${paperLabel(f)}</b><br><small>${displayAttempt(a)}</small><h3>${r.points} / ${r.max} practice points</h3><small>${examDuration(a.submitted-f.started)} used</small></div>
 <strong class="accent">${r.percent}%</strong></div>
 <div class="actions">${examAttempts().length>1?button('full-compare:'+index,'Compare attempts','btn primary'):''}${f.form>1?button('full-retake:'+f.form,'Retake paper'):''}</div>
 <div class="note"><b>MCQ accuracy · ${r.accuracy}</b> ${r.correct+r.wrong?'of attempted questions':'No questions attempted'}
 <p>${r.correct} correct · ${r.wrong} wrong · ${r.skipped} skipped</p></div>
 <div class="flow">${r.sections.map(s=>examBreakdown(s.name,s.correct,s.total,s.ms,`${s.correct} right · ${s.wrong} wrong · ${s.skipped} skipped`)).join('')}
 ${examBreakdown('C++ coding',r.coding,100,a.submitted-a.start,`${r.coding/10}/10 tests passed · ${a.results.filter(x=>questionScore(x)===50).length}/2 solved`)}</div>
 <small>1 point per correct MCQ and 10 per passed test. Only the coding section counts toward coding readiness. This practice score has no official cutoff.</small>
 <div class="note flow"><h3>What to work on</h3>${examAdvice(r).map(t=>'<p>'+esc(t)+'</p>').join('')}</div>
 <h3>Coding · ${f.form===1?'Original set '+pad(a.paper+1):paperLabel(f)}</h3>
 ${a.results.map((x,i)=>`<div class="between"><span>${esc(mockQuestion(a,i).title)}</span><b>${questionScore(x)}/50</b></div>`).join('')}
 <div class="actions">${button('full-code:'+index,'Review code & errors','btn primary')+button('smart','Smart revision')}</div>
 <h3>Answer review</h3>
 <div class="split"><label>Section<select id="exam-filter">${r.sections.map((s,i)=>`<option value="${i}">${s.name}</option>`).join('')}</select></label>
 <label>Show<select id="exam-status"><option>All</option><option>Wrong</option><option>Skipped</option><option>Flagged</option><option>Correct</option></select></label></div>
 <div id="exam-review" class="flow"></div>${button('simulator','All exam reports')}`);
 function review(){
  const filter=$('#exam-status').value;
  const rows=r.sections[+$('#exam-filter').value].rows.filter(row=>filter==='All'||filter===row.status||filter==='Flagged'&&row.flag);
  $('#exam-review').innerHTML=rows.map(({q,i,status,answer,flag})=>`<details><summary>${i+1}. ${esc(q.topic)} · <span class="${status==='Correct'?'green':status==='Wrong'?'bad':'muted'}">${status}</span>${flag?' · Flagged':''}</summary>
   <div class="flow"><b>${esc(q.prompt)}</b>
   <p>Your answer · ${esc(q.options[answer]??'Blank')}</p>
   <b class="green">Correct answer · ${esc(q.options[q.correct])}</b><p>${esc(q.explanation)}</p></div></details>`).join('')||'<p>No matching questions in this section.</p>'
 }
 $('#exam-filter').onchange=$('#exam-status').onchange=review;review()
}
