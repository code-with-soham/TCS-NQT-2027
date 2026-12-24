const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function load(){
 const ctx=vm.createContext({document:{addEventListener(){}},codingTopics:{},state:{},date:i=>new Date(2026,11,23+i),iso:d=>d.toISOString().slice(0,10)});
 const run=s=>vm.runInContext(s,ctx);
 for(const file of ['arena-bank','foundations','previous','arena','planner'])run(fs.readFileSync(path.join(__dirname,'../compiler',file+'.js'),'utf8'));
 run('function plan(){const days=Array.from({length:22},(_,index)=>({index,left:23-index,available:index===3?0:index===2?40:null,tasks:[],policy:{}}));applyFoundations(days,{});return days}');
 return run;
}
test('14 topic days each have five unique graded questions and lesson material',()=>{
 const run=load();
 assert.equal(run('foundationTopics.length'),14);
 assert.equal(run('foundationById.size'),70);
 assert.ok(run('foundationTopics.every(t=>t.lesson&&t.trace&&t.code&&paperLinks[t.index]&&t.ids.length===5&&t.ids.every(id=>{const q=arenaById.get(id);return q.tests.length===5&&q.sample.length===2&&q.prompt.length>160}))'));
 assert.ok(run('foundationTopics[6].ids.every(id=>arenaById.get(id).solution.includes("unordered_map"))'));
 assert.ok(run('foundationTopics[10].ids.every(id=>+id.slice(-2)<9)&&foundationTopics[11].ids.every(id=>+id.slice(-2)>8)'));
});
test('time caps, days off and swaps keep lessons together',()=>{
 const run=load();
 assert.equal(run('plan()[1].topic.name'),'Arrays');
 assert.equal(run('plan()[2].run.length'),2);
 assert.equal(run('plan()[2].topicSet.length'),5);
 assert.ok(run('!plan()[3].topic'));
 assert.equal(run('plan()[4].topic.index'),2);
 run('state.topicDays={1:6}');
 assert.equal(run('plan()[1].topic.index'),6);
 assert.equal(run('plan()[8].topic.name'),'Arrays');
 assert.equal(run('new Set(plan().filter(d=>d.topic).map(d=>d.topic)).size'),14);
 assert.ok(run('plan().filter(d=>d.topic).every(d=>plannedMinutes(d)<=d.budget&&d.run.every(t=>d.topic.ids.includes(t.id)))'));
 assert.equal(run('topicNext("ar-array-01").q.id'),'ar-array-02');
});
