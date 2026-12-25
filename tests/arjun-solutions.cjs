// Run each reference with fresh stdin, including EOF and malformed input exercises.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const vm=require('node:vm'),{execFileSync:run}=require('node:child_process');
const bank=vm.runInNewContext(fs.readFileSync('compiler/arjun.js','utf8')+'\narjunBank');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arjun-test-'));
const exe=path.join(dir,process.platform==='win32'?'judge.exe':'judge');
let errors=0,count=0;
try{
 const source=bank.map(q=>q.solution.replace('int main()', 'int solve'+q.course+'()')).join('\n')+
 '\nint main(int argc,char**argv){switch(atoi(argv[1])){\n'+
 bank.map(q=>'case '+q.course+':return solve'+q.course+'();').join('\n')+'\n}}\n';
 fs.writeFileSync(path.join(dir,'judge.cpp'),source);
 run('g++',['-std=c++17','-O2',path.join(dir,'judge.cpp'),'-o',exe],{stdio:'inherit'});
 for(const q of bank)for(const [input,expected] of [q.sample,q.worked,...q.tests]){
  const actual=run(exe,[String(q.course)],{input:input+'\n',encoding:'utf8',timeout:3000}).trim().replace(/\r/g,'');
  if(actual!==expected){console.error(q.course,{input,expected,actual});errors++;}
  count++;
 }
 console.log(bank.length,'solutions,',count,'cases,',errors,'errors');
 if(errors)process.exitCode=1;
}finally{fs.rmSync(dir,{recursive:true,force:true});}
