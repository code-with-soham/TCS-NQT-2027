const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const token='a'.repeat(64), origin='https://code-with-soham.github.io';
process.env.NQT_LOGIN_DIGEST=createHash('sha256').update(token).digest('hex');
const headers={origin,authorization:'Bearer '+token,'x-vercel-oidc-token':'fake-gateway-token'};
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
  return Response.json({choices:[{message:{content:'Simulated advice'}}]})
 });
 const res=await invoke({body:{...body,model:'evil',history:[{question:'Q',answer:'A'}],private:'secret'}});
 assert.equal(res.data.reply,'Simulated advice');
 assert.equal(call.url,'https://ai-gateway.vercel.sh/v1/chat/completions');
 assert.equal(call.headers.Authorization,'Bearer fake-gateway-token');
 assert.doesNotMatch(call.body,/secret|evil|fake-gateway-token|a{64}/);
 assert.deepEqual(JSON.parse(call.body).messages.map(m=>m.role),['system','user','assistant','user'])
});
test('upstream failures give safe retry information',async t=>{
 t.mock.method(global,'fetch',async()=>new Response('sensitive error',{status:402}));
 const result=await invoke({});
 assert.equal(result.code,503);
 assert.deepEqual(result.data,{error:'credits'})
});
