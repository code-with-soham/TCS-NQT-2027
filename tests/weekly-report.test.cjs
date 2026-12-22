const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const start=Date.UTC(2026,11,23);
const date=i=>new Date(2026,11,23+i,12);
const app=vm.createContext({
 document:{addEventListener(){}},state:{},date,data:()=>({}),done:()=>false,
 iso:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),
 dayNo:s=>(Date.parse(s)-start)/86400000,pad:i=>String(i).padStart(2,'0')
});
for(const file of ['curriculum',...['debug','mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','analysis','notebook','readiness','weekly-report','arena-bank','arena','planner','backlog'].map(n=>'compiler/'+n)]){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../',file+'.js'),'utf8'),app,{filename:file})
}
const planned=vm.runInContext('plannedMinutes',app);
const grade=n=>({verdicts:Array.from({length:5},(_,i)=>i<n?'Passed':'Wrong answer')});
function mock(day,paper=0,x=5,y=5){
 const submitted=+date(day);
 return {paper,start:submitted-75*60000,submitted,drafts:[{code:''},{code:''}],results:[grade(x),grade(y)]}
}
const retry=(d,n)=>({submitted:+date(d),result:grade(n),code:''});
function schedule(coding,now,opts={}){
 const reports=app.reportPair(coding,now);
 const items=app.revisionItems(coding);
 for(const x of items)x.schedule=app.reviewSchedule(x.events,now);
 return app.buildStudyPlan(app.analyzeCoding(coding),now,{now,coding,items,reports,target:35,...opts})
}
test('Monday through Sunday split at local midnight with no later attempts in historical ratings',()=>{
 const first=mock(4,0,4,5),next=mock(5,1);
 first.submitted=new Date(2026,11,27,23,59,59,999).getTime();
 first.start=first.submitted-75*60000;
 next.submitted=first.submitted+1;next.start=next.submitted-75*60000;
 const coding={history:[next,first],revisions:{'0-0':{history:[retry(5,5)]}}};
 const [current,prior]=app.reportPair(coding,5);
 assert.equal(prior.start,-2);assert.equal(prior.end,4);
 assert.equal(current.start,5);assert.equal(current.end,5);
 assert.equal(prior.metric.score,app.assessCoding({history:[first]}).score);
 assert.equal(prior.accuracy,50);
 assert.equal(prior.average,90);
 assert.equal(prior.retries,0);
 assert.equal(current.accuracy,100);
 assert.equal(current.passes,1);
 assert.equal(current.metric.score,app.assessCoding(coding).score)
});
test('week with only retries counts prior misses, preserves unmeasured mock stats and groups feedback',()=>{
 const coding={history:[mock(0,0,0,5)],revisions:{'0-0':{history:[retry(5,0),retry(6,4),retry(9,5)]}}};
 const [r]=app.reportPair(coding,6);
 assert.equal(r.retries,2);assert.equal(r.passes,0);
 assert.equal(r.accuracy,null);assert.equal(r.average,null);
 assert.equal(r.patterns.find(([tag])=>tag==='Wrong answer')[1],2);
 assert.equal(r.patterns.find(([tag])=>tag==='64-bit arithmetic')[1],2);
 assert.equal(r.topics[0].skill,'rules');
 assert.equal(r.strategy.targets[0].preferred,'drill-2');
 const [empty]=app.reportPair(coding,15);
 assert.equal(empty.strategy,null);assert.equal(empty.metric.recovered,1);
 assert.equal(app.reportPair(undefined,0)[0].metric,null)
});
test('weekly accuracy uses every mock while the rolling rating keeps its five-paper window',()=>{
 const history=Array.from({length:6},(_,i)=>mock(10-i,i,5,i===5?0:5));
 const [r]=app.reportPair({history},11);
 assert.equal(r.metric.n,5);
 assert.equal(r.attempts.length,6);
 assert.equal(r.metric.accuracy,100);
 assert.equal(r.accuracy,1100/12);
 assert.equal(r.average,550/6)
});
test('a recurring issue changes upcoming drills and cadence, and stays active across Monday',()=>{
 const coding={history:[mock(3,0,2,5),mock(1,0,2,5)]};
 const before=JSON.stringify(coding);
 for(const now of [4,5]){
  const plan=schedule(coding,now);
  const week=plan.slice(5,12);
  assert.ok(week.some(d=>d.reportDrills?.some(t=>t.id==='drill-2')));
  assert.ok(week.every(d=>d.policy.cadence===4));
  assert.equal(plan[12].strategy,undefined);
  const ids=plan.flatMap(d=>d.extra.map(t=>t.id));
  assert.equal(new Set(ids).size,ids.length)
 }
 assert.equal(JSON.stringify(coding),before)
});
test('high readiness moves to maintenance without overriding weekly time, rest days or taper',()=>{
 const coding={history:[mock(3,2),mock(2,1),mock(1,0)]};
 const [r]=app.reportPair(coding,4);
 assert.equal(r.metric.score,100);
 assert.equal(r.strategy.cadence,5);
 const weekly={0:15,1:0,2:90,3:25,4:150,5:0,6:180};
 for(const target of [9,12,35]){
  const plan=schedule(coding,4,{weekly,target});
  for(const d of plan.slice(5,12)){
   assert.ok(planned(d)<=weekly[date(d.index).getDay()]);
   if(!d.available||d.left<=0)assert.equal(d.run.length,0);
   if(d.left<=2)assert.ok(!d.graded&&!d.strategy);
   if(d.left>7)assert.equal(d.policy.cadence,5)
  }
 }
});

test('adaptive attempts count alongside fixed papers and pending work is excluded',()=>{
 const fixed=mock(0,0,5,0);
 const selection=app.adaptiveSelection({history:[fixed]});
 const adaptive={...mock(1,0,3,5),...selection};
 delete adaptive.paper;
 const coding={history:[adaptive,fixed],current:mock(2,1)};
 const [r]=app.reportPair(coding,2);
 assert.equal(r.attempts.length,2);
 assert.equal(r.average,65);
 assert.equal(r.accuracy,50);
 assert.ok(r.topics.some(row=>row.events.some(e=>e.id===selection.ids[0])));
 assert.equal(r.metric.score,app.assessCoding(coding).score)
});
