const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function load(){
 const ctx=vm.createContext({
  document:{addEventListener(){},querySelector(){return {addEventListener(){}}}},icons:{},
  displayAttempt:()=> 'Today',localDay:()=>0,today:()=>0,duration:m=>m+' minutes',
  stepDone:t=>!!t.complete,arenaById:new Map(),revisionQuestion:()=>null,
  questionScore:r=>r.verdicts.filter(v=>v==='Passed').length*10,
  state:{coding:{history:[]}},esc:t=>String(t).replaceAll('<','&lt;'),ic:()=>'',setTimeout,clearTimeout
 });
 const run=code=>vm.runInContext(code,ctx);
 for(const name of ['compiler/debug','compiler/runner','coach-answers','coach-ai','coach']){
  run(fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8'))
 }
 return {ctx,run}
}
test('everyday language routes to the existing plan, focus blocks and progress',()=>{
 const {ctx}=load();
 for(const [msg,kind] of [
  ['What should I do today?','today'],['What do I do in the afternoon section?','afternoon'],
  ['what about coding','coding'],['How is my progress today?','progress'],
  ['What have I completed?','completed'],['What is left?','pending'],
  ['What is my error?','discuss'],['How can I improve this part?','improve'],
  ['What should I do next?','next'],['step by step','today']
 ])assert.equal(ctx.coachParse(msg).kind,kind,msg);
 assert.equal(ctx.coachParse('step two what to do').number,2)
});
test('only explicit completion statements can check a task',()=>{
 const {ctx}=load();
 for(const msg of ['Is step three done?','step 3 done?','step 3 not done','I have not finished step 2',
  'I did not complete step 1','what did I finish?','step 2 done? step 3','step 2 and 3 done','completed']){
  assert.notEqual(ctx.coachParse(msg).kind,'done',msg)
 }
 for(const msg of ['Step 3 done','I completed step three','Done','Mark step 1 as done','Step 3 done. Step four what do I do?']){
  assert.equal(ctx.coachParse(msg).kind,'done',msg)
 }
 assert.equal(ctx.coachParse('step three done step four what to do').then,4)
});
test('natural score phrases and case numbers stay distinct',()=>{
 const {ctx}=load();
 for(const text of ['why 4/5','four passed one failed','why did one out of five fail?',
 'five test cases four was pass and one is not pass','4 out of 5 passed']){
  assert.equal(ctx.coachParse(text).score,4,text)
 }
 const req=ctx.coachParse('why did test case 5 fail?');
 assert.equal(req.test,5);assert.equal(req.score,null)
});
test('time groups preserve task order and never check graded work through chat',()=>{
 const {ctx}=load();
 const run=[{kind:'mock'},{kind:'arena',id:'ar-x'},{id:'a',type:0},{id:'b',type:3}];
 const steps=ctx.coachSteps({run});
 assert.equal(steps.map(s=>s.period).join(','),'Morning,Afternoon,Afternoon,Evening');
 assert.equal(steps.map(s=>s.task).every((t,i)=>t===run[i]),true);
 for(const s of steps.slice(0,2))assert.match(ctx.coachDone(s,{},steps).text,/can’t award/);
 assert.ok(steps.slice(2).every(s=>s.manual))
});
test('per-case feedback preserves category privacy and handles older mixed failures',()=>{
 const {ctx}=load();
 const r={verdicts:['Passed','Output format','Passed','Wrong answer','Runtime error'],
  causes:['format','numeric','zero'],caseCauses:[null,'format',null,'numeric','zero']};
 assert.ok(ctx.validDebug(r));
 assert.ok(!ctx.validDebug({...r,caseCauses:['private']}));
 assert.ok(!ctx.validDebug({...r,caseCauses:[null,'format',null,'secret','zero']}));
 assert.equal(ctx.coachCaseCause(r,3),'numeric');
 assert.equal(ctx.coachCaseCause({...r,caseCauses:undefined},3),'value');
 const e={result:r,source:'Arena',code:'int x = a / b;',submitted:1,passed:2,id:'ar',key:'ar@1',
  q:{title:'Ratios',sample:['sample-in','sample-out'],tests:Array(5).fill(['secret-input','secret-output'])}};
 const context={};
 const answer=ctx.coachExplain(e,context,5);
 assert.match(answer.text,/Division by zero/);
 assert.doesNotMatch(answer.text,/Numeric mismatch|secret/);
 assert.match(ctx.coachExplain(e,context,1).text,/Case 1 passed/);
 assert.match(ctx.coachExplain(e,context,null,'example').text,/sample-out/);
 assert.equal(context.attempt,e.key)
});
test('chat keeps the most recent matching result in focus and escapes user markup',()=>{
 const {ctx}=load();
 const q={title:'Bus seats',sample:['a','b'],tests:Array(5).fill(['private','private','Check the final window.'])};
 const r={verdicts:['Passed','Passed','Passed','Passed','Wrong answer'],causes:['numeric']};
 const e={source:'Mock',code:'',submitted:2,id:'b',key:'b@2',q,result:r,passed:4};
 const rows=[{...e,passed:3,key:'a@3',id:'a',q:{...q,title:'Other'}},e],context={};
 const ask=text=>ctx.coachDiscuss(ctx.coachParse(text),context,rows);
 assert.match(ask('why 4/5').text,/Bus seats/);
 assert.match(ask('how do i fix it').text,/Bus seats/);
 assert.match(ask('case 5').text,/final window/);
 assert.doesNotMatch(ctx.coachBubble({user:true,text:'<script>',actions:[]}),/<script>/)
});

test('AI shares fresh progress and failed case evidence without notes, code or hidden values',()=>{
 const {ctx,run}=load();
 const q={id:'x',title:'Compare',tests:[['secret input','secret output','Check 64-bit values']]};
 ctx.arenaById.set(q.id,q);
 ctx.state.arena={x:{history:[{submitted:123,code:'source code',result:{verdicts:['Wrong answer','Passed','Passed','Passed','Passed']}}]}};
 ctx.studyPlan=[{run:[{id:'1',title:'Strings',type:0,min:30,note:'secret note'}],left:14}];
 ctx.iso=()=> '2026-12-23';ctx.categories=['Coding'];ctx.topicRanking=[];
 run("chatContext={attempt:'x@123'}; chatDay=iso()");
 const s=ctx.tutorSnapshot(),info=JSON.parse(s);
 assert.doesNotMatch(s,/secret|source code/);
 assert.equal(info.discussing.errors[0].hint,'Check 64-bit values');
 assert.equal(info.casesToday.passed,4);
 assert.equal(info.steps[0].done,false);
 ctx.studyPlan[0].run[0].complete=true;
 assert.equal(JSON.parse(ctx.tutorSnapshot()).steps[0].done,true);
});
test('model output cannot create scripts or checklist controls',()=>{
 const {ctx}=load();
 const html=ctx.tutorMarkup('<button data-coach="done:1">hi</button>\n```cpp\n<script>\n```');
 assert.doesNotMatch(html,/<button|<script/);
 assert.match(html,/<pre><code>&lt;script>/)
});
