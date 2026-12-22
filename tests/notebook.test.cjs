const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const app=vm.createContext({
 document:{addEventListener(){}},data:()=>({}),
 dayNo:s=>Date.parse(s)/86400000,iso:d=>d.toISOString().slice(0,10)
});
for(const name of ['debug','mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','notebook']){
 const file=path.join(__dirname,'../compiler',name+'.js');
 vm.runInContext(fs.readFileSync(file,'utf8'),app,{filename:file})
}
const single=(v='Passed')=>({verdicts:Array(5).fill(v),note:'',reviewed:false});
const fail=(i,v='Wrong answer')=>{
 const result=single();result.verdicts[i]=v;return result
};
const attempt=(submitted,a,b)=>({paper:0,submitted,drafts:[{code:'one'},{code:'two'}],results:[a,b]});
const read=coding=>app.mistakeBook(app.revisionItems(coding));

test('counts each verdict once per question submission, skipping pending and perfect work',()=>{
 const wrong=single('Wrong answer');
 const coding={history:[attempt(20,single(),single()),attempt(10,wrong,single('Compile error'))],
  revisions:{'0-0':{history:[{submitted:15,code:'retry',result:single('Wrong answer')}],pending:{submitted:30}}}};
 const book=read(coding);
 assert.equal(book.entries.length,3);
 assert.equal(book.patterns.find(p=>p.tag==='Wrong answer').hits,2);
 assert.equal(book.patterns.find(p=>p.tag==='Compile error').hits,1);
 assert.equal(book.patterns.find(p=>p.tag==='64-bit arithmetic').hits,2);
 assert.equal(book.open,0);
 assert.equal(book.passed,2);
 assert.equal(book.entries[0].source,'Revision');
 book.entries[0].e.result.note='test the limit';
 assert.equal(coding.revisions['0-0'].history[0].result.note,'test the limit');
 assert.equal(read(coding).entries.length,3)
});
test('keeps distinct verdicts and derives case skills only from wrong answers',()=>{
 const r=fail(4,'Time limit');r.verdicts[0]='Runtime error';
 const book=read({history:[attempt(10,r,single())]});
 assert.deepEqual(Array.from(book.entries[0].tags),['Runtime error','Time limit']);
 assert.equal(book.open,1);
 assert.equal(read({history:[attempt(10,single(),single())]}).entries.length,0)
});
test('a passing retry preserves errors, and a later relapse reopens the question',()=>{
 const history=[{submitted:20,code:'fixed',result:single()}];
 const coding={history:[attempt(10,fail(4),single())],revisions:{'0-0':{history}}};
 assert.equal(read(coding).passed,1);
 history.push({submitted:30,code:'again',result:fail(4)});
 const book=read(coding);
 assert.equal(book.open,1);
 assert.equal(book.passed,0);
 assert.equal(book.entries[0].e.code,'again');
 const pick=app.notebookPractice(book.entries,'64-bit arithmetic');
 assert.equal(pick.drills[0].title,'Factory shift pay');
 assert.equal(new Set(pick.drills.map(d=>d.id)).size,2);
 const fresh=app.notebookPractice(book.entries,'64-bit arithmetic',t=>({done:t.id===pick.drills[0].id}));
 assert.ok(fresh.drills.every(d=>d.id!==pick.drills[0].id))
});
test('fixed and adaptive misses recommend matching questions across the whole bank',()=>{
 const questions=vm.runInContext('[...mockQuestions.values()]',app);
 for(const q of questions){
  const a=attempt(10,single('Unanswered'),single());
  a.mode='adaptive';a.ids=[q.id,'0-1'];
  const book=read({history:[a]});
  assert.equal(book.entries.length,1);
  assert.equal(book.entries[0].x.q.id,q.id);
  const practice=app.notebookPractice(book.entries,'');
  assert.equal(practice.drills.length,2);
  assert.ok(practice.drills.every(t=>t.skill===q.skill&&t.cases.length===3))
 }
});
