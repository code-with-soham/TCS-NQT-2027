// Developer-only bundle step. No server or npm needed to use index.html.
// npm install --prefix <temp> browsercc@0.1.1 @bjorn3/browser_wasi_shim@0.4.2 esbuild@0.28.2
// node compiler/build.cjs <temp>/node_modules
const fs=require('node:fs'), path=require('node:path'), zlib=require('node:zlib');
const deps=path.resolve(process.argv[2]);
const esbuild=require(path.join(deps,'esbuild'));
const root=path.join(deps,'browsercc/dist');
const read=name=>fs.readFileSync(path.join(root,name));
const assets=['clang.wasm','lld.wasm','sysroot.tar'].map(name=>zlib.gzipSync(read(name),{level:6}).toString('base64'));
// Supply modules and headers in memory so file:// needs no cross-origin fetch.
const compiler=read('index.js').toString()
 .replaceAll('Clang({','Clang({instantiateWasm: bindModule(clangWasm),')
 .replaceAll('LLD({','LLD({instantiateWasm: bindModule(linkerWasm),')
 .replace('await (await fetch(new URL("sysroot.tar", import.meta.url).href)).arrayBuffer()', 'sysrootBytes')
 .replaceAll('stderr += data','if(stderr.length<65536) stderr += data')
 .replaceAll('setUpSysroot(lld, sysroot, extraFiles)','setUpSysroot(lld, sysroot)');
const worker=fs.readFileSync(path.join(__dirname,'worker.js'),'utf8');
const bundle=esbuild.buildSync({
 stdin:{contents:compiler+'\n'+worker,resolveDir:root,sourcefile:'worker.js'},
 bundle:true,write:false,minify:true,format:'iife',platform:'browser',
 define:{'import.meta.url':'"file:///compiler/"'},external:['module','fs','url','path']
}).outputFiles[0].text;
fs.writeFileSync(path.join(__dirname,'engine.js'),
 '// Built by compiler/build.cjs. See adjacent license files.\nwindow.nqtEngine=function(){const packages='+
 JSON.stringify(assets)+';\n'+bundle+'\n};\n');
