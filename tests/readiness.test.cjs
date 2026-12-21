const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

const context=vm.createContext({
 document:{addEventListener(){}},state:{},
 iso:d=>d.toISOString().slice(0,10),dayNo:s=>Date.parse(s)/86400000,
 pad:i=>String(i).padStart(2,'0')
});
for(const name of ['mock-bank','mock','spacing','revision','topic-drills','adaptive-bank','adaptive','readiness']){
 const file=path.join(__dirname,'../compiler',name+'.js');
 vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
}
const {assessCoding,readinessTrend}=context;
const day=n=>Date.UTC(2026,11,23+n,12);
const grade=n=>({verdicts:Array.from({length:5},(_,i)=>i<n?'Passed':n<0?'Unanswered':'Wrong answer')});
function mock(n,paper,x=5,y=5,time=75){
 return {paper,start:day(n)-time*60000,submitted:day(n),drafts:[{code:''},{code:''}],results:[grade(x),grade(y)]}
}
const assess=(...history)=>assessCoding({history});
test('no rating until graded, with no speed credit for fast blanks',()=>{
 assert.equal(assessCoding({current:mock(1,0),history:[]}),null);
 const m=assess(mock(1,0,-1,-1,0));
 assert.equal(m.score,0);
 assert.equal(m.speed,0)
});
test('partial credit affects points, only full solves earn accuracy and speed',()=>{
 const m=assess(mock(0,0,5,4,75));
 assert.equal(m.performance,90);
 assert.equal(m.accuracy,50);
 assert.equal(m.speed,25);
 assert.equal(m.revision,0);
 assert.equal(m.score,52);
 assert.ok(assess(mock(0,0,5,4,30)).speed>m.speed)
});
test('perfect work needs no revision credit, repeated papers stay provisional',()=>{
 const repeated=assess(mock(1,0),mock(2,0),mock(3,0));
 assert.equal(repeated.score,100);
 assert.equal(repeated.revision,null);
 assert.equal(repeated.provisional,true);
 const adaptive={...mock(3,0),mode:'adaptive',ids:['ad-grids-e1','ad-maps-e1']};
 delete adaptive.paper;
 const varied=assess(mock(1,0),mock(2,0),adaptive);
 assert.equal(varied.topics,4);
 assert.equal(varied.provisional,false);
 assert.equal(varied.label,'Ready for timed coding')
});
test('the five latest submissions count regardless of import order',()=>{
 const m=assess(mock(3,1),mock(5,4),mock(0,0,-1,-1),mock(2,2),mock(1,3),mock(4,5));
 assert.equal(m.n,5);
 assert.equal(m.performance,100);
 assert.equal(m.missed,2)
});
test('recovery, early practice, spaced passes and a relapse affect the timeline',()=>{
 const history=[],c={history:[mock(0,0,1,5)],revisions:{'0-0':{history}}};
 function retry(n,passed=5){
  history.push({submitted:day(n)+60000,result:grade(passed)});
  return assessCoding(c).revision
 }
 assert.equal(retry(0),50);
 assert.equal(Math.round(retry(1)),67);
 assert.equal(Math.round(retry(3)),83);
 assert.equal(retry(7),100);
 assert.equal(retry(8,4),0);
 const before=JSON.stringify(c),trend=readinessTrend(c);
 assert.equal(trend.length,6);
 assert.equal(trend[0].score,assessCoding(c).score);
 assert.ok(trend[0].score<trend[1].score);
 assert.equal(JSON.stringify(c),before)
});
