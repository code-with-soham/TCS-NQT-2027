const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const blank=()=>({version:1,coding:{current:null,history:[],revisions:{}},notes:{},data:{},mocks:[],exam:'2027-01-15'});
const ok=data=>({ok:true,status:200,json:async()=>data});
const conflict=()=>({status:409,ok:false,json:async()=>{throw Error('empty body')}});
const copy=notes=>({...blank(),notes});
const remote=(tag,notes)=>ok({tag,box:JSON.stringify(copy(notes))});

// Run the actual client and three-way merge against in-memory storage, fake time
// and a scripted transport. Replace only the encryption boundary with JSON.
async function client(notes={},base={}){
 const calls=[],jobs=new Map(),storage=new Map(),listeners={};
 const dialog={open:false,addEventListener(){}};
 const ctx=vm.createContext({TextEncoder,AbortController,hosted:true,saving:true,state:copy(notes),
  navigator:{onLine:true},document:{activeElement:{matches:()=>false},addEventListener(k,f){listeners[k]=f}},
  addEventListener(k,f){listeners[k]=f},setInterval(f){listeners.poll=f},
  setTimeout(fn,ms){const id={};jobs.set(id,{fn,ms});return id},clearTimeout(id){jobs.delete(id)},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:()=>null},
  storageKey:'study',defaults:blank,valid:s=>s.version===1,mergeForecasts:()=>({}),
  $:s=>s==='dialog'?dialog:null,$$:()=>[],arenaJob:null,grading:null,active:null,render(){},toast(){},resumeRevisions(){},
  fetch:async(_,req)=>{const msg=JSON.parse(req.body);calls.push(msg);return ctx.respond(msg)}
 });
 const run=s=>vm.runInContext(s,ctx);
 run(source('sync-merge.js'));
 run(source('cloud.js').replace(' return {menu,paint,init',`
  seal=async v=>JSON.stringify(v);
  unseal=async v=>{const value=JSON.parse(v);if(!validSnapshot(value))throw Error('invalid');return studySnapshot(value)};
  return {run,start:()=>{session={}},resolve,inspect:()=>({status,tag,baseline,paused,problem}),menu,paint,init`));
 const api=run('cloudSync');
 await api.init();api.start();
 if(base!==null)storage.set('nqt.sync.base.v1',JSON.stringify({tag:'A',box:JSON.stringify(copy(base))}));
 async function tick(){
  assert.equal(jobs.size,1);
  const [id,job]=jobs.entries().next().value;jobs.delete(id);
  await job.fn();return job.ms
 }
 return {ctx,api,storage,listeners,calls,jobs,tick,run}
}

test('empty 409 forces a fresh read, discards speculative merge and uses the new version',async()=>{
 const {api,ctx,calls,tick}=await client({mine:'draft'});
 const responses=[remote('B',{theirs:'old'}),conflict(),remote('C',{theirs:'new'}),ok({tag:'D'})];
 ctx.respond=()=>responses.shift();
 await api.run();
 assert.deepEqual(ctx.state.notes,{mine:'draft'});
 assert.equal(api.inspect().tag,'A');
 await tick();
 assert.deepEqual(calls.map(m=>[m.op,m.tag]),[['read','A'],['write','B'],['read',null],['write','C']]);
 assert.deepEqual(JSON.parse(calls[3].box).notes,{mine:'draft',theirs:'new'});
 assert.equal(api.inspect().status,'Synced');
 ctx.state.notes.mine='second edit';
 assert.equal(api.inspect().baseline.notes.mine,'draft');
});
test('persistent conflict backs off and pauses despite poll, focus, edits and queued requests',async()=>{
 const {api,ctx,tick,jobs,calls,listeners}=await client({mine:'draft'});
 ctx.respond=msg=>{
  if(msg.op==='read')return remote('B',{other:'safe'});
  api.run();return conflict()
 };
 await api.run();
 for(const ms of [1500,4000,10000]){
  listeners.focus();listeners.online();listeners.poll();
  assert.ok(await tick()>=ms)
 }
 assert.equal(api.inspect().status,'Paused');
 ctx.state.notes.mine='more';api.changed();listeners.focus();listeners.poll();await api.run();
 assert.equal(calls.length,8);assert.equal(jobs.size,0);
 assert.equal(api.inspect().tag,'A');
 ctx.respond=m=>m.op==='read'?remote('C',{other:'safe'}):ok({tag:'D'});
 listeners.click({target:{closest:()=>({dataset:{act:'sync-now'}})}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls[8].tag,null);
 assert.equal(api.inspect().status,'Synced');
 assert.equal(ctx.state.notes.mine,'more')
});
test('a create race reads the winner, then merges against it with ifMatch',async()=>{
 const {api,ctx,calls,tick}=await client({local:'yes'},null);
 const results=[ok({tag:null}),conflict(),remote('B',{cloud:'yes'}),ok({tag:'C'})];
 ctx.respond=()=>results.shift();await api.run();await tick();
 assert.equal(calls[1].tag,null);assert.equal(calls[3].tag,'B');
 assert.deepEqual(JSON.parse(calls[3].box).notes,{local:'yes',cloud:'yes'})
});
test('changed cloud or local edits invalidate a previous review choice',async()=>{
 const {api,ctx,calls}=await client({x:'local'},{x:'ancestor'});
 ctx.respond=()=>remote('B',{x:'elsewhere'});
 await api.run();assert.equal(api.inspect().status,'Review');
 ctx.respond=()=>remote('C',{x:'new'});
 await api.run(null,'local');
 ctx.state.notes.x='new local';
 await api.run(null,'cloud');
 assert.ok(calls.every(m=>m.op==='read'));
 assert.equal(api.inspect().status,'Review');assert.equal(ctx.state.notes.x,'new local');
 await api.run(null,'cloud');
 assert.equal(ctx.state.notes.x,'new');assert.equal(api.inspect().status,'Synced')
});
test('edits made during a write remain local until a fresh three-way merge',async()=>{
 const {api,ctx,tick,calls}=await client({a:'first'});
 ctx.respond=m=>{
  if(m.op==='read')return remote('B',{b:'remote'});
  ctx.state.notes.c='typed';api.changed();return ok({tag:'C'})
 };
 await api.run();
 assert.equal(ctx.state.notes.c,'typed');assert.equal(api.inspect().tag,'A');
 ctx.respond=m=>m.op==='read'?remote('C',{a:'first',b:'remote'}):ok({tag:'D'});
 await tick();
 assert.deepEqual(JSON.parse(calls.at(-1).box).notes,{a:'first',b:'remote',c:'typed'})
});
test('stale tab, missing version, malformed reply and invalid payload do not replace either side',async()=>{
 for(const reply of [ok({tag:null}),ok({tag:'*',box:'x'}),ok({tag:'B'}),ok({tag:'B',box:'{}'}),remote('B',{remote:1})]){
  const {api,ctx,calls,listeners}=await client({local:1});
  ctx.respond=()=>reply;
  const data=await reply.json();
  if(data.box?.includes('remote'))ctx.respond=()=>{listeners.storage({key:'study',newValue:'other'});return reply};
  await api.run();assert.equal(calls.length,1);assert.equal(api.inspect().tag,'A');assert.deepEqual(ctx.state.notes,{local:1})
 }
});

test('read conflict and a stale cached version never authorize a blind create',async()=>{
 const {api,ctx,calls,tick}=await client({a:'draft'});
 ctx.respond=()=>conflict();
 await api.run();
 ctx.respond=()=>ok({tag:null});
 await tick();
 assert.deepEqual(calls.map(m=>[m.op,m.tag]),[['read','A'],['read',null]]);
 assert.equal(api.inspect().tag,'A');
 assert.equal(ctx.state.notes.a,'draft')
});
test('a concurrent same-field change after 409 stops at Review without a second write',async()=>{
 const {api,ctx,calls,tick}=await client({x:'here'},{x:'original'});
 const responses=[ok({tag:'A'}),conflict(),remote('B',{x:'there'})];
 ctx.respond=()=>responses.shift();
 await api.run();await tick();
 assert.equal(api.inspect().status,'Review');
 assert.equal(calls.length,3);assert.equal(ctx.state.notes.x,'here');
 assert.equal(api.inspect().baseline.notes.x,'original')
});
test('simultaneous timed drafts merge across questions, never across different papers or a submitted clock',async()=>{
 const {run}=await client();
 run(`const b=studySnapshot(defaults());
 b.coding.current={start:123,paper:1,drafts:[{code:'a'},{code:'b'}]};
 const l=studySnapshot(b),r=studySnapshot(b);
 l.coding.current.drafts[0].code='local';
 r.coding.current.drafts[1].code='cloud';`);
 assert.deepEqual(Array.from(run('mergeStudy(b,l,r).merged.coding.current.drafts'),d=>d.code),['local','cloud']);
 run('r.coding.current.paper=2');
 assert.ok(run('mergeStudy(b,l,r).conflicts.length'));
 run('r.coding.current.paper=1;r.coding.history.push({...r.coding.current,submitted:456});r.coding.current=null');
 assert.ok(run('mergeStudy(b,l,r).closesDraft'));
 assert.equal(run('mergeStudy(b,l,r).merged.coding.current'),null);
 assert.equal(run('mergeStudy(b,l,r).merged.coding.history.length'),1);
});
test('reordered fields do not cause an upload after a read',async()=>{
 const {api,ctx,calls}=await client({x:'1',y:'2'});
 ctx.respond=()=>remote('B',{y:'2',x:'1'});
 await api.run();assert.equal(calls.length,1);assert.equal(api.inspect().status,'Synced')
});

// Run the route offline with no environment, authorization module or network.
const box='A'.repeat(48);
class Precondition extends Error{}
async function route(body,overrides={}){
 const writes=[],reads=[];
 const ctx=vm.createContext({authorized:()=>true,BlobPreconditionFailedError:Precondition,Response,Buffer,
  head:async()=>({etag:'A'}),get:async(_,o)=>{reads.push(o);return null},
  put:async(_,value,o)=>{writes.push(o);return {etag:'B'}},...overrides});
 const handler=vm.runInContext(source('sync-api/api/sync.mjs').replace(/^import .*$/gm,'')
  .replace('export default async function handler','async function handler')+'\nhandler',ctx);
 const res={code:200,status(n){this.code=n;return this},json(v){this.body=v},end(){}};
 await handler({body},res);
 return {res,writes,reads}
}
test('API create only, conditional updates and strong quoted HTTP tags',async()=>{
 const write=tag=>route({op:'write',box,tag});
 const create=await write(null);
 assert.equal(create.writes[0].allowOverwrite,false);
 assert.equal(create.writes[0].ifMatch,undefined);
 for(const tag of ['A','"A"']){
  const {writes,res}=await write(tag);
  assert.equal(writes.length,1);
  assert.equal(writes[0].ifMatch,'A');assert.equal(res.body.tag,'B')
 }
 const stale=await write('"stale"');
 assert.equal(stale.res.code,409);assert.equal(stale.writes.length,0);
 assert.equal((await write('*')).res.code,400)
});
test('API metadata race keeps the original precondition and returns a bounded error body',async()=>{
 for(const tag of [null,'"A"']){
  let attempts=0,options;
  const {res}=await route({op:'write',box,tag},{put:async(_,v,o)=>{
   attempts++;options=o;throw new Precondition('private detail')
  }});
  assert.equal(attempts,1);assert.equal(res.code,409);
  assert.equal(options.ifMatch,tag===null?undefined:'A');
  assert.equal(res.body.reason,tag===null?'create_conflict':'write_conflict');
  assert.ok(!JSON.stringify(res.body).includes('private detail'))
 }
});
test('API reads bypass cache, respect 304 and reject absent version metadata',async()=>{
 const read={op:'read',tag:null};
 const {reads}=await route(read);
 assert.equal(reads[0].useCache,false);assert.equal(reads[0].ifNoneMatch,undefined);
 const unchanged=await route({...read,tag:'A'},{get:async()=>({statusCode:304})});
 assert.equal(unchanged.res.body.tag,'A');assert.equal(unchanged.res.body.box,undefined);
 const invalid=await route(read,{get:async()=>({statusCode:200,blob:{etag:''},stream:box})});
 assert.equal(invalid.res.code,503)
});

test('two devices racing from one version converge without dropping either edit',async()=>{
 const one=await client({laptop:'solution'}),two=await client({phone:'notes'});
 let tag='A',saved=copy({}),writes=0;
 const serve=msg=>{
  if(msg.op==='read')return ok(msg.tag===tag?{tag}:{tag,box:JSON.stringify(saved)});
  if(msg.tag!==tag)return conflict();
  saved=JSON.parse(msg.box);tag='version'+(++writes);return ok({tag})
 };
 one.ctx.respond=two.ctx.respond=serve;
 await Promise.all([one.api.run(),two.api.run()]);
 assert.equal(writes,1);
 const retry=one.jobs.size?one:two;
 await retry.tick();
 await Promise.all([one.api.run(),two.api.run()]);
 assert.equal(writes,2);
 for(const device of [one,two]){
  assert.equal(device.api.inspect().status,'Synced');
  assert.deepEqual({...device.ctx.state.notes},{laptop:'solution',phone:'notes'})
 }
 assert.deepEqual(saved.notes,{laptop:'solution',phone:'notes'})
});
test('a lost write acknowledgement is reconciled without rewriting the accepted copy',async()=>{
 const {ctx,api,calls,tick}=await client({a:'device'});
 let accepted;
 ctx.respond=m=>{
  if(m.op==='read')return accepted?ok({tag:'C',box:accepted}):remote('B',{b:'phone'});
  accepted=m.box;throw Error('lost response')
 };
 await api.run();
 assert.equal(api.inspect().tag,'A');assert.deepEqual(ctx.state.notes,{a:'device'});
 await tick();
 assert.equal(calls.filter(x=>x.op==='write').length,1);
 assert.equal(api.inspect().tag,'C');assert.deepEqual({...ctx.state.notes},{a:'device',b:'phone'})
});

test('weak private download tags migrate only via verified metadata and a strong conditional write',async()=>{
 const weak='W/"A"',tag='"A"';
 let conditional;
 const get=async(_,o)=>{conditional=o.ifNoneMatch;return {statusCode:200,blob:{etag:weak},stream:box}};
 const head=async()=>({etag:tag,size:box.length});
 const read={op:'read',tag:weak};
 const {res}=await route(read,{get,head});
 assert.equal(conditional,undefined);
 assert.equal(res.body.tag,tag);
 assert.equal(res.body.box,box);
 const update=await route({op:'write',box,tag:res.body.tag},{head});
 assert.equal(update.writes[0].ifMatch,tag);
 for(const meta of [{etag:'"B"',size:box.length},{etag:tag,size:1},{etag:weak,size:box.length}]){
  const bad=await route(read,{get,head:async()=>meta});
  assert.equal(bad.res.code,409);assert.equal(bad.writes.length,0)
 }
 const stale=await route({op:'write',box,tag:weak},{head});
 assert.equal(stale.res.code,409);assert.equal(stale.writes.length,0)
});

test('encrypted backup verification reads only and detects lost or changed values',async()=>{
 const {run,ctx,calls,listeners}=await client({first:'safe',extra:'new'});
 const out={append(el){this.exportCopy=el}};
 ctx.document.createElement=()=>({});
 ctx.$=s=>s==='#verify-cloud-result'?out:null;
 ctx.respond=()=>remote('V',{first:'safe',extra:'new'});
 const check=async value=>{
  listeners.change({target:{id:'verify-cloud-file',files:[{size:100,text:async()=>JSON.stringify(copy({first:value}))}]}});
  await new Promise(resolve=>setImmediate(resolve));return out.textContent
 };
 assert.match(await check('safe'),/All backed-up values/);
 assert.match(await check('different'),/Check notes/);
 assert.equal(out.exportCopy.type,'button');
 assert.deepEqual(calls.map(x=>x.op),['read','read']);
 assert.ok(run('containsStudy([0,1,2,3],[1,3])&&!containsStudy([0,1,2,3],[1,1])'));
});
