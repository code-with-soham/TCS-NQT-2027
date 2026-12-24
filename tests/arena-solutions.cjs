// Run with node tests/arena-solutions.cjs and a local C++ compiler.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const bank=require('node:vm').runInNewContext(['arena-bank','foundations','previous'].map(file=>fs.readFileSync(path.join(__dirname,'../compiler/'+file+'.js'),'utf8')).join('\n')+'\narenaBank',{document:{addEventListener(){}}});
const runner=bank.map(({solution},i)=>solution.replace('int main()', 'int solve'+i+'()')).join('\n');
const file=path.join(os.tmpdir(),'nqt-arena-'+process.pid+(process.platform==='win32'?'.exe':''));
const source='#include <bits/stdc++.h>\n#if defined(__GNUC__) && __GNUC__ < 7\n#define gcd __gcd\n#endif\n'+runner+
 '\nint main(){int id;while(cin>>id){switch(id){'+bank.map((q,i)=>'case '+i+': solve'+i+'();break;').join('')+'} cout<<"@END@";}}';
const cases=bank.flatMap((q,i)=>[q.sample,q.worked,...q.tests].map(([input,out])=>({input:i+'\n'+input+'\n',out,title:q.title})));
try{
 execFileSync(process.env.CXX||'g++',['-std=c++17','-x','c++','-','-o',file],{input:source});
 const actual=execFileSync(file,{input:cases.map(c=>c.input).join(''),encoding:'utf8',timeout:30000}).replaceAll('\r','').split('@END@');
 assert.equal(actual.length,cases.length+1);
 const wrong=cases.flatMap((t,i)=>actual[i].trimEnd()===t.out?[]:[{...t,actual:actual[i]}]);
 assert.deepEqual(Array.from(wrong),[]);
 console.log(bank.length+' C++ reference solutions passed '+cases.length+' examples and tests.')
}finally{if(fs.existsSync(file))fs.unlinkSync(file)}
