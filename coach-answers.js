'use strict';
// Daily chat reads the existing plan. Step numbers are display labels, not
// stable identifiers, since a graded attempt can change today's queue.
const coachPeriods=['Morning','Afternoon','Evening'];
function coachSteps(d){
 return d.run.map((task,i)=>{
  const {kind,id,action}=task;
  const key=kind==='mock'?'mock':(kind||'task')+'-'+(id||task.task?.id||action.split(':')[1]);
  const block=d.run.length<=3?i:Math.round(i*2/(d.run.length-1));
  return {key,task,num:i+1,done:stepDone(task),coding:!!kind||task.type===0,
   period:coachPeriods[block],manual:!kind||kind==='warmup'}
 })
}
function coachAttempts(state){
 const all=[];
 function push(id,source,submitted,result,code,question){
  const q=arenaById.get(id)||revisionQuestion(id);
  if(q)all.push({id,source,submitted,result,code,question,q,key:id+'@'+submitted,passed:questionScore(result)/10})
 }
 for(const a of state.coding?.history||[])a.results.forEach((r,i)=>
  push(questionId(a,i),a.fullExam?'Full exam':a.mode==='pyq'?'PYQ mock':'Mock',a.submitted,r,a.drafts[i].code,i+1));
 for(const [source,records] of [['Revision',state.coding?.revisions],['Arena',state.arena]]){
  for(const [id,rec] of Object.entries(records||{}))
   for(const a of rec.history)push(id,source,a.submitted,a.result,a.code)
 }
 return all.sort((a,b)=>b.submitted-a.submitted)
}
function coachReply(text,actions=[]){return {text,actions}}
function coachSummary(steps){
 const left=steps.filter(s=>!s.done),n=steps.length-left.length;
 const min=left.reduce((v,s)=>v+s.task.min,0);
 return steps.length?`${n} of ${steps.length} steps complete · ${min?duration(min)+' planned work left':'All done'}`:'No required steps'
}
function coachLine(s){
 return `${s.done?'✓':'○'} Step ${s.num} · ${s.task.pyq?'PYQ · ':''}${s.task.title} · ${s.task.min} min`
}
function coachAction(s){
 return [s.done?'Review step '+s.num:'Open step '+s.num,'open:'+s.key]
}
function coachDetail(s,ctx){
 ctx.step=s.key;ctx.attempt=null;ctx.run=null;
 const t=s.task,desc=[coachLine(s),s.period+' · '+(s.done?'Completed':'Pending')];
 const actions=[coachAction(s)];
 if(t.kind==='mock'){
  desc.push(t.complete?t.detail:state.coding?.current?'Resume your running exam. Its clock is still counting down.':'Open the mock and start the timer when ready. Solve both C++ problems, run their samples and submit both drafts. The grader records this step automatically.')
 }else if(t.kind==='arena'){
  const score=arenaScore(arenaById.get(t.id));
  desc.push(t.detail+'. '+(score===null?'Run the sample first, then submit to all five hidden tests.':score===50?'All five cases passed.':`Your latest submission passed ${score/10}/5. Retry the failed cases and submit again to finish.`));
  if(score!==null&&score<50)actions.push(['Why did it fail?','latest:'+t.id])
 }else if(t.kind==='review'||t.kind==='retry'){
  desc.push(t.detail+'. '+(t.complete?'Open your score history to compare solutions.':'Try it from memory. Run a small edge case, then submit to the hidden tests to record the retry.'))
 }else if(t.kind==='warmup'){
  desc.push(t.detail+'. Write down the input, expected output and a short approach. This only checks off the warm-up.')
 }else if(t.type===0){
  const q=problemFor(t);
  desc.push(q.prompt,'Start with the sample. Trace one edge case by hand, write your C++ solution and run the tests. Then mark this practice task done.')
 }else if(t.type===5){
  desc.push('Work through the four 25-minute objective sections. You can open the simulator from this task. Only a graded coding submission counts toward the coding mock.')
 }else{
  desc.push(categories[t.type]+' · '+t.quiz[1],`Use Check answer, then practise ${priority.includes(t.topic)?15:10} questions on this topic. Record the number you attempted and note your hardest mistake.`)
 }
 if(!s.done&&s.manual)actions.push(['Mark step '+s.num+' done','done:'+s.key]);
 if(s.done)actions.push(['Next step','ask:Next step']);
 return coachReply(desc.join('\n\n'),actions)
}
function coachPlan(d,steps,ctx,filter='today'){
 const period=coachPeriods.find(p=>p.toLowerCase()===filter);
 const subset=steps.filter(s=>period?s.period===period:filter==='coding'?s.coding:filter==='aptitude'?!s.coding:
  filter==='completed'?s.done:filter==='pending'?!s.done:filter==='revision'?['retry','review'].includes(s.task.kind):true);
 const next=subset.find(s=>!s.done);
 ctx.step=next?.key||null;ctx.attempt=null;ctx.run=null;
 if(!steps.length)return coachReply(d.left<=0?'Your target date has arrived or passed. There are no required study steps today.':
  d.available===0?'Today is a scheduled day off. There are no required steps.':
  'No tasks fit today’s remaining study time. Your other practice is still available.',[['Progress','ask:Progress'],['View dashboard','today']]);
 const label=period||({today:'Today',coding:'Coding',aptitude:'Aptitude & verbal',revision:'Revision',completed:'Completed',pending:'Remaining'})[filter];
 if(!subset.length)return coachReply(label+' · Nothing in this part of today’s plan. '+coachSummary(steps),[['All steps','ask:Today'],['Next step','ask:Next step']]);
 const lines=[(d.topic?d.topic.name+' · ':'')+label+' · '+coachSummary(['completed','pending'].includes(filter)?steps:subset)];
 let block;
 for(const s of subset){
  if(!period&&s.period!==block){block=s.period;lines.push(block)}
  lines.push(coachLine(s))
 }
 if(period||filter==='today')lines.push('Suggested time blocks · Same task order');
 const actions=next?[['Guide step '+next.num,'step:'+next.key],coachAction(next)]:[['Progress','ask:Progress']];
 if(filter==='today')actions.push(['What have I completed?','ask:Completed']);
 return coachReply(lines.join('\n'),actions)
}
function coachStepHelp(step,text){
 const t=step.task,actions=[coachAction(step)];
 if(t.kind==='mock')return coachReply('Try the sample on each question first. Use the question tabs to switch between drafts. Submit both when you are ready. Detailed case feedback appears after grading.',actions);
 const q=t.kind==='arena'?arenaById.get(t.id):t.kind==='review'||t.kind==='retry'?revisionQuestion(t.action.split(':')[1]):
  t.kind==='warmup'||t.type===0?problemFor(t.task||t):null;
 if(!q)return coachReply(t.type===5?'Work through each timed section in order. Review skipped answers after submission.':
  t.quiz[1]+'\n\nTry the quick check in the task first. Check answer will explain the reasoning. Then practise the same topic and record your attempts.',actions);
 const [input,output]=q.worked||q.sample||q.cases[0];
 const hint=q.hints?.[0]||q.hint||q.advice||'Write down what changes as you read each value, and check how ties or boundaries affect the answer.';
 return coachReply(t.title+'\n\n'+hint+'\n\nPublic example\nInput\n'+input+'\nExpected output\n'+output+'\n\nTrace this by hand before running it. '+(/example/.test(text)?'Repeat with one input changed.':''),actions)
}
function coachProgress(d,steps,rows){
 const todayRows=rows.filter(e=>localDay(e.submitted)===localDay());
 const latest=todayRows[0],m=d.metric;
 const lines=[coachSummary(steps)];
 for(const coding of [true,false]){
  const list=steps.filter(s=>s.coding===coding);
  if(list.length)lines.push((coding?'Coding':'Aptitude & verbal')+' · '+list.filter(s=>s.done).length+'/'+list.length+' steps done')
 }
 const completed=steps.filter(s=>s.done).map(s=>s.task.title);
 if(completed.length)lines.push('\nCompleted · '+completed.join(', '));
 if(latest){
  const passed=todayRows.reduce((n,r)=>n+r.passed,0);
  lines.push(`\nGraded today · ${passed}/${todayRows.length*5} cases passed across ${todayRows.length} coding submissions, including retries.`);
  lines.push(...todayRows.slice(0,5).map(coachAttemptLabel))
 }else lines.push('\nNo graded coding submissions today.');
 lines.push(m?`\nCoding readiness · ${m.score}/100${m.provisional?' (provisional)':''}. ${m.score<85?85-m.score+' points to 85.':'85+ reached.'}`:'\nComplete a graded coding mock to measure readiness.');
 const actions=[['Next step','ask:Next step']];
 if(todayRows.some(r=>r.passed<5))actions.push(['Today’s mistakes','ask:Errors today']);
 return coachReply(lines.join('\n'),actions)
}
function coachAttemptLabel(e){
 return `${e.source}${e.question?' Q'+e.question:''} · ${e.q.title} · ${e.passed}/5`
}
function coachCaseCause(r,i){
 if(r.caseCauses?.[i])return r.caseCauses[i];
 // Older results only have a combined set of categories. Attribute a
 // category to a case only when unambiguous.
 if(r.causes?.length===1&&r.verdicts.filter(v=>v!=='Passed').length===1)return r.causes[0];
 return {'Wrong answer':'value','Output format':'format','Runtime error':'runtime','Time limit':'timeout','Output limit':'outputLimit'}[r.verdicts[i]]
}
function coachExplain(e,ctx,caseNo=null,mode='why'){
 const {q,result:r,code}=e;
 ctx.attempt=e.key;ctx.caseNo=caseNo;ctx.step=null;ctx.run=null;
 const lines=[coachAttemptLabel(e),displayAttempt({start:e.submitted})];
 const actions=[];
 if(e.source==='Arena')actions.push(['Open problem','retry:'+e.id]);
 else if(e.passed<5)actions.push(['Retry in revision','retry:'+e.id]);
 const later=coachAttempts(state).find(v=>v.id===e.id&&v.submitted>e.submitted);
 if(later)lines.push(`Later attempt · ${later.passed}/5 passed.`);
 const missed=r.verdicts.flatMap((v,i)=>v==='Passed'?[]:[i]);
 if(!missed.length)return coachReply(lines.join('\n')+'\nAll five hidden cases passed.',[['Next step','ask:Next step']]);
 if(caseNo!==null&&(!Number.isInteger(caseNo)||caseNo<1||caseNo>5))return coachReply('Select a test case from 1 to 5.');
 if(caseNo&&r.verdicts[caseNo-1]==='Passed')return coachReply(lines.join('\n')+`\nCase ${caseNo} passed. The missed cases were ${missed.map(i=>i+1).join(', ')}.`,[['Explain missed cases','explain:'+e.key]]);
 if(mode==='example'){
  const [input,expected]=q.worked||q.sample;
  if(e.id==='0-0'&&missed.some(i=>r.verdicts[i]==='Wrong answer'&&/64-bit/.test(q.tests[i]?.[2]))){
   lines.push('\nTry this separate example in Custom input.\nInput\n500000000\nExpected output\n2499999340',
    'The first 300 units and fee cost 840. The remaining 499,999,700 units cost 2,499,998,500. That product exceeds the signed 32-bit maximum of 2,147,483,647. Try 5LL * (units - 300) and keep the total in long long.');
   return coachReply(lines.join('\n'),actions)
  }
  lines.push(`\nPublic example\nInput\n${input}\nExpected output\n${expected}`);
  lines.push('Trace the variables after each iteration. Run this example with Custom input, then change one boundary at a time. Hidden inputs stay private.');
  return coachReply(lines.join('\n'),[...actions,['Explain the error','explain:'+e.key]])
 }
 if(r.diagnostic){
  const issue=compileIssue(r.diagnostic);
  lines.push('\nCompilation failed before the cases could run.',issue.title+(issue.line?' · Line '+issue.line:''),issue.why,issue.fix)
 }else if(r.verdicts.includes('Unanswered')){
  lines.push('\nNo solution was submitted. Read the input format, write the smallest solution that handles the sample, then test one boundary.')
 }else{
  lines.push('\n'+missed.map(i=>'Case '+(i+1)+' · '+r.verdicts[i]).join('\n'));
  const chosen=caseNo?[caseNo-1]:missed;
  const seen=new Set();
  for(const i of chosen){
   const kind=coachCaseCause(r,i),guide=debugGuide[kind];
   if(guide&&!seen.has(kind)){
    seen.add(kind);
    lines.push('\n'+guide[0]+' · '+guide[1],guide[2]);
    const suspect=sourceCheck(code,kind);
    if(suspect)lines.push('Possible issue on line '+suspect.line+' · '+suspect.tip)
   }
   const hint=q.tests[i]?.[2];
   if(hint&&r.verdicts[i]==='Wrong answer')lines.push('Case '+(i+1)+' checks · '+hint)
  }
  const hint=q.advice||q.hints?.[mode==='fix'?1:0];
  if(hint)lines.push('\nFor this problem · '+hint);
  if(!caseNo&&missed.length>1)lines.push('\nAsk about a particular case, for example “Why case '+(missed[0]+1)+'?”');
  if(r.verdicts.includes('Wrong answer'))lines.push('The verdict identifies a mismatch. The exact cause needs a reproducible example.')
 }
 if(mode==='fix'){
  const hint=chosenFix(e,caseNo);
  lines.push('\n'+hint)
 }
 actions.push(['Show example','example:'+e.key]);
 if(mode!=='fix')actions.push(['How to fix','fix:'+e.key]);
 return coachReply(lines.join('\n'),actions)
}
function chosenFix(e,caseNo){
 const code=e.code.split('\n');
 const hints=e.result.verdicts.map((v,i)=>v==='Wrong answer'&&(!caseNo||caseNo===i+1)?e.q.tests[i]?.[2]:'').join(' ');
 if(/64-bit/.test(hints)){
  const product=e.id==='0-0'?/\*\s*5\b|\b5\s*\*/:/\*\s*\d+|\d+\s*\*/;
  const lines=code.flatMap((s,i)=>product.test(s)&&!/long long|LL\b/.test(s)?[i+1]:[]);
  return (lines.length?'Inspect multiplication on line '+lines.join(', ')+'. ':'')+'Widen before multiplying. For example, use 1LL * count * rate. Storing a product in long long after int multiplication can still overflow.'
 }
 if(/boundary|endpoints|exactly/i.test(hints))return 'For each threshold k, write the expected branch for k−1, k and k+1. Test these separately before resubmitting.';
 if(/tie/i.test(hints))return 'Try two equally good candidates. If the first must win, update only on a strict improvement.';
 return 'Change one thing at a time. Run the sample, check the smallest valid input and then resubmit. Compare the failed case numbers with this attempt.'
}

const coachWords=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
function coachParse(raw){
 const text=raw.toLowerCase().replace(/[’']/g,'').replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b/g,w=>coachWords.indexOf(w))
  .replace(/\b(first|second|third|fourth|fifth)\b/g,w=>['','first','second','third','fourth','fifth'].indexOf(w))
  .replace(/(\d+)(st|nd|rd|th)\b/g,'$1').replace(/[^a-z0-9/+]+/g,' ').trim();
 const step=text.match(/\b(?:step|task|part)\s*(\d+)\b|\b(\d+)\s*(?:step|task)\b|^(\d+)$/);
 const number=step?Number(step[1]??step[2]??step[3]):null;
 const caseNo=text.match(/\b(?:test\s*case|case|test)\s*(\d+)|\b(\d+)\s*(?:test\s*)?case\b/);
 const test=caseNo?Number(caseNo[1]??caseNo[2]):null;
 // Only an explicit completion statement can write progress. Questions,
 // negatives and ambiguous lists stay read-only.
 const completion=!['completed','finished'].includes(text)&&/^(?:i |ive |i have |just |please )*(?:(?:mark |finish |complete )?(?:step|task|part)\s*\d+ (?:as )?(?:done|completed|finished)|(?:done|finished|completed|complete|mark done)(?: with)?(?: (?:step|task|part)\s*\d+)?|mark (?:it|this) (?:as )?done)(?: (?:now |and )?(?:next|whats next|what next)(?: step)?)?$/.test(text)&&!raw.includes('?');
 const has=re=>re.test(text);
 const score=text.match(/\b([0-5])\s*(?:\/|out of |of )\s*5\b|\b([0-5])\s*(?:(?:tests?|test cases?|cases?) )?(?:was |were |have |are )?(?:passed|pass)\b/);
 const missed=text.match(/\b([0-5]) (?:out of 5 |of 5 |test cases? |tests? |cases? )?(?:failed|fail\b|didnt pass|did not pass|is not pass|was not pass)\b/);
 const result={text,number,test,score:missed&&!test?5-Number(missed[1]):score?Number(score[1]??score[2]):null};
 function intent(kind){return {...result,kind}}
 const chain=text.match(/^(?:i )?(?:step (\d+) (?:is )?(?:done|finished|completed)|(?:completed|finished) step (\d+)) (?:and |now )?(?:what (?:should |do )?i do (?:in |for )?)?step (\d+)(?: what (?:should |do )?i do| what to do)?$/);
 if(chain&&!/\?.*\b(?:step|task)/i.test(raw))return {...intent('done'),number:Number(chain[1]||chain[2]),then:Number(chain[3])};
 if(completion)return intent('done');
 if(number!==null)return intent('step');
 if(has(/\b(?:morning|afternoon|evening|night|noon)\b/)&&!has(/\b(?:error|fail|done|completed)\b/))return intent(has(/morning/)?'morning':has(/afternoon|noon/)?'afternoon':'evening');
 if(has(/\b(?:open|start|continue|resume)\b.*\b(?:step|task|session)\b/))return intent('next');
 if(has(/\b(?:last run|this run|last submission|latest attempt|dry run|testcase|sample|my code|q[12]|question [12])\b/))return intent('discuss');
 if(has(/\b(?:my mistakes|my errors|my error|my mistake|wrong answer|4\/5|why did|case \d+)\b/))return intent('discuss');
 if(has(/\b(?:how do i improve|improve this|my weak|how can i improve)\b/))return intent('improve');
 if(has(/\b(?:next|start|begin|continue|resume|now|where do i start)\b/)&&!has(/\b(?:fail|error|failed|wrong)\b/))return intent('next');
 if(has(/\b(?:today|day) (?:plan|schedule)|step by step|all steps|whole day|everything today/))return intent('today');
 if(has(/\b(?:how many|what|which)\b.*\b(?:completed|finished|done)\b/))return intent('completed');
 if(has(/\b(?:my progress|todays progress|progress today|daily progress)\b/))return intent('progress');
 if(test!==null||score||missed||has(/\b(?:errors?|bugs?|fail\w*|wrong|mistakes?|not pass\w*|didnt pass|debug|why|test cases?|mismatch|compiler?|runtime|issues?|explain|fix|solution|line|example|hint|help me with)\b/))return intent('discuss');
 if(has(/\b(?:weak\w*|improv\w*|better|focus)\b/))return intent('improve');
 if(has(/\b(?:progress|readiness|how much|how am i|summary|report|scores?|results?|performance|how did i|stats|status)\b/))return intent('progress');
 if(has(/\b(?:completed|finished|done|achieved|have i done|did i do|i did)\b/))return intent('completed');
 if(has(/\b(?:remaining|pending|left|incomplete|unfinished|backlog)\b/))return intent('pending');
 if(has(/\b(?:coding|code|programming|c\+\+|arena)\b/))return intent('coding');
 if(has(/\b(?:aptitude|apti|verbal|reasoning|maths?|quant)\b/))return intent('aptitude');
 if(has(/\b(?:revision|revise|reviews?|retry)\b/))return intent('revision');
 if(has(/\b(?:today|plan|tasks?|schedule|steps?|day|hello|hi|hey|what to do|what should i do|what do i do)\b/))return intent('today');
 return intent('help')
}
function coachDiscuss(request,ctx,rows){
 const {text,score,test}=request;
 const source=/\barena\b/.test(text)?'Arena':/\b(?:revision|retry)\b/.test(text)?'Revision':/\bmock\b/.test(text)?'Mock':null;
 const question=text.match(/\b(?:question|q)\s*([12])\b/);
 const named=rows.find(e=>text.includes(e.q.title.toLowerCase()));
 const mode=/example|sample|dry run/.test(text)?'example':/fix|improv|how|solution|hint|line/.test(text)?'fix':'why';
 const focused=rows.find(e=>e.key===ctx.attempt);
 const filter=e=>(!source||e.source===source||source==='Mock'&&e.source==='Full exam')&&
  (!question||e.question===Number(question[1]))&&(!named||e.id===named.id)&&
  (score===null||e.passed===score)&&(!/today/.test(text)||localDay(e.submitted)===localDay());
 const selected=rows.filter(filter);
 const misses=selected.filter(e=>e.passed<5);
 const follow=focused&&filter(focused)&&score===null&&!/today|last|latest|recent|all|my mistakes|my errors/.test(text);
 if(follow)return coachExplain(focused,ctx,test??(mode==='fix'?ctx.caseNo:null),mode);
 const e=score===5||named||question?selected[0]:misses[0];
 if(!e)return coachReply(score!==null?`I couldn’t find a graded ${score}/5 attempt matching that request. Open the result and choose Discuss in chat, or submit a solution to the five tests.`:
  selected.length?'The matching graded attempts passed all five tests.':'I couldn’t find matching graded attempts. Sample runs and custom tests are separate from graded submissions.',[['Progress','ask:Progress'],['Next step','ask:Next step']]);
 if(misses.length>1&&score===null&&!test&&!named&&!question&&/mistakes|errors|failed questions|all/.test(text)){
  ctx.attempt=null;
  return coachReply(`${misses.length} graded submissions with missed cases. Choose one to discuss.\n\n`+misses.slice(0,5).map((v,i)=>(i+1)+'. '+coachAttemptLabel(v)).join('\n'),
   [...misses.slice(0,5).map((v,i)=>['Discuss '+(i+1),'explain:'+v.key]),['Notebook','notebook']])
 }
 const answer=coachExplain(e,ctx,test,mode);
 if(!named&&!question&&misses.length>1)answer.actions.push(...misses.filter(v=>v.key!==e.key).slice(0,2).map(v=>[v.q.title,'explain:'+v.key]));
 return answer
}
