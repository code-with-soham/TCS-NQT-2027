'use strict';
function examAttempts(){
 return (state.coding?.history||[]).flatMap((a,index)=>a.fullExam?[{a,index,stats:fullStats(a)}]:[])
  .sort((x,y)=>y.a.submitted-x.a.submitted)
}
function examHistorySummary(){
 const rows=examAttempts(),points=rows.map(x=>x.stats.points);
 if(rows.length<2)return '<small>Complete a second exam to compare section scores and timing.</small>';
 return `<div class="flow exam-overview">
 <div class="between"><b>${rows.length} attempts</b><small>Average ${Math.round(points.reduce((s,p)=>s+p,0)/rows.length)} · Best ${Math.max(...points)} / 180</small></div>
 <div><small>Recent points · oldest to newest</small>
 <div class="paper-trend">${rows.slice(0,10).reverse().map(({index,a,stats})=>
  button('attempt-review:'+index,`<span>${stats.points}</span><i style="height:${Math.max(2,stats.percent*0.52)}px"></i><small>${a.fullExam.form===1?'Orig':pad(a.fullExam.form-1)}</small>`,'',paperLabel(a.fullExam)+' · '+displayAttempt(a)+' · '+stats.points+'/180')
 ).join('')}</div></div>
 ${button('full-compare',ic('chart-no-axes-column',16)+'Compare attempts','btn primary')}</div>`
}
function examDelta(x,y){
 const a=x.stats,b=y.stats;
 const time=row=>Math.floor((row.a.submitted-row.a.fullExam.started)/1000);
 const metric=(label,now,then,max,unit='')=>({label,now,then,max,unit,
  change:now===null||then===null?null:now-then});
 const accuracy=r=>r.accuracy==='—'?null:parseInt(r.accuracy,10);
 return [
  metric('Total points',a.points,b.points,180),
  ...a.sections.map((s,i)=>metric(s.name,s.correct,b.sections[i].correct,s.total)),
  metric('C++ coding',a.coding,b.coding,100),
  metric('MCQ accuracy',accuracy(a),accuracy(b),100,'%'),
  metric('MCQs skipped',a.skipped,b.skipped,80,'skips'),
  metric('Time used',time(x),time(y),190*60,'time')
 ]
}
function compareExams(index){
 const attempts=examAttempts();
 if(attempts.length<2)return simulator();
 const start=attempts.find(x=>x.index===index)||attempts[0];
 const other=attempts.find(x=>x!==start&&x.a.fullExam.form===start.a.fullExam.form)||attempts.find(x=>x!==start);
 const options=chosen=>attempts.map(({a,index},i)=>`<option value="${index}" ${index===chosen.index?'selected':''}>#${attempts.length-i} · ${paperLabel(a.fullExam)} · ${displayAttempt(a)}</option>`).join('');
 modal('Compare attempts',`<div class="flow exam-compare">
 <label>Selected attempt<select id="compare-now">${options(start)}</select></label>
 <label>Compare against<select id="compare-then">${options(other)}</select></label>
 <div id="comparison" class="flow" aria-live="polite"></div></div>`);
 const now=$('#compare-now'),then=$('#compare-then');
 function update(){
  if(now.value===then.value)then.value=String(attempts.find(x=>x.index!==+now.value).index);
  for(const option of then.options)option.disabled=option.value===now.value;
  const get=el=>attempts.find(x=>x.index===+el.value);
  const x=get(now),y=get(then),metrics=examDelta(x,y);
  const caption=x.a.fullExam.form===y.a.fullExam.form?'Same MCQ paper. Retakes can benefit from familiarity.':'Different papers. Compare raw results with difficulty in mind.';
  function row({label,now,then,max,unit,change}){
   const format=value=>value===null?'—':unit==='time'?examDuration(value*1000):value+(unit==='%'?'%':'');
   const sign=change>0?'+':change<0?'−':'';
   const diff=change===null?'—':sign+(unit==='%'?Math.abs(change)+' pp':format(Math.abs(change)));
   const gain=unit==='skips'?-change:change;
   const colour=!change||unit==='time'?'':gain>0?'green':'bad';
   return `<div class="compare-row"><span>${label}${unit?'':' / '+max}</span><b>${format(now)}</b><span>${format(then)}</span><b class="${colour}">${diff}</b></div>`
  }
  const delta=metrics[0].change;
  $('#comparison').innerHTML=`<div class="note">
   <h3>${delta===0?'Same score':Math.abs(delta)+' point'+(Math.abs(delta)===1?'':'s')+(delta>0?' higher':' lower')}</h3>
   <p>${caption}</p></div>
   <div><div class="compare-row muted"><span>Metric</span><span>Selected</span><span>Baseline</span><span>Change</span></div>
   ${metrics.map(row).join('')}</div>
   <small>Change = selected minus baseline. Accuracy uses attempted MCQs only. “pp” means percentage points. Less time can also mean more skipped questions.</small>
   <div class="actions">${button('attempt-review:'+x.index,'Selected report','btn primary')+button('attempt-review:'+y.index,'Baseline report')}</div>
   ${button('simulator','Back to papers','chip')}`
 }
 now.onchange=then.onchange=update;update()
}
