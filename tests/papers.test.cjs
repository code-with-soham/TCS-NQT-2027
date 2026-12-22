const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const app=vm.createContext({document:{addEventListener(){}},state:{coding:{history:[]}}});
const run=src=>vm.runInContext(src,app);
for(const f of ['compiler/mock-bank','compiler/mock','compiler/topic-drills','compiler/adaptive-bank','compiler/adaptive','exam-bank','papers/aptitude','papers/reasoning','papers/verbal','papers/bank','papers/coding','papers/compare','exam']){
 run(fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8'))
}
const forms=run('examPapers'),coding=run('examCoding');
test('ten distinct, complete and reproducible exam forms plus the legacy bank',()=>{
 assert.equal(forms.length,10);
 const prompts=new Set();
 for(const p of forms){
  assert.equal(p.level,p.form<=4?'Easy':p.form<=8?'Medium':'Hard');
  assert.deepEqual(Array.from(p.sections,s=>s.questions.length),[20,25,20,15]);
  assert.equal(JSON.stringify(p),run('JSON.stringify(buildPaper('+(p.form-1)+'))'));
  for(const s of p.sections)for(const q of s.questions){
   assert.ok(!prompts.has(q.prompt),q.prompt);prompts.add(q.prompt);
   assert.equal(q.options.length,4);
   assert.equal(new Set(q.options).size,4,q.prompt);
   assert.ok(q.options[q.correct]&&q.topic&&q.explanation.length>=20,q.prompt);
   assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|Infinity/)
  }
 }
 assert.equal(prompts.size,800);
 assert.ok(run('sectionsFor(newExam(1))===examSections'))
});
test('each form uses its own answer key and two stable coding IDs',()=>{
 assert.ok(run(`examPapers.every(p=>{
  const f=newExam(123,p.form);
  const a={paper:p.paper,fullExam:f,start:123,submitted:0,results:[]};
  advanceSections(a,123+100*60000);
  p.sections.forEach((s,j)=>s.questions.forEach((q,i)=>f.answers[examKey(j,i)]=q.correct));
  return validSelection(a)&&validFullExam(a)&&fullStats(a).correct===80&&
    [0,1].every(i=>mockQuestion(a,i)===examCoding[(p.form-2)*2+i])&&
    !validSelection({...a,paper:0})&&!validFullExam({...a,paper:0})
 })`));
 assert.ok(run('!validFullExam({fullExam:newExam(1,12),start:1,submitted:0,paper:110})'))
});
test('comparison skips standalone mocks, supports legacy results and distinguishes missing accuracy from zero',()=>{
 const metrics=run(`(()=>{
  function result(form,correct,seconds,passed){
   const fullExam=newExam(100,form);
   const q=sectionsFor(fullExam)[0].questions[0];
   if(correct!==null)fullExam.answers['0-0']=correct?q.correct:(q.correct+1)%4;
   return {fullExam,submitted:100+seconds*1000,results:[{verdicts:Array(passed).fill('Passed')}]}
  }
  state.coding.history=[result(11,true,200,3),{},result(1,false,100,2),result(4,null,90,1)];
  const rows=examAttempts();
  return [rows.length,rows[1].index,...examDelta(rows[0],rows[1]).map(m=>m.change),examDelta(rows[1],rows[2])[6].change]
 })()`);
 assert.deepEqual(Array.from(metrics),[3,2,11,1,0,0,0,10,100,0,100,null])
});
// Independent, small-input oracles for every published coding fixture.
function solve(i,input){
 const words=input.split(/\s+/),[n,k,...a]=words.map(Number),xs=[k,...a];
 const sum=v=>v.reduce((s,x)=>s+x,0);
 const ranges=v=>v.flatMap((_,j)=>v.slice(j).map((_,d)=>v.slice(j,j+d+1)));
 const grid=input.split('\n').slice(1);
 switch(i){
  case 0:return Math.floor(n/12)*50+n%12*3;
  case 1:{const groups=input.match(/(.)\1*/g);return [groups.length-1,Math.max(...groups.map(g=>g.length))].join(' ')}
  case 2:{const diff=BigInt(input)-BigInt(Array.from(input).reverse().join(''));return diff<0n?-diff:diff}
  case 3:{const bundles=sum([...new Set(xs)].map(y=>Math.floor(xs.filter(x=>x===y).length/3)));return bundles+' '+(n-3*bundles)}
  case 4:return sum(a.filter((_,j)=>j<k||j>=k*(n-1)||j%k===0||j%k===k-1));
  case 5:return -Math.min(0,...xs.map((_,j)=>sum(xs.slice(0,j+1))));
  case 6:{const v=ranges(a).filter(r=>r.length===k).map(sum),low=Math.min(...v);return low+' '+v.filter(x=>x===low).length}
  case 7:{
   let best=0;
   for(let j=1;j<2**n;j++){
    const pick=a.filter((_,b)=>j&(1<<b));
    if(sum(pick)-Math.max(...pick)<=k)best=Math.max(best,pick.length)
   }
   return best
  }
  case 8:return [...input].filter((c,j)=>c!=='?'&&!['?',c].includes(input.at(-1-j))).length/2;
  case 9:{
   const pairs=ranges(xs).filter(v=>v.length>1&&v[0]===v.at(-1)).sort((a,b)=>a.length-b.length||a[0]-b[0]);
   return pairs.length?pairs[0].length-1+' '+pairs[0][0]:-1
  }
  case 10:for(let m=1;m<=1000;m++)if(Number.isInteger(Math.sqrt(m*n*k)))return m;break;
  case 11:{
   let rows=grid.map(r=>r.split(' ')),out=[];
   while(rows.length){
    out.push(...rows.shift());
    if(rows.length)rows=rows[0].map((_,i)=>rows.map(r=>r[r.length-1-i]))
   }
   return out.join(' ')
  }
  case 12:{
   const seats=Array(n).fill(0);
   for(let j=0;j<a.length;j+=3)for(let d=a[j];;d=d%n+1){
    seats[d-1]+=a[j+2];if(d===a[j+1])break
   }
   const max=Math.max(...seats);return (seats.indexOf(max)+1)+' '+max
  }
  case 13:{
   let best=[0,0];
   for(let j=0;j<n;j++)for(let h=j+1;h<=n;h++)if(h-j>best[0]&&sum(a.slice(j,h))<=k)best=[h-j,j+1];
   return best.join(' ')
  }
  case 14:{
   function boats(list){
    if(!list.length)return 0;
    const [p,...rest]=list;
    return 1+Math.min(boats(rest),...rest.map((v,j)=>p+v<=k?boats(rest.filter((_,b)=>b!==j)):Infinity))
   }
   const count=boats(a);return count+' '+(count*2-n)
  }
  case 15:return ranges(a).filter(v=>v.length%2===0&&sum(v)%k===0).length;
  case 16:{
   const [s,t]=words;
   for(const v of ranges([...s]).sort((a,b)=>a.length-b.length)){
    const copy=v.slice();
    if([...t].every(c=>copy.includes(c)&&copy.splice(copy.indexOf(c),1)))return v.join('')
   }
   return 'NONE'
  }
  case 17:{
   const flat=grid.join(''),start=flat.indexOf('S'),end=flat.indexOf('E');
   let best=Infinity;
   for(let hole=0;hole<flat.length;hole++){
    const distance={[start]:0},queue=[start];
    for(const pos of queue){
     for(const to of [pos-k,pos+k,pos%k?pos-1:-1,pos%k<k-1?pos+1:-1]){
      if(flat[to]&&(to===hole||flat[to]!=='#')&&distance[to]===undefined){
       distance[to]=distance[pos]+1;queue.push(to)
      }
     }
    }
    best=Math.min(best,distance[end]??Infinity)
   }
   return best===Infinity?-1:best
  }
  case 18:{
   let best=-Infinity;
   for(let j=0;j<=n-2*k;j++)for(let h=j+k;h<=n-k;h++)best=Math.max(best,sum(a.slice(j,j+k))+sum(a.slice(h,h+k)));
   return best
  }
  case 19:{
   function split(v,d){
    if(d===1)return sum(v);
    return Math.min(...v.slice(1).map((_,j)=>Math.max(sum(v.slice(0,j+1)),split(v.slice(j+1),d-1))))
   }
   return split(a,k)
  }
 }
 throw Error(input)
}
test('20 unique coding problems and independently calculated results for 120 samples and hidden cases',()=>{
 assert.equal(coding.length,20);
 for(const field of ['id','title','prompt'])assert.equal(new Set(coding.map(q=>q[field])).size,20);
 coding.forEach((q,i)=>{
  const cases=[q.sample,...q.tests];
  assert.equal(new Set(cases.map(c=>c[0])).size,6);
  for(const [input,expected] of cases)assert.equal(String(solve(i,input)),expected,q.title+' '+input)
 })
});
