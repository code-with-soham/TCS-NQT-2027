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
test('past papers stay outside the daily five and recommendations stay on topic',()=>{
 const run=bank();
 assert.ok(run('foundationTopics.every(t=>t.ids.every(id=>!arenaById.get(id).no))'));
 assert.ok(run('previousLessons.flat().every(id=>previousBank[id-1])'));
 assert.ok(run('rankArena([]).every(r=>!r.q.no)'));
 assert.ok(run('previousGroups.every(g=>g.questions.every(q=>!previousNext(q)||g.questions.includes(previousNext(q).q)))'))
});
