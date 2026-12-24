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
