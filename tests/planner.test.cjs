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
for(const name of ['curriculum',...['mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','analysis','readiness','planner'].map(x=>'compiler/'+x)]){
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
