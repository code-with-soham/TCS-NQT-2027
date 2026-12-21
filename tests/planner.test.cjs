const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const start=Date.UTC(2026,11,23);
const records={};
const app=vm.createContext({
 document:{addEventListener(){}},state:{},
 data:t=>records[t.id]||{},done:t=>!!records[t.id]?.done,
 iso:d=>d.toISOString().slice(0,10),dayNo:s=>(Date.parse(s)-start)/86400000,
 pad:i=>String(i).padStart(2,'0')
});
for(const name of ['curriculum',...['mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','analysis','readiness','planner','backlog'].map(x=>'compiler/'+x)]){
 const file=path.join(__dirname,'../',name+'.js');
 vm.runInContext(fs.readFileSync(file,'utf8'),app,{filename:file})
}
const weak=[{skill:'strings',rate:20,weak:true},{skill:'windows',rate:40,weak:true},{skill:'rules',rate:70,weak:true}];
const at=d=>start+d*86400000+20000000;
function plan(score,target=23,now=0,last=-1,overrides={}){
 const options={target,now,items:[],metric:score===null?null:{score,accuracy:score,revision:100,provisional:false},
  coding:{history:score===null?[]:[{submitted:at(last)}]},...overrides};
 return app.buildStudyPlan(weak,now,options)
}
test('starts with assessment and a fixed paper for untested students',()=>{
 const d=plan(null)[0];
 assert.equal(d.run[0].action,'coding');
 assert.equal(d.run[0].min,90);
 assert.equal(d.run[0].complete,false)
});
test('weak topics, readiness and remaining days adjust practice and pacing',()=>{
 const low=plan(40),close=plan(80),high=plan(85);
 assert.equal(low[0].extra.length,2);
 assert.equal(low[0].run[0].skill,'strings');
 assert.equal(close[0].extra.length,1);
 assert.equal(high[0].policy.maintain,true);
 assert.equal(high.find(d=>d.graded).index,4);
 assert.equal(close.find(d=>d.graded).index,2);
 assert.equal(low.find(d=>d.graded).index,3);
 assert.equal(low[3].run.find(t=>t.kind==='mock').action,'adaptive');
 assert.equal(plan(40,6).find(d=>d.graded).index,1);
 assert.equal(plan(95,23,0,-1,{metric:{score:95,provisional:true}})[0].policy.maintain,false)
});
test('all target dates respect the taper, keep the course intact and avoid duplicate drills',()=>{
 for(const target of [0,1,2,4,10,15,23,32,44,48]){
  for(const score of [null,0,69,70,84,85,100]){
   const days=plan(score,target);
   const ids=days.flatMap(d=>d.extra.map(t=>t.id));
   assert.equal(new Set(ids).size,ids.length);
   assert.equal(days.flatMap(d=>d.tasks).filter(t=>!t.skill).length,220);
   for(const d of days){
    const minutes=d.run.reduce((sum,t)=>sum+t.min,0);
    assert.ok(minutes<=(d.left<=0?0:d.left===1?45:d.left===2?90:d.left<=7?150:190));
    if(d.left<=2)assert.ok(!d.graded);
    if(d.left<=0)assert.equal(d.extra.length,0);
    if(d.left>0)assert.ok(d.run.length);
    assert.equal(d.optional.length+d.run.filter(t=>!t.kind).length,d.tasks.length)
   }
  }
 }
});
test('opened drills remain available on the same day even after rescheduling',()=>{
 const drill=plan(40)[0].extra[0];
 records[drill.id]={assignedDay:0,code:'my draft'};
 try{
  const days=app.buildStudyPlan([],0,{now:0,target:0,items:[],metric:null});
  assert.ok(days[0].optional.some(t=>t.id===drill.id));
  assert.equal(days.flatMap(d=>d.tasks).filter(t=>t.id===drill.id).length,1);
  assert.equal(records[drill.id].code,'my draft')
 }finally{delete records[drill.id]}
});
test('due reviews take priority, and a submitted mock counts automatically',()=>{
 const items=Array.from({length:5},(_,i)=>({id:'p'+i,q:{title:'question'},schedule:{round:0,due:0,ready:true,dates:[0,2,6],visits:new Map()}}));
 const attempt={paper:0,start:at(0)-100000,submitted:at(0),results:[{verdicts:['Passed']},{verdicts:[]}]};
 const d=plan(70,20,0,0,{items,coding:{history:[attempt]}})[0];
 assert.equal(d.run[0].kind,'review');
 assert.equal(d.moreReviews,2);
 assert.equal(d.run.find(t=>t.kind==='mock').complete,true);
 const active=plan(70,20,0,0,{items,coding:{current:{paper:2},history:[attempt]}})[0];
 assert.equal(active.run[0].kind,'mock');
 assert.equal(active.run[0].complete,false)
});

test('sync keeps the most recent forecast per day and accepts older saves',()=>{
 const older=app.recordForecast(plan(40),0,0);
 const newer=app.recordForecast(plan(75,23,2,1,{log:older}),2,2,older);
 assert.ok(app.validPlanLog(undefined));
 assert.ok(app.validPlanLog(newer));
 const merged=app.mergeForecasts({},newer,older);
 assert.equal(merged[0].from,0);
 assert.equal(merged[2].from,2);
 assert.equal(merged[3].from,2);
 assert.ok(app.validPlanLog(merged));
 merged[2].carry=['2-0'];
 assert.equal(app.validPlanLog(merged),false)
});
test('closed days carry only the recorded requirements and keep original IDs',()=>{
 const seed=plan(40);
 const log=app.recordForecast(seed,0,0);
 const drill=seed[0].extra[0];
 const optional=seed[0].optional[0];
 records[log[0].ids.at(-1)]={done:true};
 try{
  const schedule=plan(40,23,3,2,{log});
  const all=schedule.backlog.pending.map(t=>t.id);
  assert.ok(!all.includes(optional.id));
  assert.ok(!all.includes(log[0].ids.at(-1)));
  assert.ok(all.includes(drill.id));
  assert.equal(schedule.flatMap(d=>d.tasks).filter(t=>t.id===drill.id).length,1);
  assert.equal(schedule.flatMap(d=>d.carry).filter(t=>t.id===drill.id).length,1);
  assert.equal(schedule.flatMap(d=>d.carry).find(t=>t.id===drill.id).day,0)
 }finally{delete records[log[0].ids.at(-1)]}
});
test('long absences never duplicate tasks, override protected steps or exceed time limits',()=>{
 for(const now of [1,6,15,28,39,43]){
  for(const score of [null,45,70,90]){
   for(const target of [now+1,now+5,now+16,44]){
    const seed=plan(score,target);
    const log=app.recordForecast(seed,0,0);
    const schedule=plan(score,target,now,now-1,{log});
    const ids=schedule.flatMap(d=>d.carry.map(t=>t.id));
    assert.equal(ids.length,new Set(ids).size);
    assert.equal(ids.length+schedule.backlog.waiting.length,schedule.backlog.pending.length);
    for(const d of schedule.slice(now)){
     const used=d.run.reduce((n,t)=>n+t.min,0);
     assert.ok(used<=d.policy.budget||d.full&&used<=190);
     if(d.left<=2||d.full)assert.equal(d.carry.length,0);
     if(d.left<=7||score>=70||d.graded)assert.ok(d.carry.length<=1);
     const cost=d.carry.reduce((n,t)=>n+t.min,0);
     assert.ok(cost<=(d.graded?30:d.left<=7||score>=70?45:60));
     for(const t of d.carry)assert.ok(d.run.includes(t)&&t.day<now);
     for(const t of d.extra)assert.ok(!d.carry.includes(t))
    }
   }
  }
 }
});
test('completion uses the existing slot without putting a new task in its place',()=>{
 const log={0:{ids:['0-0','0-3','0-4'],carry:[],from:0}};
 const days=plan(75,23,1,0,{log});
 const t=days[1].carry[0];
 assert.ok(t);
 const nextLog=app.recordForecast(days,1,1,log);
 records[t.id]={done:true,opened:true};
 try{
  const after=plan(75,23,1,0,{log:nextLog});
  assert.equal(after[1].carry.length,1);
  assert.equal(after[1].carry[0].id,t.id);
  assert.ok(!after.backlog.pending.some(x=>x.id===t.id));
  assert.ok(!plan(75,23,2,0,{log:nextLog}).flatMap(d=>d.carry).some(x=>x.id===t.id))
 }finally{delete records[t.id]}
});
test('flagged tasks outrank routine work and protected drafts cannot get displaced',()=>{
 const log={0:{ids:['0-0','0-3','0-4'],carry:[],from:0}};
 records['0-4']={review:true};
 records['1-4']={opened:true,answer:'saved'};
 try{
  const d=app.buildStudyPlan([],1,{now:1,target:23,log,items:[],
   coding:{history:[{submitted:at(0)}]},metric:{score:75,accuracy:90}})[1];
  assert.equal(d.carry[0].id,'0-4');
  assert.ok(d.run.some(t=>t.id==='1-4'))
 }finally{delete records['0-4'];delete records['1-4']}
});
test('backlog adapts when approaching exam day and returns if the date moves out',()=>{
 const log=app.recordForecast(plan(40),0,0);
 const final=plan(40,8,6,5,{log});
 assert.ok(final.backlog.pending.length>0);
 assert.equal(final.backlog.waiting.length,final.backlog.pending.length);
 assert.ok(plan(40,27,6,5,{log}).backlog.waiting.length<final.backlog.waiting.length)
});
