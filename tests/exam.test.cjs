const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function load(){
 const ctx=vm.createContext({document:{addEventListener(){}},mergeForecasts:()=>({})});
 const run=code=>vm.runInContext(code,ctx);
 for(const name of ['compiler/mock','exam-bank','papers/aptitude','papers/reasoning','papers/verbal','papers/bank','papers/compare','exam','sync-merge']){
  run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'))
 }
 run(`const a={start:1000,fullExam:newExam(1000),submitted:0,drafts:[{},{}],index:0};
  const f=a.fullExam,minute=60000;
  function snapshot(){
   return studySnapshot({version:1,data:{},notes:{},mocks:[],coding:{current:a,history:[]}})
  }`);
 return run
}
test('practice form has 80 unique items, four distinct options and explanations',()=>{
 const run=load();
 assert.equal(run("examSections.map(s=>s.questions.length).join()"),'20,25,20,15');
 assert.equal(run(`new Set(examSections.flatMap(s=>s.questions.map(q=>q.prompt))).size`),80);
 assert.ok(run(`examSections.every(s=>s.questions.every(q=>q.topic&&q.prompt&&q.options.length===4&&
   new Set(q.options).size===4&&q.options.every(Boolean)&&q.options[q.correct]&&q.explanation.length>20))`))
});
test('clock catches up across closed sections and leaves coding exactly 90 minutes',()=>{
 const run=load();
 run('advanceSections(a,1000+79*minute)');
 assert.equal(run('f.section'),3);
 assert.equal(run('a.start'),1000+75*60000);
 assert.ok(run('validFullExam(a)'));
 run('advanceSections(a,1000+230*minute)');
 assert.equal(run('a.start+mockDuration'),1000+190*60000);
 assert.ok(run('validFullExam(a)&&!inObjective(a)'))
});
test('early submission expires unused time, late confirmation cannot extend a deadline',()=>{
 const run=load();
 run('advanceSections(a,1000+3*minute,true); advanceSections(a,1000+30*minute,true)');
 assert.equal(run('f.elapsed.join()'),'180000,1500000');
 assert.equal(run('a.start'),1000+28*60000);
 assert.ok(run('validFullExam(a)'))
});
test('restore rejects future answers, illegal choices, invalid timers and premature coding submissions',()=>{
 for(const edit of ['f.answers["1-0"]=0','f.answers["0-0"]=4','f.flags["0-20"]=true','f.section=4',
  'f.at=20','f.started++','a.submitted=1000','f.form=2','f.answers=[]']){
  assert.ok(!load()(edit+';validFullExam(a)'),edit)
 }
});
test('practice scoring distinguishes wrong and skipped answers, counts flagged answers and awards partial coding credit',()=>{
 const run=load();
 run(`advanceSections(a,1000+100*minute);
  a.results=[{verdicts:['Passed','Wrong answer']},{verdicts:['Passed']}];
  f.flags['0-0']=true;f.answers['0-0']=examSections[0].questions[0].correct;
  f.answers['2-1']=(examSections[2].questions[1].correct+1)%4;
  const r=fullStats(a)`);
 assert.equal(run('[r.points,r.max,r.correct,r.wrong,r.skipped,r.accuracy].join()'),'21,180,1,1,78,50%');
 assert.ok(run('r.sections[0].rows[0].flag'));
 run(`examSections.forEach((s,i)=>s.questions.forEach((q,j)=>f.answers[examKey(i,j)]=q.correct));
  a.results.forEach(r=>r.verdicts=Array(5).fill('Passed'))`);
 assert.equal(run('fullStats(a).percent'),100)
});
test('cloud sync combines independent answers and detects conflicting answers',()=>{
 const run=load();
 run(`const base=snapshot(),l=snapshot(),r=snapshot();
  l.coding.current.fullExam.answers['0-0']=0;
  r.coding.current.fullExam.answers['0-1']=3;
  const result=mergeStudy(base,l,r)`);
 assert.equal(run('result.conflicts.length'),0);
 assert.equal(run('Object.values(result.merged.coding.current.fullExam.answers).join()'),'0,3');
 run("r.coding.current.fullExam.answers['0-0']=2");
 assert.equal(run('mergeStudy(base,l,r).conflicts[0]'),'Exam answers')
});
test('an exam keeps its identity across section changes and cannot restart after cloud submission',()=>{
 const run=load();
 run(`const b=snapshot(),local=snapshot(),remote=snapshot();
  advanceSections(remote.coding.current,4000,true);
  const updated=mergeStudy(b,local,remote).merged.coding.current`);
 assert.equal(run('updated.start'),4000);
 run(`advanceSections(remote.coding.current,4000+100*minute);
  remote.coding.current.submitted=4000+101*minute;
  remote.coding.history.push(remote.coding.current);remote.coding.current=null;
  local.coding.current.fullExam.at=1`);
 assert.equal(run('mergeStudy(b,local,remote).merged.coding.current'),null)
});
