const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const app=vm.createContext({
 document:{addEventListener(){},querySelector(){return {addEventListener(){}}}},
 setTimeout,clearTimeout,button:(_,label)=>label,
 esc:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
});
for(const file of ['debug','runner','mock','notebook']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../compiler',file+'.js'),'utf8'),app,{filename:file})
}
test('Clang explanation follows the first source error and keeps diagnostic text escaped',()=>{
 const log="main.cpp:1:1: warning: unused variable\nmain.cpp:3:9: error: expected ';' after expression\nmain.cpp:4:1: error: expected expression\n<script>";
 const issue=app.compileIssue(log);
 assert.equal(issue.line,3);
 assert.equal(issue.column,9);
 assert.equal(issue.title,'Missing semicolon');
 const card=app.debugCompile(log,'\n\n<img src=test>',true);
 assert.ok(card.includes('Go to line'));
 assert.ok(!card.includes('<script>')&&!card.includes('<img'));
 assert.equal(app.compileIssue("main.cpp:2:4: error: use of undeclared identifier 'total'").title,'Unknown name');
 assert.equal(app.compileIssue("main.cpp:1:4: error: expected '}'").title,'Unclosed delimiter');
 assert.equal(app.compileIssue('ld: error: undefined symbol: main').title,'Missing definition')
});
test('empty exit call explains the required status and offers a main return',()=>{
 const issue=app.compileIssue("main.cpp:13:1: error: no matching function for call to 'exit'");
 assert.equal(issue.line,13);
 assert.equal(issue.title,'Invalid exit call');
 assert.match(issue.fix,/return 0;/);
 assert.equal(app.compileIssue("error: no matching function for call to 'sum'").title,'Function arguments')
});
test('output comparison matches grader rules and pinpoints the first visible difference',()=>{
 assert.equal(app.compareOutput('A\n2','A\r\n2 \n'),null);
 const diff=app.compareOutput('A\n123','A\n128');
 assert.equal(diff.kind,'numeric');
 assert.equal(diff.line,2);assert.equal(diff.column,3);
 assert.equal(diff.actual,'"8"');assert.equal(diff.expected,'"3"');
 for(const [want,got,kind] of [['A','a','letterCase'],['2 4','2\n4','format'],['3','', 'empty'],
  ['3','total 3','extra'],['x y','x','short'],['dog','cat','value']]){
  assert.equal(app.compareOutput(want,got).kind,kind)
 }
});
test('runtime errors and possible source clues are separate',()=>{
 assert.equal(app.runtimeCause('divide by zero'),'zero');
 assert.equal(app.runtimeCause('memory access out of bounds'),'memory');
 assert.equal(app.runtimeCause('Maximum call stack size exceeded'),'stack');
 assert.equal(app.runtimeCause('Exited with code 3'),'exit');
 assert.equal(app.runtimeCause('Output exceeded 64 KiB.'),'outputLimit');
 assert.equal(app.runtimeCause('unrecognised'),'runtime');
 assert.equal(app.sourceCheck('// a/b\ncout << a / b;','zero').line,2);
 assert.equal(app.sourceCheck('int i=0;\nif(i=0)cout<<i;','numeric').line,2);
 assert.equal(app.sourceCheck('if(i==0)cout<<i;','numeric'),null);
 assert.equal(app.sourceCheck('cout << "a/b";','zero'),null)
});
test('hidden results store only bounded categories and never echo hidden values or output',async()=>{
 const cases=[['secret input','871232'],['private input','42'],['hidden','A B'],['x','Q'],['foo','42']];
 const outputs=[{output:'771212'},{output:'',error:'Exited with code 93'},{output:'A  B'},{output:'Q'},{output:'42'}];
 const worker={postMessage(){
  outputs.forEach((row,index)=>this.onmessage({data:{stage:'result',index,...row,stderr:'hidden stderr'}}));
  this.onmessage({data:{stage:'done'}})
 }};
 const batch=await app.gradeBatch(worker,'code',cases,0,()=>{});
 assert.deepEqual([...batch.marks],['Wrong answer','Runtime error','Output format','Passed','Passed']);
 assert.deepEqual([...batch.causes],['numeric','exit','format']);
 const result={verdicts:batch.marks,causes:batch.causes,diagnostic:''};
 const feedback=app.debugResult({tests:cases},result,'');
 for(const value of ['secret input','871232','771212','code 93','hidden stderr','private input']){
  assert.ok(!(JSON.stringify(batch)+feedback).includes(value))
 }
 assert.ok(feedback.includes('Numeric mismatch')&&feedback.includes('Nonzero exit'));
 assert.ok(app.validDebug(result));
 assert.ok(!app.validDebug({causes:['<script>']}));
 assert.ok(!app.validDebug({causes:['__proto__']}));
 assert.ok(app.validDebug({}));
 assert.ok(app.debugResult({}, {verdicts:['Runtime error']}).includes('Runtime error'))
});
test('notebook tags include precise causes without multiplying five identical verdicts',()=>{
 const tags=app.mistakeTags({tests:[]},{verdicts:Array(5).fill('Runtime error'),causes:['zero']});
 assert.deepEqual([...tags],['Runtime error','Division by zero']);
 const compile=app.mistakeTags({tests:[]},{verdicts:Array(5).fill('Compile error'),diagnostic:"main.cpp:1:6: error: expected ';'"});
 assert.deepEqual([...compile],['Compile error','Missing semicolon'])
});
