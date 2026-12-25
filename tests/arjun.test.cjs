const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function planner(){
 const context=vm.createContext({document:{addEventListener(){}},done:()=>false,esc:String,
  button:(action,label)=>'<button data-action="'+action+'">'+label+'</button>'});
 const run=s=>vm.runInContext(s,context);
 for(const file of ['curriculum',...['cases','backlog','topic-drills','arena-bank','foundations','previous','arjun','arena'].map(f=>'compiler/'+f),'sync-merge']){
  run(fs.readFileSync(path.resolve(__dirname,'..',file+'.js'),'utf8'));
 }
 run('const state={arena:{}}');
 return run;
}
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
