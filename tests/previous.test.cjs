const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function bank(){
 const ctx=vm.createContext({document:{addEventListener(){}},state:{arena:{}},codingTopics:{}});
 const run=s=>vm.runInContext(s,ctx);
 for(const name of ['arena-bank','foundations','previous','arena']){
  run(fs.readFileSync(path.join(__dirname,'../compiler/'+name+'.js'),'utf8'))
 }
 return run
}
test('previous-year index covers all source entries once with independent fixtures',()=>{
 const run=bank();
 const list=run('previousGroups.flatMap(g=>g.questions)');
 assert.equal(list.length,46);
 assert.equal(new Set(list.map(q=>q.id)).size,46);
 assert.equal(list.filter(q=>q.year===2023).length,5);
 assert.equal(list.filter(q=>q.year===2026).length,6);
 for(const q of list){
  assert.equal(q.tests.length,5);
  assert.ok(q.page && q.solution.includes('int main()'));
  const cases=[q.sample,q.worked,...q.tests];
  assert.ok(cases.every(c=>c.length===2&&c.every(s=>s.trim())));
  assert.equal(new Set(cases.map(([input])=>input)).size,7,q.title)
 }
 assert.equal(run('arenaById.size'),211)
});
test('daily five include matching past papers and recommendations stay on topic',()=>{
 const run=bank();
 assert.equal(run('new Set(foundationTopics.flatMap(t=>t.ids)).size'),70);
 assert.equal(run('foundationTopics.flatMap(lessonPapers).length'),21);
 assert.ok(run('foundationTopics.every(t=>t.ids.length===5 && t.ids.every(id=>foundationById.get(id)===t) && lessonPapers(t).length===[2,2,2,2,2,2,2,2,2,1,0,0,1,1][t.index] && lessonPapers(t).every(q=>previousLessons[t.index].includes(q.no)))'));
 assert.ok(run('previousLessons.flat().every(id=>previousBank[id-1])'));
 assert.ok(run('rankArena([]).every(r=>!r.q.no)'));
 assert.ok(run('previousGroups.every(g=>g.questions.every(q=>!previousNext(q)||g.questions.includes(previousNext(q).q)))'))
});

test('PYQ stats separate first and latest results, ignoring drafts and regular exercises',()=>{
 const run=bank();
 run(`function questionScore(r){return r.verdicts.filter(v=>v==='Passed').length*10}
 function record(...scores){return {history:scores.map(n=>({result:{verdicts:Array.from({length:5},(_,i)=>i<n?'Passed':'Failed')}}))}}
 state.arena[previousBank[2].id]=record(4,5);
 state.arena[previousBank[33].id]=record(5);
 state.arena[previousBank[18].id]={draft:'unfinished'};
 state.arena[foundationTopics[0].ids[0]]=record(1);`);
 assert.deepEqual({...run('paperStats()')},{total:46,attempted:2,submissions:3,solved:2,firstPass:1,recovered:1,firstCases:9,passed:10,cases:10,accuracy:100});
 assert.equal(run('paperStats(lessonPapers(foundationTopics[0])).recovered'),1);
 assert.equal(run('paperStats(lessonPapers(foundationTopics[0])).attempted'),1);
});

function spacedBank(){
 const run=bank();
 run(fs.readFileSync(path.join(__dirname,'../compiler/spacing.js'),'utf8'));
 run(`const iso=d=>d,dayNo=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,23))/86400000);
 function questionScore(r){return r.verdicts.filter(v=>v==='Passed').length*10}
 function submit(day,score,q=previousBank[0]){
  (state.arena[q.id]??={history:[]}).history.push({submitted:+new Date(2026,11,23+day,12),
   result:{verdicts:Array.from({length:5},(_,i)=>i<score?'Passed':'Failed')}})
 }`);
 return run
}
test('PYQs return on local days 1, 3 and 7, with early passes excluded from improvement',()=>{
 const run=spacedBank();
 run('submit(0,5,previousBank[1]);submit(0,0,arenaBank[0]);submit(0,4);submit(0,5)');
 assert.equal(run('paperReviews(0).length'),1);
 assert.equal(run('paperReviews(0)[0].schedule.ready'),false);
 assert.equal(run('paperReviews(1)[0].schedule.ready'),true);
 assert.equal(run('paperImprovement(paperReviews(1)).reviewed'),0);
 run('submit(1,5);submit(1,5)');
 assert.equal(run('paperReviews(2)[0].schedule.due'),3);
 run('submit(3,5)');
 assert.equal(run('paperReviews(4)[0].schedule.due'),7);
 run('submit(7,5)');
 assert.deepEqual({...run('paperImprovement(paperReviews(8))')},{due:0,mastered:1,reviews:3,passes:3,reviewed:1,before:4,after:5});
 run('submit(9,0)');
 assert.equal(run('paperReviews(10)[0].schedule.ready'),true);
});
test('late PYQ reviews shift future dates and another partial restarts tomorrow',()=>{
 const run=spacedBank();
 run('submit(0,0);submit(5,5)');
 assert.equal(run('paperReviews(6)[0].schedule.due'),7);
 run('submit(7,3);submit(7,5)');
 assert.deepEqual([...run('paperReviews(7)[0].schedule.dates')],[8,10,14]);
 assert.deepEqual({...run('paperImprovement(paperReviews(8))')},{due:1,mastered:0,reviews:2,passes:1,reviewed:1,before:0,after:3});
});

function timedBank(){
 const run=spacedBank();
 run('const papers=[],paperTopics=[],adaptiveBank=[];');
 for(const name of ['adaptive','analysis','readiness','revision']){
  run(fs.readFileSync(path.join(__dirname,'../compiler/'+name+'.js'),'utf8'))
 }
 return run
}
test('timed PYQs use the two lowest eligible skills and prefer unseen papers',()=>{
 const run=timedBank();
 assert.ok(run('validSelection(paperMockSelection())'));
 run('submit(0,0,previousBank[36]);submit(0,2,previousBank[7]);submit(0,4,previousBank[2]);submit(0,1,previousBank[3]);const pick=paperMockSelection()');
 assert.deepEqual([...run('pick.rates')],[20,40]);
 assert.deepEqual([...run('pick.ids.map(id=>arenaById.get(id).skill)')],['numbers','maps']);
 assert.ok(run('pick.ids.every(id=>!state.arena[id]&&arenaById.get(id).tests.length===5)'));
 assert.ok(run('!validSelection({...pick,ids:[pick.ids[0],pick.ids[0]]})'));
 assert.ok(run('!validSelection({...pick,ids:[pick.ids[0],arenaBank[0].id]})'));
});
test('timed PYQ misses feed the PYQ queue and next selection only',()=>{
 const run=timedBank();
 run(`const first=paperMockSelection();
 state.coding={history:[{...first,submitted:Date.now(),results:[1,4].map(n=>({verdicts:Array.from({length:5},(_,i)=>i<n?'Passed':'Wrong answer')}))}]};`);
 assert.equal(run('paperReviews().length'),2);
 assert.equal(run('paperStats().attempted'),0);
 assert.equal(run('revisionItems().length'),0);
 assert.equal(run('assessCoding(state.coding)'),null);
 assert.deepEqual([...run('paperMockSelection().rates')],[20,80]);
 assert.ok(run('paperMockSelection().ids.every(id=>!first.ids.includes(id))'));
});
