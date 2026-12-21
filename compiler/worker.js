// Bundled together with browsercc. This dedicated worker only has in-memory files.
import {WASI, File, OpenFile, ConsoleStdout} from '@bjorn3/browser_wasi_shim';

let clangWasm, linkerWasm, sysrootBytes, savedModule, savedCode;
const bindModule=mod=>(imports,ready)=>ready(new WebAssembly.Instance(mod,imports),mod);
async function unpack(i){
 const text=packages[i];
 const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(text) : Uint8Array.from(atob(text),c=>c.charCodeAt(0));
 packages[i]=null;
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer()
}
async function init(){
 [clangWasm,linkerWasm,sysrootBytes]=await Promise.all([
  unpack(0).then(b=>WebAssembly.compile(b)),unpack(1).then(b=>WebAssembly.compile(b)),unpack(2)
 ]);
}
const headers=('algorithm array bitset cassert cctype cerrno cfloat climits cmath complex cstddef cstdint cstdio cstdlib cstring ctime deque forward_list functional iomanip ios iostream iterator limits list map memory numeric optional queue random set sstream stack stdexcept string string_view tuple type_traits unordered_map unordered_set utility variant vector').split(' ').map(h=>'#include <'+h+'>').join('\n');
async function execute(module,input){
 const stdout=[],stderr=[];
 let size=0;
 function writer(list){
  return new ConsoleStdout(chunk=>{
   size+=chunk.length;
   if(size>65536)throw Error('Output exceeded 64 KiB.');
   list.push(chunk.slice())
  })
 }
 const fds=[new OpenFile(new File(new TextEncoder().encode(input))),writer(stdout),writer(stderr)];
 const wasi=new WASI(['main'],[],fds);
 let error='';
 try{
  const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport});
  const status=wasi.start(instance);
  if(status)error='Exited with code '+status
 }catch(e){error=e.message||String(e)}
 return {output:await new Blob(stdout).text(),stderr:await new Blob(stderr).text(),error}
}
self.onmessage=async({data:{source,inputs}})=>{
 try{
  if(!clangWasm)await init();
  if(!savedModule||savedCode!==source){
   postMessage({stage:'compile'});
   const {module,compileOutput}=await compile({
    fileName:'main.cpp',source,
    flags:['-std=c++17','-fno-exceptions','-O0','-fno-color-diagnostics','-Wl,--max-memory=268435456','-Wl,-z,stack-size=8388608'],
    extraFiles:{'/include/bits/stdc++.h':headers+'\n'}
   });
   if(!module){postMessage({stage:'diagnostics',message:compileOutput||'Compilation failed.'});return}
   savedModule=module;savedCode=source;
   if(compileOutput)postMessage({stage:'warning',message:compileOutput});
  }
  for(const [index,input] of inputs.entries()){
   postMessage({stage:'run',index});
   const result=await execute(savedModule,input);
   postMessage({stage:'result',index,...result})
  }
  postMessage({stage:'done'})
 }catch(e){postMessage({stage:'error',message:e.message||String(e)})}
};
