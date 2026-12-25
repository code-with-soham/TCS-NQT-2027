const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function planner(){
 const context=vm.createContext({document:{addEventListener(){}},done:()=>false,esc:String,
  button:(action,label)=>'<button data-action="'+action+'">'+label+'</button>'});
 const run=s=>vm.runInContext(s,context);
 for(const file of ['curriculum',...['cases','backlog','topic-drills','arena-bank','foundations','previous','arjun','arena','planner'].map(f=>'compiler/'+f),'sync-merge']){
  run(fs.readFileSync(path.resolve(__dirname,'..',file+'.js'),'utf8'));
 }
 run('const state={arena:{}}');
 run(`function plan(){
  const timetable=Array.from({length:20},(_,index)=>({index,left:22-index,available:index===3?0:index===2?40:180,tasks:[],policy:{}}));
  applyFoundations(timetable,{});
  return timetable;
 }`);
 return run;
}
function spacedArjun(){
 const run=planner();
 run(fs.readFileSync(path.resolve(__dirname,'../compiler/spacing.js'),'utf8'));
 run(`const iso=d=>d,dayNo=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,23))/86400000);
 const date=i=>new Date(2026,11,23+i),fmt=d=>d.toDateString(),ic=()=>'';
 const score=n=>({verdicts:Array.from({length:5},(_,i)=>i<n?'Passed':'Wrong answer')});
 function questionScore(r){return r.verdicts.filter(v=>v==='Passed').length*10}
 function submit(day,n,id='ar-kn-02'){
  (state.arena[id]??={history:[]}).history.push({submitted:+date(day),result:score(n)});
 }
 Date.now=()=>+date(1);
 `);
 return run;
}
test('Arjun reviews rebuild on days 1, 3 and 7 and only count scheduled passes',()=>{
 const run=spacedArjun();
 run("submit(0,4);submit(0,5);submit(0,5,'ar-kn-05');submit(0,0,'ar-kn-48');submit(0,1,'ar-pyq-03');state.arena['ar-kn-06']={history:[]}");
 assert.equal(run('arjunReviews(0).length'),1);
 assert.deepEqual([...run('arjunReviews(0)[0].schedule.dates')],[1,3,7]);
 assert.equal(run('arjunReviews(0)[0].schedule.ready'),false);
 assert.equal(run('arjunReviews(1)[0].latest'),null);
 assert.match(run('arjunRevisionCard(true)'),/Review now/);
 assert.equal(run("paperReviewNotice(arenaById.get('ar-kn-48'))"),'');
 run('submit(1,5);submit(1,5);submit(2,5)');
 assert.equal(run('arjunReviews(2)[0].schedule.due'),3);
 run('submit(3,5)');
 assert.equal(run('arjunReviews(3)[0].schedule.due'),7);
 run('submit(7,5)');
 assert.deepEqual({...run('paperImprovement(arjunReviews(7))')},{due:0,mastered:1,reviews:3,passes:3,reviewed:1,before:4,after:5});
 assert.equal(run('arjunRevisionCard(true)'),'');
 assert.match(run('arjunRevisionCard()'),/Latest scheduled review · 5\/5/);
 run('submit(9,1)');
 assert.equal(run('arjunReviews(10)[0].schedule.ready'),true);
});
test('overdue Accenture review shifts remaining days and a partial result restarts tomorrow',()=>{
 const run=spacedArjun();
 run("submit(0,0,'ar-kn-47');submit(4,5,'ar-kn-47')");
 assert.equal(run('arjunReviews(4)[0].schedule.due'),6);
 run("submit(6,3,'ar-kn-47')");
 assert.deepEqual([...run('arjunReviews(6)[0].schedule.dates')],[7,9,13]);
 assert.deepEqual({...run('paperImprovement(arjunReviews(7))')},{due:1,mastered:0,reviews:2,passes:1,reviewed:1,before:0,after:3});
});
test('shared PYQ mock misses have one Today reminder and one history across both reports',()=>{
 const run=spacedArjun();
 run(`state.coding={history:[{mode:'pyq',ids:['ar-pyq-45','ar-pyq-46'],results:[score(2),score(5)],submitted:+date(0)}]};
 const before=JSON.stringify(state)`);
 const today=run('arjunRevisionCard(true)+paperRevisionCard(true)');
 assert.equal(today.match(/arena-question:ar-pyq-45/g)?.length,1);
 assert.match(run('paperRevisionCard()'),/Parking fee validation/);
 assert.match(run("paperReviewNotice(arenaById.get('ar-pyq-45'))"),/Shared PYQ/);
 assert.equal(run('before===JSON.stringify(state)'),true);
 run("submit(1,5,'ar-pyq-45')");
 assert.equal(run('arjunReviews()[0].schedule.due'),3);
 assert.equal(run('paperReviews()[0].schedule.due'),3);
});
test('topic swaps carry five distinct exercises, with TCS first and no Infosys or unrelated window questions',()=>{
 const run=planner();
 run('state.topicDays={1:8};const timetable=plan(), lessons=timetable.filter(d=>d.topic)');
 assert.equal(run('lessons.length'),14);
 assert.equal(run('new Set(lessons.flatMap(d=>d.topic.ids)).size'),70);
 assert.equal(run('foundationById.size'),70);
 assert.equal(run('lessons.every(d=>d.topicSet.length===5&&plannedMinutes(d)<=d.budget)'),true);
 assert.equal(run('timetable[3].topic'),undefined);
 assert.equal(run('timetable[2].run.length'),2);
 assert.equal(run('timetable[1].topicSet[0].arjun'),'Arjun · TCS #37');
 assert.equal(run('topicNext("ar-kn-37").q.id'),'ar-pyq-23');
 assert.equal(run('lessons.every(d=>lessonPapers(d.topic).length===dailyPapers[d.topic.index].length)'),true);
 assert.equal(run('lessons.flatMap(d=>d.topicSet).filter(s=>s.arjun).length'),23);
 assert.equal(run('lessons.flatMap(d=>d.topicSet).some(s=>arenaById.get(s.id).course>=48)'),false);
 assert.equal(run('lessons.filter(d=>[3,7,10,11].includes(d.topic.index)).every(d=>!d.topicSet.some(s=>s.arjun))'),true);
});
test('previous drafts and graded practice retain their slots, Arjun submissions do not reshuffle the five',()=>{
 const run=planner();
 run(`state.arena['ar-array-01']={draft:{code:'keep'},history:[]};
  const initial=plan()[1].topicSet.map(s=>s.id);
  state.arena['ar-kn-05']={draft:{code:'also keep'},history:[{result:{verdicts:Array(5).fill('Passed')}}]};
  function questionScore(r){return r.verdicts.filter(v=>v==='Passed').length*10}
 `);
 assert.equal(run('initial[0]'),'ar-array-01');
 assert.equal(run('initial[1]'),'ar-kn-05');
 assert.equal(run('plan()[1].topicSet.map(s=>s.id).join()===initial.join()'),true);
 assert.equal(run('plan()[1].topicSet[1].complete'),true);
 assert.equal(run('state.arena["ar-array-01"].draft.code'),'keep');
});
test('Arjun reporting counts retries and shared IDs once, excludes drafts and Infosys',()=>{
 const run=planner();
 run(`const studyPlan=plan(),today=()=>1;
 function questionScore(r){return r.score}
 const grade=(...scores)=>({history:scores.map(score=>({result:{score}}))});
 state.arena={'ar-array-04':grade(20,50),'ar-kn-02':grade(40),'ar-kn-48':grade(50),
  'ar-kn-47':grade(50),'ar-kn-05':grade(),'ar-pyq-03':grade(50)};
 `);
 const html=run('arjunReport()');
 for(const label of ['2/45','93%','1/3','4 submissions · 1 to retry','1/3 Arjun solved','Retry Two Sum','1/44 solved'])assert.ok(html.includes(label),label);
 assert.equal(run('paperStats().attempted'),1);
});
test('every course number resolves once, reusing original exercises without changing scheduled banks',()=>{
 const run=planner();
 const numbers=run('[...arjunBank.map(q=>q.course),36,...Object.keys(arjunLinks).map(Number),...Object.keys(arjunReview).map(Number)]');
 assert.deepEqual([...numbers].sort((a,b)=>a-b),Array.from({length:62},(_,i)=>i+1));
 assert.equal(run('arenaBank.length'),211);
 assert.equal(run('previousBank.length'),46);
 assert.equal(run('arenaById.size'),260);
 assert.match(run('problemFor(days[25].tasks.find(t=>t.key)).prompt'),/prime factors/);
 const html=run('arjunCard()');
 const actions=Array.from(html.matchAll(/data-action="([^"]+)"/g),m=>m[1]);
 assert.equal(actions.length,55);
 assert.equal(new Set(actions).size,55);
 assert.equal(actions.filter(x=>x.startsWith('task:')).length,1);
 assert.equal((html.match(/Review only/g)||[]).length,6);
 assert.equal(run('JSON.stringify(state.arena)'),'{}');
});
test('all adaptations have complete independent fixtures, hints and local reference code',()=>{
 const run=planner();
 for(const q of run('arjunBank')){
  assert.ok(run('practiceTopics["'+q.skill+'"]'));
  assert.equal(q.tests.length,5);
  assert.equal(new Set([q.sample,q.worked,...q.tests].map(row=>row[0])).size,7);
  assert.ok(q.hints.every(Boolean));
  assert.match(q.solution,/int main\(\)/);
 }
});
test('original and course drafts coexist, no writes on course rendering or validation',()=>{
 const run=planner();
 run("for(const id of ['ar-array-04','ar-kn-02','ar-pyq-45'])state.arena[id]={draft:{code:id,note:'keep',stdin:'x',expected:'y'},history:[]}");
 const before=run('JSON.stringify(state)');
 assert.equal(run('validArena(state.arena)'),true);
 assert.match(run('arjunCard()'),/Draft/);
 assert.equal(run('JSON.stringify(state)'),before);
 assert.equal(run("validArena({'ar-kn-36':state.arena['ar-kn-02']})"),false);
});
test('concurrent old and new drafts merge, competing course edits stay conflicts',()=>{
 const run=planner();
 run(`
  const rec=code=>({draft:{code,note:'',stdin:'',expected:''},history:[]});
  const base=studySnapshot({data:{},notes:{},mocks:[],arena:{'ar-array-04':rec('old')}});
  const local=studySnapshot(base),remote=studySnapshot(base);
  local.arena['ar-kn-02']=rec('local solution');
  remote.arena['ar-array-04'].draft.note='cloud note';
  const result=mergeStudy(base,local,remote);
 `);
 assert.equal(run('result.conflicts.length'),0);
 assert.equal(run("result.merged.arena['ar-kn-02'].draft.code"),'local solution');
 assert.equal(run("result.merged.arena['ar-array-04'].draft.note"),'cloud note');
 assert.equal(run('validArena(result.merged.arena)'),true);
 assert.ok(run("remote.arena['ar-kn-02']=rec('other solution'); mergeStudy(base,local,remote).conflicts.length"));
});
