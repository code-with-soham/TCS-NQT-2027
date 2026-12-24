'use strict';
const cloudSync=(()=>{
 const url='https://soham-nqt-2027-sync.vercel.app/api/sync';
 const linkKey='nqt.sync.login.v1',cacheKey='nqt.sync.base.v1';
 const encoder=new TextEncoder();
 let session=null,baseline=null,tag=null,conflict=null,last=0;
 let busy=false,queued=false,waiting=false,timer,observed='',status='Sign in',problem='',blocked=false;
 const snapshot=()=>studySnapshot(state);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const b64=bytes=>{
  let s='';
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(s)
 };
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 async function digest(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s)))}
 async function loginKeys(text){
  const code=text.toLowerCase().replace(/[-\s]/g,'');
  if(!/^[a-f0-9]{40}$/.test(code))throw Error('Enter the full personal code, including all eight groups.');
  const auth=Array.from(await digest('nqt-auth:'+code),x=>x.toString(16).padStart(2,'0')).join('');
  return {auth,secret:b64(await digest('nqt-encryption:'+code))}
 }
 function key(s){
  return crypto.subtle.importKey('raw',bytes(s.secret),'AES-GCM',false,['encrypt','decrypt'])
 }
 async function seal(value,s){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  let body=encoder.encode(JSON.stringify(value));
  const zip=typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined';
  if(zip)body=new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  const payload=new Uint8Array(1+body.length);
  payload[0]=Number(zip);payload.set(body,1);
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(s),payload);
  const result=new Uint8Array(12+cipher.byteLength);
  result.set(iv);result.set(new Uint8Array(cipher),12);
  return b64(result)
 }
 async function unseal(box,s){
  const data=bytes(box);
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},await key(s),data.slice(12)));
  let body=plain.subarray(1);
  if(plain[0])body=await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const value=JSON.parse(new TextDecoder().decode(body));
  if(!validSnapshot(value))throw Error('The cloud save could not be validated. Your local progress is unchanged.');
  return studySnapshot(value)
 }
 async function request(s,op,version,box){
  if(box?.length>4100000)throw Error('This save exceeds the cloud limit. Export a backup.');
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),25000);
  try{
   const r=await fetch(url,{method:'POST',cache:'no-store',credentials:'omit',signal:controller.signal,
    headers:{Authorization:'Bearer '+s.auth,'Content-Type':'application/json'},
    body:JSON.stringify({op,tag:version,box})});
   if(r.status===401)throw Error('Sign-in code rejected. Check your personal code.');
   if(r.status===409)return {changed:true};
   if(!r.ok)throw Error('Cloud unavailable. Check your connection and retry.');
   const reply=await r.json();
   if(reply.tag!==null&&typeof reply.tag!=='string')throw Error('Unexpected cloud response.');
   return reply
  }finally{clearTimeout(timeout)}
 }
 function paint(label=status,error=problem){
  status=label;problem=error;
  for(const el of $$('[data-sync-label]'))el.textContent=status;
  for(const el of $$('[data-sync-info]'))el.textContent=problem||(last?'Last checked '+new Date(last).toLocaleTimeString():'');
  for(const el of $$('[data-act="cloud"]')){
   el.classList.toggle('accent',!!problem||!!conflict);
   el.classList.toggle('green',!!session&&!problem&&status==='Synced');
   el.title=problem||'Cloud sync · '+status
  }
  for(const el of $$('[data-cloud-control]'))el.disabled=busy;
  const hint=$('#draft-status');
  if(hint&&session)hint.textContent=status
 }
 function menu(){
  return `<button class="chip cloud-button" data-act="cloud" aria-label="Cloud sync" title="Cloud sync">${ic('cloud-check',16)}<span data-sync-label>${status}</span></button>`
 }
 function open(){
  if(blocked){location.reload();return}
  if(!session){
   modal('Cloud sync',`<form id="cloud-login" class="flow">
    <h3>Sign in to your study planner</h3>
    <p>Use the same personal code on your laptop and phone. Your progress, notes, C++ drafts, mocks and revisions will sync automatically.</p>
    <label>Personal sign-in code<input type="password" id="cloud-code" autocomplete="off" autocapitalize="none" spellcheck="false" required placeholder="Paste your private code"></label>
    <label class="row"><input id="cloud-remember" type="checkbox" checked>Stay signed in on this device</label>
    <small>Use a trusted device. Browser saves stay on this device after sign-out unless you clear them. Keep your code safe. It also unlocks your encrypted cloud save.</small>
    <button class="btn primary" data-cloud-control type="submit">Sign in & sync</button>
    <span class="small accent" role="status" data-sync-info></span></form>`)
  }else{
   modal('Cloud sync',`<div id="cloud-panel" class="flow">
    <h3 class="label">${ic('cloud-check')}<span data-sync-label>${status}</span></h3>
    <small role="status" data-sync-info></small>
    ${conflict?`<div class="note flow"><b>Both devices edited the same items</b>
     <p>${esc(conflict.labels.join(', '))}. Choose which version to keep for these items. Other changes are combined. Download both backups first if you need to compare them.</p>
     <div class="actions">${button('export','Download this device')+button('cloud-export','Download cloud')}</div>
     <div class="actions">${button('cloud-local','Keep this device')+button('cloud-remote','Keep cloud','btn primary')}</div></div>`:
    `<p>Changes save here first, then sync automatically. Keep this page open until it says Synced before switching devices.</p>
    <button class="btn primary" data-act="sync-now" data-cloud-control>Sync now</button>`}
    <p>Study files, theme and focus timer stay on this device. Mock timers travel with your attempts.</p>
    <label class="row"><input type="checkbox" id="clear-local">Clear this browser’s progress on sign-out</label>
    <button class="btn" data-act="cloud-out" data-cloud-control>Sign out</button>
   </div>`)
  }
  paint()
 }
 function schedule(ms=2000){
  clearTimeout(timer);
  if(session&&!blocked&&!conflict)timer=setTimeout(()=>run(),ms)
 }
 function changed(){
  if(!session||blocked)return;
  const current=JSON.stringify(snapshot());
  if(observed===current)return;
  observed=current;
  if(conflict)return;
  paint(navigator.onLine?'Pending':'Offline','');
  schedule(2500)
 }
 function editing(){
  return ($('dialog').open&&!$('#cloud-panel')&&!$('#cloud-login'))||
   !!arenaJob||!!grading||Object.values(state.coding?.revisions||{}).some(r=>r.pending)
 }
 function remember(remote,version,box){
  if(version&&box)localStorage.setItem(cacheKey,JSON.stringify({tag:version,box}));
  else localStorage.removeItem(cacheKey);
  baseline=remote;tag=version
 }
 function apply(value){
  const next={...state,...value};
  if(!valid(next)||!saving)throw Error('Local save unavailable. Export a backup first.');
  localStorage.setItem(storageKey,JSON.stringify(next));
  const focus=document.activeElement;
  const target=focus.id==='coach-input'?'#coach-input':focus.matches('main [data-note]')?'main [data-note]':focus.id==='search'?'#search':null;
  state=next;observed=JSON.stringify(snapshot());active=null;
  render();
  if(target&&$(target)){
   $(target).focus({preventScroll:true});
   $(target).setSelectionRange(focus.selectionStart,focus.selectionEnd)
  }
 }
 function safeError(e){
  if(!navigator.onLine)return 'Offline. Changes stay in this browser until you reconnect.';
  if(e.name==='QuotaExceededError')return 'Browser storage full. Export a backup.';
  return e.name==='Error'?e.message:'Could not sync. Your browser save is unchanged. Try again.'
 }
 async function run(login=null){
  if(blocked||conflict||(!session&&!login))return;
  if(busy){queued=true;return}
  busy=true;waiting=false;clearTimeout(timer);
  paint(login?'Signing in':'Syncing','');
  let applied=false;
  try{
   if(!saving)throw Error('Browser storage unavailable. Export a backup first.');
   if(!navigator.onLine)throw Error('Offline');
   const s=login?await loginKeys(login.text):session;
   if(!baseline){
    const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');
    if(cached&&!login){
     baseline=await unseal(cached.box,s);tag=cached.tag
    }else{baseline=studySnapshot(defaults());tag=null}
   }
   const reply=await request(s,'read',tag);
   if(blocked)return;
   if(!reply.box&&reply.tag!==tag)throw Error('Cloud version unavailable. Sync paused to protect this device.');
   const remote=reply.box?await unseal(reply.box,s):baseline;
   if(blocked)return;
   if(login){
    if(!$('dialog').open||!$('#cloud-login'))return;
    (login.keep?localStorage:sessionStorage).setItem(linkKey,JSON.stringify(s));
    session=s;observed=JSON.stringify(snapshot());
    open()
   }
   const here=snapshot();
   const {merged,conflicts}=mergeStudy(baseline,here,remote);
   if(conflicts.length){
    conflict={remote,reply,labels:conflicts};
    paint('Review','Choose how to combine your edits in Cloud sync.');
    if($('dialog').open&&$('#cloud-panel'))open();
    else toast('Conflicting edits. Open Cloud sync to review.');
    return
   }
   if(!same(merged,here)){
    if(editing()){
     waiting=true;
     paint('Update ready','Finish editing and close the panel to load your other device’s changes.');
     return
    }
    apply(merged);applied=true
   }
   if(reply.box)remember(remote,reply.tag,reply.box);
   if(tag===null||!same(merged,remote)){
    const box=await seal(merged,s);
    if(blocked)return;
    const result=await request(s,'write',tag,box);
    if(blocked)return;
    if(result.changed){queued=true;paint('Rechecking','');return}
    if(!result.tag)throw Error('Save was not confirmed. Try again.');
    remember(merged,result.tag,box)
   }
   last=Date.now();
   if(!same(merged,snapshot())){queued=true;paint('Pending','')}
   else paint('Synced','')
  }catch(e){
   paint(session?(navigator.onLine?'Retry':'Offline'):'Sign in',safeError(e));
   if(session&&navigator.onLine)schedule(30000)
  }finally{
   busy=false;
   if(!session){baseline=null;tag=null;if(!problem)paint('Sign in','')}
   paint();
   if(queued){queued=false;schedule(1200)}
   if(applied)resumeAfterSync()
  }
 }
 function resumeAfterSync(){
  resumeRevisions();
  if(state.coding?.current){
   if(!$('dialog').open)openCoding();
   else mockTick()
  }
 }
 function resolve(prefer){
  if(!conflict||busy)return;
  const {remote,reply}=conflict;
  const {merged}=mergeStudy(baseline,snapshot(),remote,prefer);
  try{
   if(!validSnapshot(merged))throw Error('The changes cannot be combined. Download both backups first.');
   apply(merged);
   if(reply.box)remember(remote,reply.tag,reply.box);
   conflict=null;open();run();resumeAfterSync()
  }catch(e){paint('Review',safeError(e))}
 }
 function logout(){
  if(busy)return;
  const clear=$('#clear-local').checked;
  if(!clear&&(conflict||!same(baseline,snapshot()))&&!confirm('Sign out with unsynced changes? They will remain on this device.'))return;
  if(clear&&(conflict||!same(baseline,snapshot()))){
   toast('Sync pending changes before clearing this device.');return
  }
  if(clear&&!confirm('Clear progress and drafts from this browser? Your cloud save stays available.'))return;
  clearTimeout(timer);session=null;baseline=null;tag=null;last=0;conflict=null;waiting=false;
  localStorage.removeItem(linkKey);sessionStorage.removeItem(linkKey);
  localStorage.removeItem(cacheKey);
  resetTutor();
  if(clear){localStorage.removeItem(chatStorage);localStorage.removeItem(storageKey);location.reload();return}
  $('dialog').close();if(view==='coach')render();paint('Sign in','');toast('Signed out. Your local copy is still here.')
 }
 async function init(){
  if(!hosted)return;
  try{
   session=JSON.parse(localStorage.getItem(linkKey)||sessionStorage.getItem(linkKey)||'null');
   if(session)observed=JSON.stringify(snapshot());
  }catch{paint('Sign in','Could not read the login on this device.')}
  document.addEventListener('submit',e=>{
   if(e.target.id!=='cloud-login')return;
   e.preventDefault();
   if(!busy)run({text:$('#cloud-code').value,keep:$('#cloud-remember').checked})
  });
  document.addEventListener('click',e=>{
   const action=e.target.closest('[data-act]')?.dataset.act;
   if(action==='cloud')open();
   if(action==='sync-now')run();
   if(action==='cloud-out')logout();
   if(action==='cloud-local')resolve('local');
   if(action==='cloud-remote')resolve('cloud');
   if(action==='cloud-export'&&conflict)download('nqt-cloud-backup.json',JSON.stringify({...defaults(),...conflict.remote}),'application/json')
  });
  $('dialog').addEventListener('close',()=>{
   if(waiting||session&&status==='Pending')schedule(200)
  });
  document.addEventListener('focusout',()=>{if(waiting)schedule(350)});
  addEventListener('online',()=>schedule(100));
  addEventListener('offline',()=>{if(session&&!conflict)paint('Offline','Your changes will sync when you reconnect.')});
  addEventListener('focus',()=>{if(Date.now()-last>5000)schedule(450)});
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden)schedule(150);
   else if(status==='Pending')run()
  });
  setInterval(()=>{if(navigator.onLine&&!document.hidden&&!busy&&!waiting&&Date.now()-last>=55000)run()},60000);
  addEventListener('storage',e=>{
   if(e.key!==linkKey&&e.key!==storageKey)return;
   if(e.key===storageKey&&e.newValue===JSON.stringify(state))return;
   if(!hosted)return;
   // A signed-out or stale tab must not write over the latest local save.
   if(!e.newValue||e.key===linkKey){location.reload();return}
   if(!session)return;
   blocked=true;clearTimeout(timer);saving=false;
   paint('Reload','Another tab changed this planner. Reload before continuing.');
   toast('Another tab changed this planner. Reload before continuing.')
  });
  if(session)await run()
 }
 async function askTutor(payload,signal){
  const current=session;
  if(!current||blocked)throw Error('Sign in again or reload the planner before using cloud AI.');
  const r=await fetch(new URL('chat',url),{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal,
   headers:{Authorization:'Bearer '+current.auth,'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await r.json().catch(()=>({}));
  if(session!==current||r.status===401)throw Error('Sign in again to use cloud AI.');
  if(!r.ok||typeof data.reply!=='string'||!data.reply.trim()){
   const messages={credits:'The AI credit limit was reached.',verification:'Vercel denied model access. Check AI Gateway account verification.',
    busy:'AI is busy. Please retry shortly.',configuration:'AI Gateway authentication is unavailable.'};
   throw Error(messages[data.error]||'Cloud AI is unavailable right now.')
  }
  return data.reply+(data.truncated?'\n\nReply cut short. Ask me to continue.':'')
 }
 return {menu,paint,init,changed,open,askTutor,signedIn:()=>!!session&&!blocked}
})();
