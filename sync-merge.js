'use strict';
// Local appearance, navigation and focus timer remain device specific.
// Exam clocks live in coding.current and always travel with the drafts.
function studySnapshot(s){
 const {version,exam,data,notes,mocks,arena={},topicDays={},weekly={},availability={},planLog={}}=s;
 const {current=null,history=[],revisions={}}=s.coding||{};
 return JSON.parse(JSON.stringify({version,exam,data,notes,mocks,arena,topicDays,weekly,availability,planLog,coding:{current,history,revisions}}))
}
function validSnapshot(snapshot){
 return snapshot&&valid({...defaults(),...snapshot})&&snapshot.coding&&
  Object.hasOwn(snapshot,'data')&&Object.hasOwn(snapshot,'notes')&&Object.hasOwn(snapshot,'mocks')
}
// Snapshots are JSON. Object insertion order is not a progress change.
function sameStudy(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&sameStudy(a[k],b[k]))
}
// Read-only backup verification. Allow additions, preserving duplicate
// entries and relative order in histories. Changed values fail the check.
function containsStudy(current,before){
 if(current===before)return true;
 if(!current||!before||typeof current!=='object'||typeof before!=='object'||Array.isArray(current)!==Array.isArray(before))return false;
 if(Array.isArray(before)){
  let i=0;
  for(const value of current)if(i<before.length&&containsStudy(value,before[i]))i++;
  return i===before.length
 }
 return Object.keys(before).every(k=>Object.hasOwn(current,k)&&containsStudy(current[k],before[k]))
}
function mergeStudy(base,device,cloud,prefer=''){
 const conflicts=new Set();
 const equal=sameStudy;
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const keys=(...objects)=>new Set(objects.flatMap(o=>Object.keys(o||{})));
 function choose(b,l,r,label){
  if(equal(l,r)||equal(b,r))return l;
  if(equal(b,l))return r;
  conflicts.add(label);
  return prefer==='cloud'?r:l
 }
 function merge(b,l,r,label){
  if(equal(l,r)||equal(b,r))return l;
  if(equal(b,l))return r;
  if(l?.fullExam&&r?.fullExam&&l.submitted&&r.submitted&&!equal(l.fullExam,r.fullExam)){
   return choose(b,l,r,'Full exam results')
  }
  if(record(l)&&record(r)){
   return Object.fromEntries([...keys(b,l,r)].map(k=>[k,merge(b?.[k],l[k],r[k],label)]))
  }
  return choose(b,l,r,label)
 }
 // Match attempts by their stable submission identity, never by array index.
 function history(b,l,r,id,label){
  if(equal(l,r)||equal(b,r))return [...l];
  if(equal(b,l))return [...r];
  const index=xs=>{
   const counts=new Map();
   return Object.fromEntries(xs.map(x=>{
    const k=id(x),n=counts.get(k)||0;counts.set(k,n+1);
    return [k+'#'+n,x]
   }))
  };
  return Object.values(merge(index(b),index(l),index(r),label)).filter(Boolean)
 }
 const [b,l,r]=[base.coding,device.coding,cloud.coding];
 const attemptId=a=>a.fullExam?'full-'+a.fullExam.started:a.start;
 const attempts=history(b.history,l.history,r.history,attemptId,'Mock attempts').sort((a,b)=>b.start-a.start);
 const revisions=Object.fromEntries([...keys(b.revisions,l.revisions,r.revisions)].map(id=>{
  const [old,left,right]=[b,l,r].map(x=>x.revisions[id]);
  if(!left||!right)return [id,choose(old,left,right,'Revision history')];
  const retries=history(old?.history||[],left.history,right.history,x=>x.submitted,'Revision scores').sort((a,b)=>a.submitted-b.submitted);
  const pending=choose(old?.pending,left.pending,right.pending,'Pending revision');
  return [id,{draft:merge(old?.draft,left.draft,right.draft,'Revision drafts'),
   edited:choose(old?.edited,left.edited,right.edited,'Revision drafts'),history:retries,
   pending:pending&&retries.some(x=>x.submitted===pending.submitted)?null:pending}]
 }));
 let current;
 const samePaper=(a,b)=>attemptId(a)===attemptId(b)&&a.mode===b.mode&&a.paper===b.paper&&equal(a.ids,b.ids)&&a.fullExam?.form===b.fullExam?.form;
 const sameAttempt=l.current&&r.current&&b.current&&samePaper(l.current,r.current)&&samePaper(l.current,b.current);
 if(sameAttempt&&l.current.fullExam){
  const [old,left,right]=[b,l,r].map(x=>x.current.fullExam);
  // Preserve a locked section as a unit. Never mix a later deadline with
  // earlier answers. Within an open section, merge separate question edits.
  if(l.current.submitted||r.current.submitted||left.section!==right.section||!equal(left.elapsed,right.elapsed)){
   current=choose(b.current,l.current,r.current,'Full exam section')
  }else{
   const at=left.at===old.at?right.at:left.at;
   const answers=merge(old.answers,left.answers,right.answers,'Exam answers');
   const flags=merge(old.flags,left.flags,right.flags,'Exam flags');
   const drafts=l.current.drafts.map((d,i)=>merge(b.current.drafts[i],d,r.current.drafts[i],'Mock draft '+(i+1)));
   current={...l.current,fullExam:{...left,at,answers,flags},drafts,index:l.current.index===b.current.index?r.current.index:l.current.index}
  }
 }else if(sameAttempt&&
    !l.current.submitted&&!r.current.submitted){
  // Both devices may have edited different answers in the same timed mock.
  const drafts=l.current.drafts.map((d,i)=>merge(b.current.drafts[i],d,r.current.drafts[i],'Mock draft '+(i+1)));
  current={...l.current,drafts,index:l.current.index===b.current.index?r.current.index:l.current.index}
 }else current=choose(b.current,l.current,r.current,'Active coding mock');
 // A submitted mock must not restart on another device.
 const closesDraft=[l.current,r.current].some(draft=>draft&&!equal(draft,b.current)&&attempts.some(a=>attemptId(a)===attemptId(draft)&&!equal(a.drafts,draft.drafts)));
 if(closesDraft)conflicts.add('Submitted mock and concurrent draft (download both backups before closing the draft)');
 if(current&&attempts.some(a=>attemptId(a)===attemptId(current))){
  current=null
 }
 const arena=Object.fromEntries([...keys(base.arena,device.arena,cloud.arena)].map(id=>{
  const [prior,local,remote]=[base,device,cloud].map(s=>s.arena?.[id]);
  if(!local||!remote)return [id,choose(prior,local,remote,'Arena practice')];
  const attempts=history(prior?.history||[],local.history,remote.history,x=>x.submitted,'Arena submissions');
  const day=Math.max(local.day??-1,remote.day??-1);
  return [id,{draft:merge(prior?.draft,local.draft,remote.draft,'Arena drafts'),
   day:day<0?undefined:day,
   history:attempts.sort((a,b)=>a.submitted-b.submitted)}]
 }));
 const merged=JSON.parse(JSON.stringify({
  arena,
  topicDays:merge(base.topicDays||{},device.topicDays||{},cloud.topicDays||{},'Coding topics'),
  weekly:merge(base.weekly||{},device.weekly||{},cloud.weekly||{},'Weekly schedule'),
  availability:merge(base.availability||{},device.availability||{},cloud.availability||{},'Daily study time'),
  planLog:mergeForecasts(base.planLog,device.planLog,cloud.planLog),
  version:1,exam:choose(base.exam,device.exam,cloud.exam,'Exam target'),
  notes:merge(base.notes,device.notes,cloud.notes,'Session notes'),
  data:merge(base.data,device.data,cloud.data,'Study tasks or drafts'),
  mocks:history(base.mocks,device.mocks,cloud.mocks,JSON.stringify,'Manual mock scores'),
  coding:{current,history:attempts,revisions}
 }));
 return {merged:studySnapshot(merged),conflicts:[...conflicts],closesDraft}
}
