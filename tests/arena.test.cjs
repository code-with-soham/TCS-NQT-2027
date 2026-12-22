const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
function context(){
 const app=vm.createContext({document:{addEventListener(){}},state:{arena:{}},data:()=>({}),done:()=>false});
 for(const file of ['curriculum',...['debug','mock-bank','mock','topic-drills','adaptive-bank','adaptive','analysis','arena-bank','arena','notebook','planner','backlog'].map(n=>'compiler/'+n),'sync-merge']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../',file+'.js'),'utf8'),app,{filename:file})
 }
 app.run=s=>vm.runInContext(s,app);
 return app
}
const draft={code:'draft',stdin:'',expected:'',note:''};
const result=v=>({verdicts:Array(5).fill(v),diagnostic:'',note:'',reviewed:false});
const attempt=(v,i)=>({submitted:i,code:'int main(){}',result:result(v)});
test('160 separate Arena problems have distinct examples, five hidden cases and full solutions',()=>{
 const app=context(),bank=app.run('arenaBank');
 assert.equal(bank.length,160);
 for(const key of ['title','id','solution','prompt'])assert.equal(new Set(bank.map(q=>q[key])).size,160);
 for(const skill of app.run('Object.keys(codingTopics)')){
  const group=bank.filter(q=>q.skill===skill);
  assert.equal(group.length,20);
  assert.equal(new Set(group.map(q=>q.level)).size,3)
 }
 for(const q of bank){
  assert.equal(q.tests.length,5);
  assert.equal(new Set([q.sample,q.worked,...q.tests].map(t=>t[0])).size,7);
  assert.ok(new Set(q.tests.map(t=>t[1])).size>1);
  assert.equal(q.hints.length,2);
  assert.ok(q.solution.includes('int main()')&&q.time&&q.space);
  assert.equal(app.run('revisionQuestion')(q.id),undefined)
 }
});
test('recommendations react to a weak topic, a failed attempt and recovery',()=>{
 const app=context(),ranking=app.analyzeCoding();
 const row=ranking.find(t=>t.skill==='grids');
 row.rate=10;
 assert.equal(app.rankArena(ranking)[0].q.skill,'grids');
 const q=app.run('arenaBank[0]');
 const rec=app.state.arena[q.id]={draft,history:[attempt('Compile error',10)]};
 assert.equal(app.rankArena(ranking)[0].q.id,q.id);
 const book=app.mistakeBook(app.arenaMistakes());
 assert.equal(book.entries.length,1);
 assert.equal(book.entries[0].source,'Arena');
 assert.equal(book.open,1);
 rec.history.push(attempt('Passed',11));
 assert.equal(app.mistakeBook(app.arenaMistakes()).passed,1);
 const picks=app.arenaPicks(app.rankArena(ranking));
 assert.equal(new Set(picks.map(t=>t.q.skill)).size,3);
 assert.ok(picks.every(t=>t.q.id!==q.id))
});
test('Arena is optional when protected work occupies the budget and never repeats a planned ID',()=>{
 const app=context();
 const day=(index,budget,left=15)=>({index,budget,left,run:[],tasks:[],optional:[]});
 const list=[day(0,0),day(1,20),day(2,30),day(3,190),day(4,90),day(5,45,2),day(6,45,1)];
 list[3].full=true;
 list[4].run.push({kind:'mock',min:90});
 app.planArena(list,0,app.analyzeCoding());
 const steps=list.flatMap(d=>d.run.filter(t=>t.kind==='arena'));
 assert.equal(steps.length,2);
 assert.notEqual(steps[0].id,steps[1].id);
 assert.equal(list[4].run.length,1);
 assert.ok(list.every(d=>d.run.reduce((total,t)=>total+t.min,0)<=d.budget));
 app.state.arena[steps[0].id]={draft,day:1,history:[attempt('Passed',10)]};
 const again=[day(1,20)];
 app.planArena(again,0,app.analyzeCoding());
 assert.ok(again[0].run[0].complete);
 assert.equal(again[0].run[0].id,steps[0].id)
});
test('existing saves still validate, malformed records fail and offline histories combine',()=>{
 const app=context();
 assert.ok(app.validArena(undefined));
 const id='ar-rules-01',record={draft,day:0,history:[attempt('Wrong answer',10)]};
 assert.ok(app.run('validArena('+JSON.stringify({[id]:record})+')'));
 assert.equal(app.run('validArena({"bad":{}})'),false);
 const base=app.studySnapshot({version:1,exam:'2027-01-15',mocks:[],notes:{},data:{},arena:{[id]:record}});
 const local=structuredClone(base),remote=structuredClone(base);
 local.arena[id].history.push(attempt('Passed',30));
 remote.arena[id].history.push(attempt('Time limit',20));
 remote.arena[id].draft.note='review loops';
 const {merged,conflicts}=app.mergeStudy(base,local,remote);
 assert.equal(conflicts.length,0);
 assert.equal(merged.arena[id].draft.note,'review loops');
 assert.deepEqual(Array.from(merged.arena[id].history,a=>a.submitted),[10,20,30])
});
