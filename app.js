'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ic=(n,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
const button=(act,body,cls='btn',title='')=>`<button class="${cls}" data-act="${act}" ${title?`aria-label="${esc(title)}" title="${esc(title)}"`:''}>${body}</button>`;
const icon=(act,n,title)=>button(act,ic(n),'icon',title);
const hosted=location.protocol!=='file:';
const materials=new Map();
const external=(url,title,n='arrow-up-right',cls='btn')=>hosted&&url.startsWith('resource/')?
 `<button class="${cls}" data-act="study-file" data-path="${esc(url)}">${title}${ic(n,16)}</button>`:
 `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title}${ic(n,16)}</a>`;
const source=(key,page=0,label='')=>external(encodeURI(library[key][0])+(page?'#page='+page:''),esc(label||key)+(page?' · p. '+page:''));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const date=i=>new Date(2026,11,23+i,12);
const dayNo=s=>Math.round((Date.parse(s)-Date.UTC(2026,11,23))/86400000);
const today=()=>Math.max(0,Math.min(44,dayNo(iso(new Date()))));
const fmt=(d,year=true)=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:year?'numeric':undefined});
const duration=m=>[m>=60?Math.floor(m/60)+'h':'',m%60?m%60+'m':''].filter(Boolean).join(' ');
const storageKey='soham.nqt.2027.v1';
const defaults=()=>({version:1,theme:'dark',exam:'2027-01-15',data:{},notes:{},mocks:[],timer:{minutes:25,left:1500,end:0}});
let state=defaults(),day=today(),view='today',active=null,filter='',search='',saving=true,notice;
function valid(s){
 const record=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 const strings=o=>record(o)&&Object.values(o).every(v=>typeof v==='string');
 const dateOK=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&iso(new Date(v+'T12:00'))===v;
 const {availability,weekly}=s;
 if(s.topicDays!==undefined&&(!record(s.topicDays)||Object.entries(s.topicDays).some(([day,index])=>!days[day]||!Number.isInteger(index)||index<0||index>=14)))return false;
 const validMinutes=m=>Number.isInteger(m)&&m>=0&&m<=1440;
 if(weekly!==undefined&&(!record(weekly)||!Object.entries(weekly).every(([k,m])=>/^[0-6]$/.test(k)&&validMinutes(m))))return false;
 return record(s)&&validArena(s.arena)&&(availability===undefined||record(availability)&&Object.entries(availability).every(([k,m])=>dateOK(k)&&validMinutes(m)))&&validPlanLog(s.planLog)&&validCoding(s.coding)&&s.version===1&&['dark','light'].includes(s.theme)&&dateOK(s.exam)&&strings(s.notes)&&record(s.data)&&
 Object.entries(s.data).every(([k,v])=>record(v)&&(drillById.has(k)?Number.isInteger(v.assignedDay)&&!!days[v.assignedDay]:tasks.some(t=>t.id===k))&&Object.entries(v).every(([field,x])=>{
  if(field==='assignedDay')return drillById.has(k);
  if(field==='optionalDrill')return drillById.has(k)&&typeof x==='boolean';
  if(field==='warmup')return Number.isInteger(x)&&x>0&&x<30;
  if(field==='completedDay')return Number.isInteger(x)&&!!days[x];
  if(['done','review','opened'].includes(field))return typeof x==='boolean';
  if(field==='attempts')return Number.isInteger(x)&&x>=0&&x<=99999;
  return ['code','answer','note','stdin','expected'].includes(field)&&typeof x==='string';
 }))&&
 Array.isArray(s.mocks)&&s.mocks.every(m=>record(m)&&dateOK(m.date)&&typeof m.note==='string'&&Number.isInteger(m.solved)&&m.solved>=0&&m.solved<=2&&Number.isInteger(m.score)&&m.score>=0&&m.score<=100)&&
 record(s.timer)&&['minutes','left','end'].every(k=>Number.isSafeInteger(s.timer[k])&&s.timer[k]>=0)&&s.timer.minutes>0&&s.timer.minutes<=240&&s.timer.left<=14400;
}
try{
 const old=localStorage.getItem(storageKey);
 if(old){const parsed=JSON.parse(old);if(!valid(parsed))throw Error();state=parsed;
  if(state.lastDate===iso(new Date())&&Number.isInteger(state.lastDay)&&days[state.lastDay])day=state.lastDay;
 }
}catch{saving=false}
function save(){
 try{if(!saving)throw Error();localStorage.setItem(storageKey,JSON.stringify(state));cloudSync.changed();$('#storage').innerHTML=ic('cloud-check',16)+' Saved in this browser';return true}
 catch{$('#storage').innerHTML='Save unavailable · Export a backup';return false}
}
function toast(msg){
 const el=$('#toast');($('dialog').open?$('dialog'):document.body).append(el);
 el.textContent=msg;clearTimeout(notice);notice=setTimeout(()=>{el.textContent=''},3300)
}
function data(t){return state.data[t.id]||{}}
function set(t,key,value){
 const fields=state.data[t.id]??={};
 if(t.skill)fields.assignedDay=t.day;
 fields[key]=value;
 if(!save())toast('Could not save. Export a backup in Settings.')
}
const done=t=>!!data(t).done;
const current=()=>studyPlan[day];
const get=id=>studyTasks.find(t=>t.id===id);
const flagged=()=>studyTasks.filter(t=>data(t).review);
const tabs={today:['layout-dashboard','Today'],coach:['chat','Chat'],plan:['calendar-days','Roadmap'],practice:['code-xml','Practice'],resources:['folder-open','Resources'],progress:['chart-no-axes-column','Progress']};
function render(){
 if(view!=='coach'||state.coding?.current)stopTutor();
 updateStudyPlan();
 if(view==='today'&&(state.lastDay!==day||state.lastDate!==iso(new Date()))){
  state.lastDay=day;state.lastDate=iso(new Date());save()
 }
 document.documentElement.classList.toggle('light',state.theme==='light');
 $('nav').innerHTML=Object.entries(tabs).map(([key,[n,name]])=>`<a href="#${key}" ${(view===key||['arena','pyq'].includes(view)&&key==='practice')?'class="active" aria-current="page"':''}>${ic(n,17)}${name}</a>`).join('');
 $('.tools').innerHTML=(hosted?cloudSync.menu():'')+icon('theme',state.theme==='dark'?'sun':'moon','Switch theme')+icon('settings','settings','Settings & backup')+button('profile','SK','avatar','Study profile');
 $('main').innerHTML=({today:dashboard,coach:coachPage,plan:roadmap,practice,arena:arenaPage,pyq:previousPage,resources,progress})[view]();
 if(state.coding?.current)$('main').insertAdjacentHTML('afterbegin',mockBanner());
 if(view==='practice'||view==='resources')results();
 if(view==='arena')arenaResults();
 if(view==='pyq')previousResults();
 if(view==='coach')mountCoach();
 if(hosted)cloudSync.paint();
 tick()
}
function navigate(key,selected,mode=''){
 $('dialog').close();view=key;search='';filter=mode;day=selected??(key==='today'?today():day);
 history.replaceState(null,'','#'+key);render();scrollTo(0,0)
}
function heading(title,right=''){return `<div class="heading between"><h1>${title}</h1>${right}</div>`}
function taskRow(t,showDate=false,carry=false){
 const ok=done(t);
 return `<div class="task ${ok?'done':''}">${button('toggle:'+t.id,ok?ic('check',15):'','square',(ok?'Reopen ':'Complete ')+t.title)}
 ${button('task:'+t.id,`<span class="tile t${t.type}">${ic(glyphs[t.type],21)}</span>
 <span class="flex"><span>${t.title}</span> ${data(t).review?ic('bookmark',13):''}<small>${taskDateLabel(t,showDate,carry)}${t.skill?'<b class="accent">Targeted</b>':categories[t.type]} · ${t.tag}</small></span>
 <span class="duration row">${ic('clock',15)}${t.min} min</span>${ic('chevron-right',17)}`,'taskbtn')}</div>`;
}
function dashboard(){
 const d=current(),n=plannedCount(d),all=n===d.run.length;
 const items=revisionItems(),first=d.run.find(t=>!stepDone(t));
 const code=d.run.filter(t=>t.type===0||t.kind).reduce((s,t)=>s+(t.kind==='mock'?2:1),0);
 const apt=d.run.filter(t=>t.type>0).length;
 const label=!d.run.length?'View progress':all?'Plan complete':first?.kind==='review'?'Start review':
  first?.kind==='mock'?(state.coding?.current?'Resume mock':'Open coding mock'):n||d.run.some(t=>data(t).opened)?'Resume session':'Start session';
 const datebar=`<div class="datebar">${icon('prev','chevron-left','Previous day').replace('<button',day?'<button':'<button disabled')}
 ${button('date',ic('calendar-days',16)+fmt(date(day)),'date','Choose session date')}
 ${icon('next','chevron-right','Next day').replace('<button',day<44?'<button':'<button disabled')}</div>`;
 return heading('Daily session',datebar)+`<section class="hero">
 <div class="eyebrow"><span class="badge">Day ${pad(day+1)} / 45</span>${d.phase}</div>
 <h2>${planTitle(d)}</h2>
 <div class="meta"><span>${ic('clock',17)}${d.run.length?duration(plannedMinutes(d))+' planned':'Optional practice'}</span>
 ${code?'<span>'+ic('code-xml',18)+code+' coding '+(code===1?'question':'questions')+'</span>':''}
 ${apt?'<span>'+ic('book-open',16)+(d.run.some(t=>t.type===5)?'Aptitude mock':apt+' aptitude '+(apt===1?'drill':'drills'))+'</span>':''}</div>
 <div class="actions session-actions">${d.topic&&!n?button('learn:'+d.topic.index,'Study first','btn primary'):''}
 ${button('start',label+ic(all?'circle-check':'arrow-right',18),d.topic&&!n?'btn':'btn primary')}
 ${day===today()&&d.left>0?availabilityButton(d,true):''}
 ${button('coach',ic('chat',17)+'Study chat','btn')}</div>
 </section>
 <div class="grid"><div class="flow">
 ${day===today()&&typeof arjunRevisionCard==='function'?arjunRevisionCard(true):''}
 ${day===today()?paperRevisionCard(true):''}
 ${d.archive&&!d.topic?dailyReviewBlock(day,items,dailyReviews(day,items)):''}
 <section class="card"><div class="cardhead">
 <div class="between"><h2 class="label">${ic('list-checks',21)}${d.archive?'Course checklist':'Daily plan'}</h2><span class="small muted">${d.run.length?n+' of '+d.run.length+' complete':'No required tasks'}</span></div>
 ${d.run.length?'<div class="track"><i style="width:'+100*n/d.run.length+'%"></i></div>':''}</div>
 ${planSummary(d)}
 ${planRows(d)}</section>
 <section class="card pad flow"><div class="between"><h2 class="label">${ic('notebook-pen',20)}Session notes</h2><small>Day ${day+1}</small></div>
 <textarea data-note="${day}" placeholder="What slowed you down? What will you try next time?" aria-label="Session notes">${esc(state.notes[day])}</textarea></section></div>
 <aside class="flow side">
 ${readinessTile(items)}
 <section class="card pad timer"><h2 class="label">${ic('timer',21)}Focus timer</h2>
 <div class="digits" data-clock></div><div class="presets">${[25,45,90].map(m=>button('preset:'+m,m+' min','choice'+(m===state.timer.minutes?' active':''))).join('')}</div>
 <div class="row">${button('timer','','btn flex')+button('reset',ic('rotate-ccw',17),'btn','Reset timer')}</div></section>
 <section class="card pad quick"><h2>Quick access</h2>
 ${previousLink()}
 ${button('arena',ic('code-xml')+'Coding Arena · '+arenaBank.length+' questions'+ic('chevron-right',16),'')}
 ${button('simulator',ic('timer')+'Full exam · 190 min'+ic('chevron-right',16),'')}
 ${button('coding',ic('code-xml')+'Coding mock · 90 min'+ic('chevron-right',16),'')}
 ${button('smart',ic('rotate-ccw')+'Smart revision ('+items.filter(x=>x.schedule.ready).length+' due)'+ic('chevron-right',16),'')}
 ${button('report',ic('chart-no-axes-column')+'Weekly progress report'+ic('chevron-right',16),'')}
 ${button('notebook',ic('notebook-pen')+'Mistake notebook'+ic('chevron-right',16),'')}
 ${button('topic-analysis',ic('chart-no-axes-column')+'Weak topics'+ic('chevron-right',16),'')}
 ${button('review',ic('bookmark')+'Flagged tasks ('+flagged().length+')'+ic('chevron-right',16),'')}
 ${button('mock',ic('clipboard-list')+'Mock tests'+ic('chevron-right',16),'')}
 ${external(encodeURI(library['How to take Input'][0]),ic('square-terminal')+'C++ input guide','arrow-up-right','')}
 </section>
 ${targetCard()}</aside></div>`;
}
function targetCard(){
 const left=dayNo(state.exam)-dayNo(iso(new Date()));
 return `<section class="card pad"><div class="between"><h3 class="label">${ic('target')}Exam target</h3>${icon('settings','pencil','Edit target')}</div><p>${fmt(new Date(state.exam+'T12:00'))} · ${left>0?left+' days left':left===0?'Today':'Passed'}</p></section>`
}
function roadmap(){
 const items=revisionItems();
 return heading('Study roadmap',button('today','Today '+ic('arrow-right',16)))+`<div class="flow"><p>The forecast updates with your readiness, weak topics and exam date. Open a day to see its priorities. Past dates show the course checklist.</p>
 ${targetCard()}<div class="week-summary">${weeklyButton()}${availabilityButton(studyPlan[today()])}</div>${backlogSummary(studyPlan[today()])}<section class="card">${studyPlan.map((d,i)=>`<button class="planrow" data-act="day:${i}">
 <b class="${i===today()?'accent':'muted'}">Day ${pad(i+1)}</b><span class="flex">${planTitle(d)}<small>${weekdayName(date(i).getDay()).slice(0,3)} ${fmt(date(i),false)} · ${d.archive?d.phase:d.policy.phase} · ${d.run.length?duration(plannedMinutes(d)):d.available===0?'Off':'Optional'}${d.available>0?' / '+duration(d.available):''}${d.override?' override':''}${d.graded?' · Timed mock':''}${d.carry.length?' · '+d.carry.length+' catch-up':''}${d.run.filter(t=>t.skill).length?' · '+d.run.filter(t=>t.skill).length+' targeted':''}${iso(date(i))===state.exam?' · Target date':''}${roadmapReviews(i,items)}</small></span>
 ${!d.run.length?'':plannedCount(d)===d.run.length?ic('circle-check'):`<small>${plannedCount(d)} / ${d.run.length}</small>`}${ic('chevron-right',16)}</button>`).join('')}</section></div>`
}
function toolbar(options,placeholder){
 return `<div class="filters"><input id="search" type="search" aria-label="Search" value="${esc(search)}" placeholder="${placeholder}">
 <select id="filter" aria-label="Filter">${Object.entries(options).map(([k,v])=>`<option value="${k}" ${filter===k?'selected':''}>${v}</option>`).join('')}</select></div><div class="flow"><small id="matches"></small><section class="card" id="list"></section></div>`
}
function practice(){
 return heading('Practice',`<div class="actions">${previousLink()+button('arena',ic('code-xml')+'Coding Arena','btn primary')+button('simulator','Full exam · 190 min')+button('coding','Coding mock')+button('smart',ic('rotate-ccw')+'Smart revision')+button('mock',ic('clipboard-list')+'Mock tests')}</div>`)+`<p>Work through a scheduled problem, revisit a mistake or find another exercise in your sheets.</p>`+
 toolbar({'':'All session tasks',code:'Coding',focus:'Targeted coding',apt:'Aptitude & verbal',high:'High priority',pending:'Unfinished',review:'Revision queue',sheet:'Workbook links'},'Search practice tasks…')
}
// Files stay in this tab. Only names already in the study catalog are matched.
function materialPicker(){
 if(!hosted)return '';
 const count=materials.size;
 return `<section class="card pad flow"><div class="between actions"><h3>Local study files</h3>
 ${button('materials',ic('folder-open',16)+(count?'Change folder':'Choose folder'),'chip')}</div>
 <p>${count?count+' of '+Object.keys(library).length+' files available in this tab.':'Choose your <b>resource</b> folder to open study files here.'} Files stay on your device. Reconnect after refreshing.</p></section>`
}
$('#materials').onchange=e=>{
 const catalog=new Set(Object.values(library).map(([path])=>path));
 const files=new Map();
 for(const file of e.target.files){
  const path=file.webkitRelativePath.replace(/^[^/]+\//,'resource/');
  if(catalog.has(path))files.set(path,file)
 }
 e.target.value='';
 if(!files.size)return toast('No matches. Choose the resource folder containing Coding Sheet.');
 materials.clear();
 for(const [path,file] of files)materials.set(path,file);
 if(view==='resources')render();
 toast(files.size+' study files connected. Select a file to open it.')
};
function openMaterial(path){
 const [name,fragment]=path.split('#');
 const file=materials.get(decodeURI(name));
 if(!file){
  toast('Choose the resource folder, then open the file again.');
  $('#materials').click();return
 }
 const url=URL.createObjectURL(file);
 const link=document.createElement('a');
 link.href=url+(fragment?'#'+fragment:'');
 link.rel='noopener noreferrer';
 if(/\.(pdf|png)$/i.test(file.name))link.target='_blank';
 else link.download=file.name;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),120000)
}
function resources(){
 return heading('Resources')+`<div class="actions">${external(legacy,'GitHub planner')+external(course,'KN Academy mocks')+external(official,'TCS hiring pattern')+button('sheet','Workbook links')}</div>`+materialPicker()+
 toolbar({'':'All local files',pdf:'PDFs',xlsx:'Spreadsheets',png:'Screenshots',pptx:'Presentation'},'Find a file or subject…')
}
function results(){
 let rows=[];
 const match=s=>s.toLowerCase().includes(search.trim().toLowerCase());
 function link(url,title,subtitle,n){return external(url,`<span class="tile">${ic(n)}</span><span class="flex">${esc(title)}<small>${esc(subtitle)}</small></span>`,'arrow-up-right','linkrow')}
 if(view==='resources'){
  const labels=['Coding list 1','Coding list 2','Coding list 3','Coding list 4','Topic overview','Quant priorities','Reasoning & verbal priorities','Advanced priorities','Roadmap overview','Roadmap weeks 1–2','Roadmap weeks 3–4','Roadmap weeks 5–6','Roadmap week 7'];
  let index=0;
  for(const [k,[url,pages]] of Object.entries(library)){
   const title=url.endsWith('png')?labels[index++]:k;
   if(match(title+' '+url)&&url.endsWith(filter))rows.push(link(encodeURI(url),title,pages?url.split('/')[1]+' · PDF · '+pages+' pages':url.split('/').pop(),'file-text'))
  }
 }else if(filter==='sheet'){
  for(const [name,url,book,row] of exercises)if(match([name,book,url].join(' ')))rows.push(link(url,name,book+' · Row '+row+' · '+new URL(url).hostname,'code-xml'));
 }else{
  for(const t of studyTasks)if(match([t.title,t.tag,categories[t.type],days[t.day].name].join(' '))&&(!filter||({code:t.type===0,focus:!!t.skill,apt:t.type>0&&t.type<5,high:priority.includes(t.topic),pending:!done(t),review:data(t).review})[filter]))rows.push(taskRow(t,true))
 }
 $('#matches').textContent=rows.length+' result'+(rows.length===1?'':'s');
 $('#list').innerHTML=rows.join('')||`<div class="pad">${filter==='review'?'Use “Flag for revision” inside a task to add it here.':'No matches. Try another search.'}</div>`
}
function progress(){
 const completed=studyTasks.filter(done);
 const studied=new Set(completed.map(t=>data(t).completedDay??t.day));
 const recordDay=a=>{
  const index=localDay(a.submitted);
  if(days[index])studied.add(index)
 };
 state.coding?.history.forEach(recordDay);
 for(const record of Object.values(state.arena||{}))record.history.forEach(recordDay);
 for(const r of Object.values(state.coding?.revisions||{}))r.history.forEach(recordDay);
 const dayCount=studied.size;
 const examAnswers=(state.coding?.history||[]).reduce((sum,a)=>sum+Object.keys(a.fullExam?.answers||{}).length,0);
 const coreDays=days.filter(d=>d.tasks.every(done)).length;
 const stat=(label,value)=>`<div class="card pad"><small>${label}</small><strong>${value}</strong></div>`;
 const breakdown=categories.map((cat,i)=>{
  const items=studyTasks.filter(t=>t.type===i),n=items.filter(done).length;
  return `<div><div class="between"><span>${cat}</span><small>${n} / ${items.length}</small></div><div class="track"><i style="width:${100*n/items.length}%"></i></div></div>`
 }).join('');
 const notes=days.flatMap((d,i)=>state.notes[i]?[`<details><summary>Day ${i+1} · ${d.name}</summary><pre>${esc(state.notes[i])}</pre>${button('day:'+i,'Open day','chip')}</details>`]:[]);
 return heading('Progress',button('settings',ic('database-backup')+'Backup'))+`<div class="stats">
 ${stat('Days studied',dayCount+' / 45')+stat('Coding tasks complete',completed.filter(t=>t.type===0).length+' / '+studyTasks.filter(t=>t.type===0).length)+stat('Aptitude questions logged',examAnswers+tasks.reduce((n,t)=>n+(+data(t).attempts||0),0))}</div>
 <div class="grid"><div class="flow">${typeof arjunReport==='function'?arjunReport():''}${typeof arjunRevisionCard==='function'?arjunRevisionCard():''}${paperMockCard()}${paperReport()}${paperRevisionCard()}${reportCard()}${readinessCard()}${topicCard()}<section class="card pad flow"><h2>Completion by section</h2><small>${coreDays} of 45 complete course checklists, including optional work</small>${breakdown}</section>
 <section class="card pad flow"><div class="between"><h2>Coding mocks</h2>${button('coding','Open mocks','chip')}</div>${codingHistory()}</section>
 <section class="card pad flow"><div class="between"><h2>Full exam reports</h2>${button('simulator','Open simulator','chip')}</div>${fullHistory()}</section>
 <section class="card pad flow"><div class="between"><h2>Manual mock results</h2>${button('mock','Log mock','chip')}</div>${historyRows()}</section>
 <section class="card pad flow"><h2>Session notes</h2>${notes.join('')||'<p>No notes yet.</p>'}</section></div>
 <div class="flow">${targetCard()}${notebookCard()}${revisionCard()}<section class="card pad flow"><h2>Flagged tasks</h2>
 <p>${flagged().length} tasks flagged. Redo each one without help before clearing it.</p>${button('review','Review tasks '+ic('arrow-right'))}</section>
 <section class="card pad flow"><h2>Study time</h2><p>Completed tasks account for ${duration(completed.reduce((n,t)=>n+t.min,0))||'0m'} of planned practice.</p></section>
 </div></div>`
}
function modal(title,content){
 stopProgram();
 const el=$('dialog');
 $('#panel').innerHTML=`<div class="dialoghead between"><h2 id="dlgTitle">${esc(title)}</h2>${icon('close','x','Close')}</div><div class="pad flow">${content}</div>`;
 el.setAttribute('aria-labelledby','dlgTitle');
 if(!el.open)el.showModal();el.scrollTop=0;tick()
}
function aptitude(t){
 const i=t.topic,[,q]=t.quiz,page=quantPages[i];
 const material=page?source('Quant Apptitute',page,'Quant guide'):t.type===3?source(i===26?'Email Writing':i===24?'Fill In the Blanks':'Verbal Ability'):''; 
 return `<h3>Quick check</h3><div>${esc(q)}</div>
 <div class="row"><input class="flex" data-field="answer" aria-label="Your answer" placeholder="Your answer" value="${esc(data(t).answer)}">${button('check','Check answer')}</div>
 <div id="feedback" role="status"></div>
 <p>Follow up with ${priority.includes(i)?15:10} questions on this topic from your materials or mock course. Record the total you attempted, including this check.</p>
 <div class="actions">${material+external(course,'KN Academy mocks')}</div>
 <div class="row"><span class="flex">Questions attempted</span>${button('attempt:-1',ic('minus',15),'chip','Subtract one')}<b id="attempts">${Number(data(t).attempts)||0}</b>${button('attempt:1',ic('plus',15),'chip','Add one')+button('attempt:10','+10','chip')}</div>`
}
function openTask(t,warmup=null){
 active=t;set(t,'opened',true);
 const d=studyPlan[plannedDay(t)],idx=d.run.findIndex(item=>item.id===t.id);
 const info=warmup?'<div class="note">Outline a solution and try one edge case. Your draft stays with the full exercise in Practice.</div>':t.skill?`<div class="note">Targeted practice · ${t.tag} · ${t.min} min</div>`:d.mock?`<div class="note">For a full simulation, pair 100 minutes of aptitude with a 90-minute graded coding mock. The PDF problems are available for extra practice.</div>`:'';
 const intro=`<div class="between"><span class="badge">${d.carry.includes(t)?'Catch-up · ':''}Day ${pad(d.index+1)} · ${categories[t.type]}</span><small>${warmup?'Coding warm-up':idx<0?'Optional practice':(idx+1)+' of '+d.run.length}</small></div>
 ${taskTimer(warmup?.min??t.min)}
 ${info}`;
 const notes=`<label>Notes & mistakes<textarea data-field="note" placeholder="Record an edge case, a mistake or a shortcut…">${esc(data(t).note)}</textarea></label>`;
 const actions=warmup?button('warmup:'+warmup.min,data(t).warmup?'Reopen warm-up':'Finish warm-up','btn primary'):`<div class="actions">${button('flag',flagLabel(t),data(t).review?'btn accent':'btn')+button('complete',done(t)?'Mark incomplete':idx<0||!d.run.slice(idx+1).some(x=>!stepDone(x))||view!=='today'?'Complete task':'Complete & next '+ic('arrow-right',16),'btn primary')}</div>`;
 modal(t.title,t.type===0?codingWorkspace(t,intro,notes,actions+(t.skill?notebookButton():'')):intro+(t.type===5?mockInfo():aptitude(t))+notes+actions);
 if(t.type===0)setupEditor();
 render()
}
function flagLabel(t){return ic('bookmark',16)+(data(t).review?'Remove from revision':'Flag for revision')}
function checkAnswer(){
 const ok=String(data(active).answer||'').trim().toLowerCase()===active.quiz[2].toLowerCase();
 $('#feedback').innerHTML=`<b class="${ok?'green':'accent'}">${ok?'Correct!':'Try again.'}</b><p>${esc(active.quiz[3])}</p>`;
}
function historyRows(){
 return state.mocks.map((m,i)=>`<div class="note"><div class="between"><strong>${esc(m.date)} · ${m.solved}/2 coding · ${m.score}% aptitude</strong>${icon('remove:'+i,'trash-2','Delete mock record')}</div><p>${esc(m.note)}</p></div>`).join('')||'<p>No scores recorded yet.</p>'
}
function mockInfo(){
 return `${button('simulator',ic('timer')+'Full exam simulator · 190 min','btn primary')}<p>Or use a mock paper or the linked course. Time numerical, verbal, reasoning and advanced quant/reasoning for 25 minutes each. Then spend 90 minutes on two coding problems.</p>
 <p>The 190-minute structure follows the earlier TCS hiring pattern. Two coding problems are a practice target. The 2027 format may change.</p>
 <div class="actions">${external(course,'KN Academy mock tests')+external(official,'Test pattern')}</div>
 <p>Course access may require sign-in or purchase. Enter results manually.</p>${button('mock','Log a result')}`
}
function mocks(){
 modal('Mock tests',`${button('simulator',ic('timer')+'Full exam simulator · 190 min','btn primary')}${fullHistory()}${button('coding',ic('code-xml')+'Coding mock · 2 questions in 90 min','btn primary')}<h3>External mock & manual log</h3>${taskTimer(190)}<div class="actions">${external(course,'KN Academy mocks')}</div>
 <p>For a full rehearsal, allow 75 minutes for foundation, 25 for advanced aptitude and 90 for coding. Try two problems in the coding block.</p>
 <div class="actions">${days.map((d,i)=>d.mock?button('day:'+i,'Day '+(i+1),'chip'):'').join('')}</div>
 <form id="score" class="flow">
 <label>Test date<input required type="date" name="date" value="${iso(new Date())}"></label>
 <div class="split"><label>Coding solved (0–2)<input type="number" name="solved" min="0" max="2" required></label><label>Aptitude accuracy (%)<input name="score" type="number" min="0" max="100" required></label></div>
 <label>What to revise<textarea name="note" placeholder="Test name and weak areas"></textarea></label>
 <button class="btn primary">Save result</button></form>${historyRows()}`)
}
function settings(){
 modal('Settings & backup',`<label>Exam target<input id="target" type="date" value="${state.exam}" min="2026-12-23"></label>
 <p>Set your expected exam date. The planner adjusts future practice, mock timing and final review within the 45-day course.</p>
 ${studyPlan[today()].left>0?'<div class="between"><b>Today’s time</b>'+availabilityButton(studyPlan[today()])+'</div>':''}
 <div class="between"><b>Recurring hours</b>${weeklyButton()}</div>
 <div class="between"><b>Appearance</b>${button('theme','Use '+(state.theme==='dark'?'light':'dark')+' mode')}</div>
 ${hosted?'<div class="between"><b>Cloud sync</b>'+cloudSync.menu()+'</div>':''}
 <h3>Browser storage</h3><p>The local file and live site have separate saves. Export here to move your work to another browser. On the live site, sign in to sync changes automatically. Restoring a backup while signed in also updates the cloud.</p>
 <div class="actions">${button('export',ic('download')+'Export backup','btn primary')+button('import',ic('upload')+'Restore backup')}</div>
 <details><summary>About the plan</summary><p>Daily plans prioritise coding and allow up to three hours most days. Full simulations allow 190 minutes. The final week gets lighter, with up to 90 and 45 minutes on the last two days. Optional exercises stay available in Practice.</p>
 <div class="actions">${external(official,'TCS pattern')+external(legacy,'Original planner')}</div></details>`)
}
function taskTimer(min){
 return `<div class="actions" data-goal="${min}">${button('time:'+min,ic('timer',16)+'Start '+min+' min','chip')}<b data-clock></b>${button('timer','','chip')+icon('reset','rotate-ccw','Reset timer')}</div>`
}
function tick(){
 const t=state.timer;
 if(t.end){
  t.left=Math.max(0,Math.ceil((t.end-Date.now())/1000));
  if(!t.left){t.end=0;save();toast('Time is up. Record your result.')}
 }
 const value=pad(Math.floor(t.left/60))+':'+pad(t.left%60);
 $$('[data-goal]').forEach(box=>{
  const goal=+box.dataset.goal;
  const running=!!t.end||t.left>0&&t.left<t.minutes*60;
  box.firstElementChild.hidden=running&&goal===t.minutes;
  box.querySelector('[data-act="timer"]').hidden=!running;
  box.querySelector('[data-act="reset"]').hidden=!running;
  box.querySelector('[data-clock]').dataset.preview=running?'':goal;
 });
 $$('[data-clock]').forEach(el=>el.textContent=el.dataset.preview?el.dataset.preview+':00':value);
 $$('[data-act="timer"]').forEach(el=>{
  const label=t.end?'Pause':!t.left?'Restart':t.left<t.minutes*60?'Resume':'Start';
  if(el.dataset.label!==label){el.innerHTML=ic(t.end?'pause':'play',16)+label+(el.closest('.timer')?' timer':'');el.dataset.label=label}
 });
 document.title=(t.end?value+' · ':'')+'TCS NQT 2027 · Study planner'
}
function resetTimer(minutes,run=false){
 const t=state.timer;
 if((t.end||t.left>0&&t.left<t.minutes*60)&&!confirm('Replace the current timer?'))return;
 state.timer={minutes,left:minutes*60,end:run?Date.now()+minutes*60000:0};save();render()
}
function download(filename,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function toggle(t){
 const complete=!done(t);
 if(complete&&t.day<today())(state.data[t.id]??={}).completedDay=today();
 else delete data(t).completedDay;
 set(t,'done',complete);render()
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link){e.preventDefault();navigate(link.hash.slice(1));return}
 const el=e.target.closest('[data-act]');if(!el)return;
 const [act,arg]=el.dataset.act.split(':');
 switch(act){
  case 'theme':state.theme=state.theme==='light'?'dark':'light';save();render();if($('dialog').open)settings();break;
  case 'materials':$('#materials').click();break;
  case 'study-file':openMaterial(el.dataset.path);break;
  case 'settings':settings();break;
  case 'profile':navigate('progress');break;
  case 'date':
   modal('Choose a study day',`<label>Session date<input id="pick" type="date" min="2026-12-23" max="2027-02-05" value="${iso(date(day))}"></label>
   <div class="actions">${button('go','Open session','btn primary')+button('today','Today')+button('plan','View roadmap')}</div>`);break;
  case 'go':{const n=dayNo($('#pick').value);if(n>=0&&n<45)navigate('today',n);else toast('Choose Dec 23 through Feb 5.');break}
  case 'day':navigate('today',+arg);break;
  case 'practice':navigate('practice');break
  case 'plan':navigate('plan');break;
  case 'today':navigate('today');break;
  case 'prev':case 'next':day+=act==='prev'?-1:1;render();break;
  case 'start':{
   const d=current(),step=d.run.find(t=>!stepDone(t));
   if(step)openPlanStep(d,step);else navigate('progress');break
  }
  case 'toggle':toggle(get(arg));break;
  case 'task':openTask(get(arg));break;
  case 'close':$('dialog').close();break;
  case 'review':case 'sheet':navigate('practice',day,act);break;
  case 'mock':mocks();break;
  case 'check':checkAnswer();break;
  case 'attempt':{
   const n=Math.max(0,Math.min(99999,(Number(data(active).attempts)||0)+Number(arg)));
   set(active,'attempts',n);$('#attempts').textContent=n;break
  }
  case 'flag':set(active,'review',!data(active).review);el.innerHTML=flagLabel(active);el.classList.toggle('accent',!!data(active).review);render();break;
  case 'warmup':{
   if(data(active).warmup){delete data(active).warmup;save()}
   else set(active,'warmup',+arg);
   $('dialog').close();render();break
  }
  case 'complete':{
   toggle(active);
   const d=studyPlan[plannedDay(active)],list=d.run;
   const idx=list.findIndex(t=>t.id===active.id);
   const next=idx>=0&&list.slice(idx+1).find(t=>!stepDone(t));
   if(done(active)&&next&&view==='today'&&d.index===day)openPlanStep(d,next);
   else $('dialog').close();
   break
  }
  case 'preset':case 'time':resetTimer(+arg,act==='time');break;
  case 'reset':resetTimer(state.timer.minutes);break;
  case 'timer':{
   const t=state.timer;tick();
   if(t.end)t.end=0;
   else{if(!t.left)t.left=t.minutes*60;t.end=Date.now()+t.left*1000}
   save();tick();break
  }
  case 'download':download('nqt-'+(editingMock()?'mock-q'+(editingMock().index+1):editingRevision()?'revision-'+editingRevision():editingArena()||active.id)+'.cpp',$('#cpp-source').value,'text/plain');break;
  case 'export':download('nqt-backup-'+iso(new Date())+'.json',JSON.stringify(state,null,2),'application/json');break;
  case 'import':$('#restore').click();break;
  case 'remove':if(confirm('Delete this mock result?')){state.mocks.splice(+arg,1);save();render();if($('dialog').open)mocks()}break
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.field){
  const mock=editingMock();
  if(mock)saveMockDraft(mock,el.dataset.field,el.value);
  else if(editingRevision())saveRevisionDraft(editingRevision(),el.dataset.field,el.value);
  else if(editingArena()){state.arena[editingArena()].draft[el.dataset.field]=el.value;mockSave()}
  else set(active,el.dataset.field,el.value)
 }
 if(el.dataset.note!==undefined){state.notes[el.dataset.note]=el.value;if(!save())toast('Save failed. Export a backup.')}
 if(el.id==='search'){search=el.value;results()}
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='filter'){filter=el.value;results()}
 if(el.id==='target'){
  if(!el.value||!el.validity.valid){el.value=state.exam;toast('Choose a date on or after Dec 23.');return}
  state.exam=el.value;save();render();toast('Target date updated')
 }
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='score')return;
 e.preventDefault();
 const m=Object.fromEntries(new FormData(e.target));m.score=+m.score;m.solved=+m.solved;
 state.mocks.unshift(m);save();render();mocks();toast('Mock result recorded')
});
$('#restore').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  const parsed=JSON.parse(await file.text());
  if(!valid(parsed))throw Error();
  if(!confirm('Replace all progress, drafts and settings with this backup?'))return;
  localStorage.setItem(storageKey,JSON.stringify(parsed));state=parsed;saving=true;
  $('dialog').close();render();save();toast('Backup restored');resumeCoding()
 }catch{toast('Restore failed. Check the backup and browser space.')}
};
calendarAtRender=localDay();
if(location.hash==='#pyq'||location.hash==='#arena'||Object.hasOwn(tabs,location.hash.slice(1)))view=location.hash.slice(1);
render();if(!save())toast('Storage unavailable. Use Export backup to keep your work.');
setInterval(tick,500);
cloudSync.init().finally(()=>{
 resumeCoding();
 if(location.hash==='#simulator'&&!state.coding?.current&&!$('dialog').open)simulator()
});
setInterval(mockTick,500);
setInterval(refreshCalendar,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCalendar()});
window.addEventListener('focus',refreshCalendar);
