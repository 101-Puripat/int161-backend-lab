import {theoryQuestions,theoryBankRevision,theoryTopics} from './content/theory-questions.mjs';
import {questionReading} from './content/question-reading.mjs';
import {filterTheoryQuestions,theoryScore,restoreTheorySession,beginTheoryRetry,chooseTheoryAnswer,checkTheoryAnswer,theoryTopicStats,rememberTheoryReading,resumeTheoryReading,serializeTheorySession} from './theory-session.mjs';
export {filterTheoryQuestions,theoryScore,restoreTheoryAttempt} from './theory-session.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
 th:{title:'ข้อสอบทฤษฎี 60 ข้อ',intro:'เลือกคำตอบ ตรวจและอ่านเหตุผลทีละข้อ ถ้ายังไม่ถูกสามารถลองข้อนั้นใหม่ได้ คะแนนครั้งแรกเก็บแยกจากผลทบทวน',question:'ข้อ',previous:'ข้อก่อนหน้า',next:'ข้อต่อไป',submit:'ตรวจข้อนี้และดูเฉลย',retry:'ลองตอบข้อนี้ใหม่',first:'คะแนนครั้งแรก',correct:'ตอบถูก',wrong:'ยังไม่ถูก',corrected:'แก้ถูกหลังทบทวน',answer:'คำตอบที่ถูก',explain:'คำอธิบาย',reset:'เริ่มทั้งชุดใหม่',topic:'เลือกบท',all:'ทุกบท · 60 ข้อ',review:'ทบทวนข้อที่เคยผิด',read:'อ่านเรื่องที่เกี่ยวข้อง',summary:'ผลสรุปรายบท',details:'ดูความคืบหน้าและเรื่องที่ควรทบทวน',empty:'ยังไม่ได้ตรวจคำตอบ'},
 en:{title:'Theory exam · 60 questions',intro:'Choose and check one question at a time. Retry incorrect answers while keeping your first-attempt score separate.',question:'Question',previous:'Previous',next:'Next',submit:'Check this answer',retry:'Try this question again',first:'First-attempt score',correct:'Correct',wrong:'Incorrect',corrected:'Correct after review',answer:'Correct answer',explain:'Explanation',reset:'Restart all questions',topic:'Topic',all:'All topics · 60 questions',review:'Review previously wrong answers',read:'Read the related lesson',summary:'Results by topic',details:'View progress and recommended reading',empty:'No answers checked yet'}
};
export function setupTheoryExam(confirm,openReading){
 const container=document.querySelector('#theory-content');
 let previous;
 try{previous=JSON.parse(localStorage.getItem('int161-theory-v1')||'null');}catch{}
 const session=restoreTheorySession(previous);
 const updatedBank=Boolean(previous&&previous.bankRevision!==theoryBankRevision);
 let summaryOpen=false;
 const save=()=>{try{localStorage.setItem('int161-theory-v1',JSON.stringify(serializeTheorySession(session)));}catch{}};
 const title=id=>theoryTopics[id][session.language];
 function state(q){
  if(!session.checked[q.id])return q.id in session.answers?'answered':'unanswered';
  if(session.answers[q.id]===q.answer)return 'correct';
  const retry=session.retries[q.id];return retry?.checked&&retry.answer===q.answer?'corrected':'wrong';
 }
 function navigate(index){session.index=index;session.readingReturn=null;save();render();container.querySelector('legend').focus();}
 function readQuestion(id){rememberTheoryReading(session,id);save();const target=questionReading(id);openReading?.(target.chapterId,target.topicId);}
 function jumpTopic(id){
  session.topicFilter=Object.hasOwn(theoryTopics,id)?id:'http';session.wrongOnly=false;session.readingReturn=null;
  const items=filterTheoryQuestions(session.topicFilter,session.answers,session.checked);
  session.index=(items.find(q=>!session.checked[q.id])||items[0]).id-1;save();render();
 }
 function render(){
  const {answers,checked,retries,language}=session,text=labels[language];
  let visible=filterTheoryQuestions(session.topicFilter,answers,checked,session.wrongOnly);
  if(!visible.length){session.wrongOnly=false;visible=filterTheoryQuestions(session.topicFilter,answers,checked);}
  if(!visible.some(q=>q.id===session.index+1))session.index=visible[0].id-1;
  const q=theoryQuestions[session.index],position=visible.indexOf(q),retry=retries[q.id];
  const choice=retry?retry.answer:answers[q.id],submitted=retry?retry.checked:checked[q.id]===true;
  const correct=choice===q.answer,stats=theoryTopicStats(session),checkedCount=Object.keys(checked).length;
  const correctedCount=stats.reduce((n,t)=>n+t.corrected,0),wrongCount=stats.reduce((n,t)=>n+t.wrong,0);
  const localDone=visible.filter(q=>checked[q.id]).length;
  container.lang=language;
  container.innerHTML=`
   <div class="theory-header"><div><h2>${text.title}</h2><p>${text.intro}</p></div><div class="language-switch" role="group" aria-label="Language"><button type="button" data-language="th" aria-pressed="${language==='th'}">TH</button><button type="button" data-language="en" aria-pressed="${language==='en'}">ENG</button></div></div>
   <p class="exam-bank-note">${language==='th'?'แนวข้อสอบคาดการณ์จากบทเรียนและตัวอย่างที่ให้มา ไม่ใช่ข้อสอบจริง':'Original practice based on the supplied course materials, not the actual exam paper.'}</p>
   ${updatedBank?`<p class="usage-note" role="status">${language==='th'?'อัปเดตชุดคำถามแล้ว เก็บคำตอบเดิมเฉพาะข้อที่คำถาม ตัวเลือก และเฉลยยังตรงกัน':'Question bank updated. Only answers to unchanged questions are retained.'}</p>`:''}
   <div class="theory-status"><strong id="theory-progress">${language==='th'?'ตรวจแล้ว':'Checked'} ${checkedCount}/60</strong><span>${checkedCount?text.first+' '+theoryScore(answers,checked)+'/'+checkedCount:text.empty}</span><button id="theory-reset" class="text-button">${text.reset}</button></div>
   <div class="theory-filter-bar"><label>${text.topic}<select id="theory-topic"><option value="all">${text.all}</option>${Object.keys(theoryTopics).map(id=>`<option value="${id}">${escape(title(id))}</option>`).join('')}</select></label><button id="theory-wrong" class="button secondary" aria-pressed="${session.wrongOnly}" ${filterTheoryQuestions(session.topicFilter,answers,checked,true).length?'':'disabled'}>${text.review}</button><button id="theory-read" class="text-button">${text.read}</button></div>
   ${wrongCount?`<p class="review-progress">${language==='th'?'แก้ถูกหลังทบทวน '+correctedCount+'/'+wrongCount+' ข้อที่เคยผิด · คะแนนครั้งแรกคงเดิม และกลับมาทบทวนข้อเหล่านี้ได้เสมอ':'Corrected after review: '+correctedCount+'/'+wrongCount+' previously wrong questions. Your first-attempt score stays unchanged.'}</p>`:''}
   <div class="theory-layout"><article class="theory-question"><div class="theory-question-meta">${text.question} ${q.id}/60 · ${escape(title(q.topic))}${session.topicFilter!=='all'||session.wrongOnly?`<br>${language==='th'?'ข้อในชุดที่เลือก':'In this selection'} ${position+1}/${visible.length} · ${language==='th'?'ตรวจแล้ว':'Checked'} ${localDone}/${visible.length}`:''}</div>
   ${retry?`<p class="retry-note">${language==='th'?'กำลังทบทวนข้อนี้ · คำตอบครั้งแรกไม่ถูกเปลี่ยน':'Review attempt · your original answer is preserved'}</p>`:''}
   <fieldset><legend tabindex="-1">${escape(q.question[language])}</legend>${q.options.map((option,n)=>`<label class="theory-option ${submitted&&n===q.answer?'answer-correct':''} ${submitted&&choice===n&&!correct?'answer-wrong':''}"><input type="radio" name="theory-answer" value="${n}" ${choice===n?'checked':''} ${submitted?'disabled':''}><span><b>${String.fromCharCode(65+n)}.</b> ${escape(option[language])}</span></label>`).join('')}</fieldset>
   ${submitted?`<div id="theory-feedback" class="theory-explanation ${correct?'correct':'wrong'}" tabindex="-1" role="status"><strong>${correct?(retry?text.corrected:text.correct):text.wrong}</strong><p>${text.answer} · ${String.fromCharCode(65+q.answer)}. ${escape(q.options[q.answer][language])}</p><h3>${text.explain}</h3><p>${escape(q.explanation[language])}</p></div>`:''}
   <div class="theory-controls"><button id="theory-prev" class="button secondary" ${position===0?'disabled':''}>${text.previous}</button><button id="theory-next" class="button ${submitted?'primary':'secondary'}" ${position===visible.length-1?'disabled':''}>${text.next}</button>${!submitted?`<button id="theory-submit" class="button primary" ${Number.isInteger(choice)?'':'disabled'}>${text.submit}</button>`:''}${submitted&&checked[q.id]&&answers[q.id]!==q.answer?`<button id="theory-retry" class="button secondary">${text.retry}</button>`:''}</div>
   ${checkedCount===60?`<p class="usage-note">${language==='th'?'ตรวจครบ 60 ข้อแล้ว ดูผลสรุปรายบทด้านล่างและเลือกทบทวนจุดที่ยังไม่แม่นได้เลย':'All 60 questions checked. Review your topic results below and revisit areas that need practice.'}</p>`:''}</article>
   <div><nav class="theory-question-map" aria-label="${text.title}">${visible.map(item=>{const status=state(item);return `<button type="button" data-question="${item.id-1}" class="question-jump ${status} ${item===q?'current':''}" aria-current="${item===q?'step':'false'}" aria-label="${text.question} ${item.id} · ${status==='corrected'?text.corrected:status==='correct'?text.correct:status==='wrong'?text.wrong:status==='answered'?(language==='th'?'เลือกแล้ว ยังไม่ตรวจ':'Selected, not checked'):(language==='th'?'ยังไม่ตอบ':'Unanswered')}">${item.id}</button>`;}).join('')}</nav><p class="question-map-key">${language==='th'?'เขียว = ถูกครั้งแรก · แดง = เคยผิด · น้ำเงิน = แก้ถูกหลังทบทวน':'Green: first correct · Red: previously wrong · Blue: corrected after review'}</p></div></div>
   <details id="theory-topic-summary" class="topic-summary" ${summaryOpen||checkedCount===60?'open':''}><summary><strong>${text.summary}</strong> · ${text.details}</summary><div class="topic-stats-grid">${stats.map(item=>{const target=questionReading(item.questionId);return `<article><h3>${escape(title(item.id))}</h3><p>${text.first}: ${item.checked?item.correct+'/'+item.checked:'—'} · ${language==='th'?'ตรวจแล้ว':'Checked'} ${item.checked}/${item.total}</p><progress value="${item.checked}" max="${item.total}" aria-label="${escape(title(item.id))}"></progress><p>${language==='th'?'เคยผิด '+item.wrong+' · แก้ถูกหลังทบทวน '+item.corrected:'Previously wrong '+item.wrong+' · Corrected '+item.corrected}</p>${item.wrong?`<p class="topic-recommendation">${language==='th'?'ควรทบทวน: ':'Review: '}${escape(language==='th'?target.title:theoryQuestions[item.questionId-1].question.en)}</p><button class="text-button" data-topic-read="${item.questionId}">${text.read}</button>`:''}<button class="button secondary" data-topic-practice="${item.id}">${language==='th'?'ทำหมวดนี้':'Practice this topic'}</button></article>`;}).join('')}</div></details>`;
  const summary=container.querySelector('#theory-topic-summary');summary.ontoggle=()=>{summaryOpen=summary.open;};
  container.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{session.language=b.dataset.language;save();render();});
  container.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>navigate(Number(b.dataset.question)));
  container.querySelectorAll('input[name="theory-answer"]').forEach(input=>input.onchange=()=>{
   if(!chooseTheoryAnswer(session,q.id,Number(input.value)))return;
   save();container.querySelector('#theory-submit').disabled=false;
   if(!checked[q.id]){
    const jump=container.querySelector(`[data-question="${q.id-1}"]`);
    jump.className='question-jump answered current';
    jump.setAttribute('aria-label',text.question+' '+q.id+' · '+(language==='th'?'เลือกแล้ว ยังไม่ตรวจ':'Selected, not checked'));
   }
  });
  container.querySelector('#theory-prev').onclick=()=>{if(position>0)navigate(visible[position-1].id-1);};
  container.querySelector('#theory-next').onclick=()=>{if(position<visible.length-1)navigate(visible[position+1].id-1);};
  const submit=container.querySelector('#theory-submit');
  if(submit)submit.onclick=()=>{if(checkTheoryAnswer(session,q.id)){save();render();container.querySelector('#theory-feedback').focus();}};
  const retryButton=container.querySelector('#theory-retry');
  if(retryButton)retryButton.onclick=()=>{if(beginTheoryRetry(session,q.id)){save();render();container.querySelector('legend').focus();}};
  const picker=container.querySelector('#theory-topic');picker.value=session.topicFilter;
  picker.onchange=()=>{session.topicFilter=picker.value;session.wrongOnly=false;session.readingReturn=null;render();save();};
  container.querySelector('#theory-wrong').onclick=()=>{session.wrongOnly=!session.wrongOnly;session.readingReturn=null;render();save();};
  container.querySelector('#theory-read').onclick=()=>readQuestion(q.id);
  container.querySelectorAll('[data-topic-read]').forEach(b=>b.onclick=()=>readQuestion(Number(b.dataset.topicRead)));
  container.querySelectorAll('[data-topic-practice]').forEach(b=>b.onclick=()=>{jumpTopic(b.dataset.topicPractice);container.querySelector('legend').focus();});
  container.querySelector('#theory-reset').onclick=()=>confirm(language==='th'?'เริ่มข้อสอบทั้งชุดใหม่?':'Restart the entire exam?',`<p>${language==='th'?'ล้างคำตอบ คะแนนครั้งแรก และผลทบทวนทั้ง 60 ข้อ ถ้าต้องการฝึกเพียงข้อเดียวให้ใช้ “ลองตอบข้อนี้ใหม่”':'This clears all 60 first answers and review attempts. To retry just one incorrect question, use Try this question again.'}</p>`,[{label:language==='th'?'ยกเลิก':'Cancel'},{label:text.reset,primary:true,action:()=>{session.answers={};session.checked={};session.retries={};session.index=0;session.wrongOnly=false;session.readingReturn=null;save();render();}}]);
  save();
 }
 render();
 return {
  progress:()=>({checked:Object.keys(session.checked).length,correct:theoryScore(session.answers,session.checked),wrong:filterTheoryQuestions('all',session.answers,session.checked,true).length,corrected:theoryTopicStats(session).reduce((n,t)=>n+t.corrected,0)}),
  openTopic:jumpTopic,readingReturn:()=>session.readingReturn,
  resumeFromReading(){if(!resumeTheoryReading(session))return false;save();render();return true;},
  reviewWrong(){if(!filterTheoryQuestions('all',session.answers,session.checked,true).length)return false;session.topicFilter='all';session.wrongOnly=true;session.readingReturn=null;render();return true;}
 };
}
