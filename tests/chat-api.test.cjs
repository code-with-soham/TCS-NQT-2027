const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const token='a'.repeat(64), origin='https://code-with-soham.github.io';
process.env.NQT_LOGIN_DIGEST=createHash('sha256').update(token).digest('hex');
const headers={origin,authorization:'Bearer '+token};
process.env.GEMINI_API_KEY='fake-test-key';
const body={snapshot:'{}',code:'int x;',message:'How can I improve?',history:[]};
async function invoke(req,api='chat'){
 const {default:handler}=await import('../sync-api/api/'+api+'.mjs');
 const res={code:200,setHeader(){},status(n){this.code=n;return this},end(){},json(data){this.data=data}};
 await handler({method:'POST',headers,body,...req},res);
 return res;
}
// All provider requests are intercepted, including in negative tests.
global.fetch=async()=>{throw Error('Unexpected request')};
test('cloud routes enforce the same origin and login before doing work',async()=>{
 for(const api of ['chat','sync']){
  assert.equal((await invoke({headers:{origin}},api)).code,401);
  assert.equal((await invoke({headers:{...headers,origin:'https://example.org'}},api)).code,403);
  assert.equal((await invoke({headers:{origin},method:'OPTIONS'},api)).code,204);
  assert.equal((await invoke({method:'GET'},api)).code,405);
 }
});
test('reject oversized input and injected message roles',async()=>{
 for(const change of [{message:''},{code:'x'.repeat(12001)},{history:[{role:'system',content:'test'}]}]){
  assert.equal((await invoke({body:{...body,...change}})).code,400)
 }
});
test('only the server sets the model, instructions, roles and authorization',async t=>{
 let call;
 t.mock.method(global,'fetch',async(url,init)=>{
  call={url,...init};
  return Response.json({candidates:[{content:{parts:[{thought:true,text:'omit'},{text:'Simulated advice'}]}}]})
 });
 const res=await invoke({body:{...body,model:'evil',history:[{question:'Q',answer:'A'}],private:'secret'}});
 assert.equal(res.data.reply,'Simulated advice');
 assert.equal(call.url,'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent');
 assert.equal(call.headers['x-goog-api-key'],'fake-test-key');
 assert.doesNotMatch(call.body,/secret|evil|fake-test-key|a{64}/);
 assert.deepEqual(JSON.parse(call.body).contents.map(m=>m.role),['user','model','user'])
});
test('upstream failures give safe retry information',async t=>{
 t.mock.method(global,'fetch',async()=>new Response('sensitive error',{status:429}));
 const result=await invoke({});
 assert.equal(result.code,429);
 assert.deepEqual(result.data,{error:'busy'})
});
test('missing production configuration never sends data',async t=>{
 const f=t.mock.method(global,'fetch',async()=>{throw Error()});
 delete process.env.GEMINI_API_KEY;
 assert.equal((await invoke({})).data.error,'configuration');
 assert.equal(f.mock.callCount(),0)
});
