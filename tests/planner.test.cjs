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
 date:i=>new Date(2026,11,23+i,12),
 pad:i=>String(i).padStart(2,'0')
});
for(const name of ['curriculum',...['mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','analysis','readiness','arena-bank','arena','planner','backlog'].map(x=>'compiler/'+x)]){
 const file=path.join(__dirname,'../',name+'.js');
 vm.runInContext(fs.readFileSync(file,'utf8'),app,{filename:file})
}
const {plannedCount,plannedMinutes}=vm.runInContext('({plannedCount,plannedMinutes})',app);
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

test('custom time caps only today, including short sessions, backlog and the final week',()=>{
 for(const now of [0,5,10,19,22]){
  for(const score of [null,44,88]){
   const log=app.recordForecast(plan(score),0,0);
   for(const minutes of [0,1,12,15,20,29,30,45,60,75,89,90,105,120,180,190,240,1440]){
    const schedule=plan(score,23,now,now-4,{minutes,log});
    const d=schedule[now],used=plannedMinutes(d);
    assert.ok(used<=minutes);
    if(d.left<=7)assert.ok(used<=d.policy.budget);
    if(minutes===0)assert.equal(d.run.length,0);
    else assert.ok(used>0);
    assert.ok(!d.graded||minutes>=90);
    assert.ok(d.carry.every(t=>d.run.includes(t)));
    assert.equal(schedule[now+1].available,null);
    assert.ok(app.validPlanLog(app.recordForecast(schedule,now,now,log)))
   }
  }
 }
});
test('short warm-ups save separate credit and count against an expanded total',()=>{
 const fresh=minutes=>app.buildStudyPlan([],0,{now:0,target:23,metric:null,minutes,items:[],coding:{history:[]}})[0];
 const step=fresh(12).run[0];
 assert.equal(step.kind,'warmup');
 assert.equal(step.min,12);
 const id=step.task.id;
 records[id]={warmup:12,code:'draft'};
 try{
  const d=fresh(45);
  assert.equal(plannedCount(d),1);
  assert.equal(plannedMinutes(d),42);
  assert.ok(d.run.some(t=>t.id===id&&!app.done(t)));
  assert.equal(records[id].code,'draft')
 }finally{delete records[id]}
});
test('reviews take the available slots first and a deferred mock never resets cadence',()=>{
 const items=Array.from({length:3},(_,i)=>({id:'p'+i,q:{title:'q'+i},schedule:{round:0,due:0,ready:true,dates:[0,2,6],visits:new Map()}}));
 const budget=minutes=>plan(null,23,0,-1,{minutes,items});
 const short=budget(30);
 assert.equal(short[0].run.length,2);
 assert.ok(short[0].run.every(t=>t.kind==='review'));
 assert.equal(short[0].moreReviews,1);
 assert.equal(short[0].deferred,true);
 assert.ok(short[1].graded);
 assert.ok(!budget(134)[0].graded);
 assert.ok(budget(135)[0].graded);
 items[0].schedule.visits.set(0,{round:0,score:50});
 const done=budget(15)[0];
 assert.equal(plannedCount(done),1);
 assert.equal(done.moreReviews,2);
 assert.equal(plannedMinutes(done),15)
});
test('a running paper keeps its clock even when the new total is below 90 minutes',()=>{
 const coding={current:{paper:0,start:at(0),drafts:['draft']},history:[]};
 const small=plan(null,23,0,-1,{minutes:40,coding})[0];
 assert.ok(small.blocked);
 assert.equal(small.run.length,0);
 const larger=plan(null,23,0,-1,{minutes:90,coding})[0];
 assert.equal(larger.run.length,1);
 assert.equal(larger.run[0].kind,'mock');
 assert.equal(larger.run[0].min,90);
 assert.equal(coding.current.start,at(0));
 assert.equal(coding.current.drafts[0],'draft')
});
test('a day off leaves earlier backlog intact and creates no new required tasks',()=>{
 const log=app.recordForecast(plan(45),0,0);
 const off=plan(45,23,4,3,{minutes:0,log});
 const next=app.recordForecast(off,4,4,log);
 assert.equal(next[4].ids.length,0);
 assert.equal(next[4].carry.length,0);
 const tomorrow=plan(45,23,5,3,{log:next});
 assert.deepEqual(tomorrow.backlog.pending.map(t=>t.id),off.backlog.pending.map(t=>t.id));
 assert.ok(tomorrow[5].run.length);
 assert.ok(tomorrow.slice(5).some(d=>d.carry.length))
});

test('weekly hours repeat on local weekdays and respect an override only on the first date',()=>{
 const weekly={0:0,1:45,2:60,3:0,4:30,5:45,6:180};
 const schedule=plan(null,44,0,-1,{weekly,minutes:105});
 assert.equal(schedule[0].available,105);
 assert.ok(schedule[0].graded);
 assert.equal(schedule[7].available,0);
 assert.equal(weekly[3],0);
 for(const d of schedule.slice(1)){
  const minutes=weekly[app.date(d.index).getDay()];
  assert.equal(d.available,minutes);
  assert.ok(plannedMinutes(d)<=minutes);
  if(minutes===0)assert.equal(d.run.length,0);
  if(d.graded)assert.ok(minutes>=90);
  if(d.left<=7)assert.ok(plannedMinutes(d)<=d.policy.budget)
 }
 assert.ok(schedule.slice(1).some(d=>d.graded));
 const off=plan(null,44,3,-1,{weekly,minutes:0});
 assert.equal(off[3].run.length,0);
 assert.equal(off[10].available,180);
 assert.ok(off[10].graded)
});
test('off days shift reviews to available slots and preserve the gaps after each projected pass',()=>{
 const weekly={3:0,4:10,5:15,6:0,0:60,1:30,2:30};
 const item={id:'q',q:{title:'Q'},schedule:{round:0,due:0,ready:true,dates:[0,2,6],visits:new Map()}};
 const schedule=plan(null,23,0,-1,{weekly,items:[item]});
 const rounds=schedule.filter(d=>d.run.some(t=>t.kind==='review'));
 assert.deepEqual(Array.from(rounds,d=>d.index),[2,4,9]);
 assert.equal(schedule[1].run[0].kind,'warmup');
 assert.equal(schedule[0].moreReviews,1);
 assert.equal(item.schedule.round,0);
 assert.equal(item.schedule.due,0);
 assert.deepEqual(item.schedule.dates,[0,2,6])
});
test('rest days create no backlog and missed tasks fit later study days only',()=>{
 const weekly={0:0,1:90,2:60,3:0,4:120,5:0,6:120};
 const seed=plan(55,35,0,-1,{weekly});
 const log=app.recordForecast(seed,0,0);
 const schedule=plan(55,35,7,6,{weekly,log});
 assert.ok(schedule.backlog.pending.length);
 for(const t of schedule.backlog.pending)assert.ok(weekly[app.date(t.day).getDay()]>0);
 assert.ok(schedule.slice(7).some(d=>d.carry.length));
 for(const d of schedule.slice(7)){
  assert.ok(plannedMinutes(d)<=d.available);
  if(d.available===0)assert.equal(d.carry.length,0)
 }
 const paused=plan(55,35,7,6,{weekly:Object.fromEntries(Array.from({length:7},(_,i)=>[i,0])),log});
 assert.equal(paused.backlog.pending.length,paused.backlog.waiting.length);
 assert.ok(paused.slice(7).every(d=>!d.run.length))
});
test('multiple days off keep weak-topic drills for the next available sessions',()=>{
 const schedule=plan(35,30,0,-1,{weekly:{3:0,4:0,5:0,6:60,0:60}});
 assert.ok(schedule[3].run.some(t=>t.skill==='strings'));
 assert.ok(schedule[4].run.some(t=>t.skill==='strings'));
 assert.equal(schedule[5].available,null)
});
