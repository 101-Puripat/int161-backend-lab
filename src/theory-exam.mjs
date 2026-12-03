import {renderTheoryAnswerKey} from './theory-answer-key.mjs';
import {examConfig,theoryTopicForChapter} from './content/exam-config.mjs';
import {newTimedExam,startTimedExam,timedRemaining,submitTimedExam,chooseTimedAnswer} from './theory-timer.mjs';
import {theoryQuestions,theoryBankRevision,theoryTopics} from './content/theory-questions.mjs';
import {questionReading} from './content/question-reading.mjs';
import {filterTheoryQuestions,theoryScore,restoreTheorySession,beginTheoryRetry,chooseTheoryAnswer,checkTheoryAnswer,theoryTopicStats,rememberTheoryReading,resumeTheoryReading,serializeTheorySession} from './theory-session.mjs';
export {filterTheoryQuestions,theoryScore,restoreTheoryAttempt} from './theory-session.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
 th:{title:'ข้อสอบทฤษฎี 55 ข้อ',intro:'เลือกคำตอบ ตรวจและอ่านเหตุผลทีละข้อ ถ้ายังไม่ถูกสามารถลองข้อนั้นใหม่ได้ คะแนนครั้งแรกเก็บแยกจากผลทบทวน',question:'ข้อ',previous:'ข้อก่อนหน้า',next:'ข้อต่อไป',submit:'ตรวจข้อนี้และดูเฉลย',retry:'ลองตอบข้อนี้ใหม่',first:'คะแนนครั้งแรก',correct:'ตอบถูก',wrong:'ยังไม่ถูก',corrected:'แก้ถูกหลังทบทวน',answer:'คำตอบที่ถูก',explain:'คำอธิบาย',reset:'เริ่มทั้งชุดใหม่',topic:'เลือกบท',all:'ทุกบท · 55 ข้อ',review:'ทบทวนข้อที่เคยผิด',read:'อ่านเรื่องที่เกี่ยวข้อง',summary:'ผลสรุปรายบท',details:'ดูความคืบหน้าและเรื่องที่ควรทบทวน',empty:'ยังไม่ได้ตรวจคำตอบ'},
 en:{title:'Theory exam · 55 questions',intro:'Choose and check one question at a time. Retry incorrect answers while keeping your first-attempt score separate.',question:'Question',previous:'Previous',next:'Next',submit:'Check this answer',retry:'Try this question again',first:'First-attempt score',correct:'Correct',wrong:'Incorrect',corrected:'Correct after review',answer:'Correct answer',explain:'Explanation',reset:'Restart all questions',topic:'Topic',all:'All topics · 55 questions',review:'Review previously wrong answers',read:'Read the related lesson',summary:'Results by topic',details:'View progress and recommended reading',empty:'No answers checked yet'}
};
export function setupTheoryExam(confirm,openReading,{onModeChange=()=>{}}={}){
 const container=document.querySelector('#theory-content');
 let previous;
 try{previous=JSON.parse(localStorage.getItem('int161-theory-v1')||'null');}catch{}
 const session=restoreTheorySession(previous);
 const updatedBank=Boolean(previous&&previous.bankRevision!==theoryBankRevision);
 let summaryOpen=false;
 const save=()=>{try{localStorage.setItem('int161-theory-v1',JSON.stringify(serializeTheorySession(session)));}catch{}};
 const title=id=>theoryTopics[id][session.language];
 const clock=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 function displaySession(){return session.mode==='exam'&&session.timedExam.status!=='idle'?{...session,answers:session.timedExam.answers,checked:session.timedExam.status==='submitted'?Object.fromEntries(theoryQuestions.map(q=>[q.id,true])):{},retries:{}}:session;}
 function modeControls(){const running=session.timedExam.status==='running';return `<div class="exam-mode-switch"><button class="button secondary" data-theory-mode="practice" aria-pressed="${session.mode==='practice'}" ${running?'disabled':''}>${session.language==='th'?'ฝึกทีละข้อ':'Practice'}</button><button class="button secondary" data-theory-mode="exam" aria-pressed="${session.mode==='exam'}">${session.language==='th'?'จำลองสอบ 55 ข้อ · 60 นาที':'Mock exam · 55 questions · 60 minutes'}</button><button class="button secondary" data-theory-mode="answers" aria-pressed="${session.mode==='answers'}" ${running?'disabled':''}>${session.language==='th'?'อ่านเฉลยครบ 55 ข้อ':'Read all 55 answers'}</button></div>`;}
 function attachModes(){container.querySelectorAll('[data-theory-mode]').forEach(b=>b.onclick=()=>{if(session.timedExam.status==='running'&&b.dataset.theoryMode!=='exam')return;session.mode=b.dataset.theoryMode;session.readingReturn=null;save();render();});}
 function finish(){if(submitTimedExam(session.timedExam)){save();render();}}
 function lobby(){
  container.lang=session.language;
  const en=session.language==='en';
  container.innerHTML=modeControls()+`<article class="exam-lobby"><div class="language-switch" role="group" aria-label="Language"><button data-language="th" aria-pressed="${!en}">TH</button><button data-language="en" aria-pressed="${en}">ENG</button></div><h2>${en?'Final mock exam · 55 questions / 60 minutes':'จำลองสอบไฟนอล · 55 ข้อ / 60 นาที'}</h2><p>${en?'Single choice · Closed book, as announced by the teacher. Average total time is about 65 seconds per question.':'Single Choose · Close Book ตามประกาศอาจารย์ เลือกข้อละหนึ่งคำตอบ เวลาเฉลี่ยทั้งหมดประมาณ 65 วินาทีต่อข้อ'}</p><p>${en?'Explanations and lesson links are hidden while the exam is running. Submit when ready, or it submits automatically at expiry. The clock continues across reloads and closed tabs.':'ระหว่างจำลองสอบจะซ่อนเฉลยและลิงก์อ่านเนื้อหา ส่งเมื่อพร้อมหรือส่งอัตโนมัติเมื่อหมดเวลา เวลายังเดินแม้รีเฟรชหรือปิดหน้าเว็บ'}</p><p>${en?'Practice allocation: Prisma 22 / Auth 18 / Validation 15. This allocation is our training design; the teacher has not announced per-topic counts.':'ชุดฝึกจัด Prisma 22 / Auth 18 / Validation 15 ข้อ สัดส่วนนี้ใช้สำหรับฝึก อาจารย์ไม่ได้ประกาศจำนวนแยกรายหัวข้อ'}</p><button id="theory-exam-start" class="button primary">${en?'Start 60-minute mock exam':'เริ่มจำลองสอบ 60 นาที'}</button></article>`;
  attachModes();container.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{session.language=b.dataset.language;save();render();});
  container.querySelector('#theory-exam-start').onclick=()=>{session.timedExam=startTimedExam();session.index=0;save();render();};
 }

 function state(q){
  const current=displaySession();
  if(!(q.id in current.answers))return 'unanswered';
  if(!current.checked[q.id])return 'answered';
  if(current.answers[q.id]===q.answer)return 'correct';
  const retry=current.retries[q.id];return retry?.checked&&retry.answer===q.answer?'corrected':'wrong';
 }
 function navigate(index){session.index=index;session.readingReturn=null;save();render();container.querySelector('legend').focus();}
 function readQuestion(id){rememberTheoryReading(session,id);save();const target=questionReading(id);openReading?.(target.chapterId,target.topicId);}
 function jumpTopic(id){
  session.mode='practice';session.topicFilter=theoryTopicForChapter(id);session.wrongOnly=false;session.readingReturn=null;
  const items=filterTheoryQuestions(session.topicFilter,session.answers,session.checked);
  session.index=(items.find(q=>!session.checked[q.id])||items[0]).id-1;save();render();
 }
 function render(){
  if(session.timedExam.status==='running'&&timedRemaining(session.timedExam)<=0)submitTimedExam(session.timedExam);
  if(session.timedExam.status==='running'&&session.mode==='answers')session.mode='exam';
  onModeChange(session.mode,session.timedExam.status==='running'&&timedRemaining(session.timedExam)>0);
  const timed=session.mode==='exam',running=timed&&session.timedExam.status==='running';
  if(session.mode==='answers'){
   renderTheoryAnswerKey(container,{controls:modeControls(),language:session.language,topic:session.answerTopic,query:session.answerQuery,
    onLanguage:language=>{session.language=language;save();render();},
    onTopic:topic=>{session.answerTopic=topic;save();},onQuery:query=>{session.answerQuery=query;save();},onRead:readQuestion});
   attachModes();save();return;
  }
  if(timed&&session.timedExam.status==='idle'){save();lobby();return;}
  const current=displaySession(),{answers,checked,retries,language}=current,text=labels[language];
  const filter=timed?'all':session.topicFilter,wrongOnly=timed?false:session.wrongOnly;
  let visible=filterTheoryQuestions(filter,answers,checked,wrongOnly);
  if(!visible.length){session.wrongOnly=false;visible=filterTheoryQuestions(filter,answers,checked);}
  if(!visible.some(q=>q.id===session.index+1))session.index=visible[0].id-1;
  const q=theoryQuestions[session.index],position=visible.indexOf(q),retry=retries[q.id];
  const choice=retry?retry.answer:answers[q.id],submitted=retry?retry.checked:checked[q.id]===true;
  const correct=choice===q.answer,stats=theoryTopicStats(current),checkedCount=Object.keys(checked).length;
  const correctedCount=stats.reduce((n,t)=>n+t.corrected,0),wrongCount=stats.reduce((n,t)=>n+t.wrong,0);
  const localDone=visible.filter(q=>checked[q.id]).length;
  container.lang=language;
  container.innerHTML=modeControls()+`
   <div class="theory-header"><div><h2>${timed?(language==='th'?'จำลองสอบไฟนอล 55 ข้อ':'Final mock exam · 55 questions'):text.title}</h2><p>${timed?(running?(language==='th'?'Close Book · ไม่มีเฉลยระหว่างทำ · ส่งอัตโนมัติเมื่อหมดเวลา':'Closed book · explanations hidden · auto-submit on expiry'):(language==='th'?'ส่งข้อสอบแล้ว ดูเฉลยและผลรายบทได้':'Submitted · explanations and topic results available')):text.intro}</p></div><div class="language-switch" role="group" aria-label="Language"><button type="button" data-language="th" aria-pressed="${language==='th'}">TH</button><button type="button" data-language="en" aria-pressed="${language==='en'}">ENG</button></div></div>
   <p class="exam-bank-note">${language==='th'?'แนวข้อสอบคาดการณ์จากบทเรียนและตัวอย่างที่ให้มา ไม่ใช่ข้อสอบจริง':'Original practice based on the supplied course materials, not the actual exam paper.'}</p>
   ${updatedBank?`<p class="usage-note" role="status">${language==='th'?'อัปเดตชุดคำถามแล้ว เก็บคำตอบเดิมเฉพาะข้อที่คำถาม ตัวเลือก และเฉลยยังตรงกัน':'Question bank updated. Only answers to unchanged questions are retained.'}</p>`:''}
   <div class="theory-status"><strong id="theory-progress">${running?(language==='th'?'ตอบแล้ว ':'Answered ')+Object.keys(answers).length+'/55':(language==='th'?'ตรวจแล้ว ':'Checked ')+checkedCount+'/55'}</strong><span>${running?(language==='th'?'เวลาเหลือ ':'Time left ')+'<b id="theory-exam-clock">'+clock(timedRemaining(session.timedExam))+'</b>':checkedCount?(timed?(language==='th'?'คะแนนสอบ ':'Exam score '):text.first+' ')+theoryScore(answers,checked)+'/'+checkedCount:text.empty}</span>${running?'<button id="theory-exam-submit" class="button primary">'+(language==='th'?'ส่งข้อสอบ':'Submit exam')+'</button>':'<button id="theory-reset" class="text-button">'+(timed?(language==='th'?'เริ่มจำลองสอบใหม่':'Start another mock exam'):text.reset)+'</button>'}</div>
   ${!timed?`<div class="theory-filter-bar"><label>${text.topic}<select id="theory-topic"><option value="all">${text.all}</option>${Object.keys(theoryTopics).map(id=>`<option value="${id}">${escape(title(id))}</option>`).join('')}</select></label><button id="theory-wrong" class="button secondary" aria-pressed="${session.wrongOnly}" ${filterTheoryQuestions(session.topicFilter,answers,checked,true).length?'':'disabled'}>${text.review}</button><button id="theory-read" class="text-button">${text.read}</button></div>`:''}
   ${!timed&&wrongCount?`<p class="review-progress">${language==='th'?'แก้ถูกหลังทบทวน '+correctedCount+'/'+wrongCount+' ข้อที่เคยผิด · คะแนนครั้งแรกคงเดิม และกลับมาทบทวนข้อเหล่านี้ได้เสมอ':'Corrected after review: '+correctedCount+'/'+wrongCount+' previously wrong questions. Your first-attempt score stays unchanged.'}</p>`:''}
   <div class="theory-layout"><article class="theory-question"><div class="theory-question-meta">${text.question} ${q.id}/55 · ${escape(title(q.topic))}${filter!=='all'||wrongOnly?`<br>${language==='th'?'ข้อในชุดที่เลือก':'In this selection'} ${position+1}/${visible.length} · ${language==='th'?'ตรวจแล้ว':'Checked'} ${localDone}/${visible.length}`:''}</div>
   ${retry?`<p class="retry-note">${language==='th'?'กำลังทบทวนข้อนี้ · คำตอบครั้งแรกไม่ถูกเปลี่ยน':'Review attempt · your original answer is preserved'}</p>`:''}
   <fieldset><legend tabindex="-1">${escape(q.question[language])}</legend>${q.options.map((option,n)=>`<label class="theory-option ${submitted&&n===q.answer?'answer-correct':''} ${submitted&&choice===n&&!correct?'answer-wrong':''}"><input type="radio" name="theory-answer" value="${n}" ${choice===n?'checked':''} ${submitted?'disabled':''}><span><b>${String.fromCharCode(65+n)}.</b> ${escape(option[language])}</span></label>`).join('')}</fieldset>
   ${submitted?`<div id="theory-feedback" class="theory-explanation ${correct?'correct':'wrong'}" tabindex="-1" role="status"><strong>${choice===undefined?(language==='th'?'ไม่ได้ตอบข้อนี้':'Not answered'):correct?(retry?text.corrected:text.correct):text.wrong}</strong><p>${text.answer} · ${String.fromCharCode(65+q.answer)}. ${escape(q.options[q.answer][language])}</p><h3>${text.explain}</h3><p>${escape(q.explanation[language])}</p></div>`:''}
   <div class="theory-controls"><button id="theory-prev" class="button secondary" ${position===0?'disabled':''}>${text.previous}</button><button id="theory-next" class="button ${submitted?'primary':'secondary'}" ${position===visible.length-1?'disabled':''}>${text.next}</button>${!timed&&!submitted?`<button id="theory-submit" class="button primary" ${Number.isInteger(choice)?'':'disabled'}>${text.submit}</button>`:''}${!timed&&submitted&&checked[q.id]&&answers[q.id]!==q.answer?`<button id="theory-retry" class="button secondary">${text.retry}</button>`:''}</div>
   ${checkedCount===55?`<p class="usage-note">${language==='th'?'ตรวจครบ 55 ข้อแล้ว ดูผลสรุปรายบทด้านล่างและเลือกทบทวนจุดที่ยังไม่แม่นได้เลย':'All 55 questions checked. Review your topic results below and revisit areas that need practice.'}</p>`:''}</article>
   <div><nav class="theory-question-map" aria-label="${text.title}">${visible.map(item=>{const status=state(item);return `<button type="button" data-question="${item.id-1}" class="question-jump ${status} ${item===q?'current':''}" aria-current="${item===q?'step':'false'}" aria-label="${text.question} ${item.id} · ${status==='corrected'?text.corrected:status==='correct'?text.correct:status==='wrong'?text.wrong:status==='answered'?(language==='th'?'เลือกแล้ว ยังไม่ตรวจ':'Selected, not checked'):(language==='th'?'ยังไม่ตอบ':'Unanswered')}">${item.id}</button>`;}).join('')}</nav><p class="question-map-key">${language==='th'?'เขียว = ถูกครั้งแรก · แดง = เคยผิด · น้ำเงิน = แก้ถูกหลังทบทวน':'Green: first correct · Red: previously wrong · Blue: corrected after review'}</p></div></div>
   ${!running?`<details id="theory-topic-summary" class="topic-summary" ${summaryOpen||checkedCount===55?'open':''}><summary><strong>${text.summary}</strong> · ${text.details}</summary><div class="topic-stats-grid">${stats.map(item=>{const target=questionReading(item.questionId);return `<article><h3>${escape(title(item.id))}</h3><p>${text.first}: ${item.checked?item.correct+'/'+item.checked:'—'} · ${language==='th'?'ตรวจแล้ว':'Checked'} ${item.checked}/${item.total}</p><progress value="${item.checked}" max="${item.total}" aria-label="${escape(title(item.id))}"></progress><p>${language==='th'?'เคยผิด '+item.wrong+' · แก้ถูกหลังทบทวน '+item.corrected:'Previously wrong '+item.wrong+' · Corrected '+item.corrected}</p>${item.wrong?`<p class="topic-recommendation">${language==='th'?'ควรทบทวน: ':'Review: '}${escape(language==='th'?target.title:theoryQuestions[item.questionId-1].question.en)}</p><button class="text-button" data-topic-read="${item.questionId}">${text.read}</button>`:''}<button class="button secondary" data-topic-practice="${item.id}">${language==='th'?'ทำหมวดนี้':'Practice this topic'}</button></article>`;}).join('')}</div></details>`:''}`;
  attachModes();
  const summary=container.querySelector('#theory-topic-summary');if(summary)summary.ontoggle=()=>{summaryOpen=summary.open;};
  const finishButton=container.querySelector('#theory-exam-submit');if(finishButton)finishButton.onclick=()=>confirm('ส่งข้อสอบจำลอง?','<p>ตอบแล้ว '+Object.keys(answers).length+'/55 ข้อ ข้อที่ไม่ตอบได้ 0 คะแนน ส่งแล้วจะแก้คำตอบรอบนี้ไม่ได้</p>',[{label:'ทำต่อ'},{label:'ส่งข้อสอบ',primary:true,action:finish}]);
  container.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{session.language=b.dataset.language;save();render();});
  container.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>navigate(Number(b.dataset.question)));
  container.querySelectorAll('input[name="theory-answer"]').forEach(input=>input.onchange=()=>{
   if(timed){chooseTimedAnswer(session.timedExam,q.id,Number(input.value));save();render();[...container.querySelectorAll('input[name="theory-answer"]')].find(n=>Number(n.value)===Number(input.value))?.focus();return;}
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
  const picker=container.querySelector('#theory-topic');if(picker)picker.value=session.topicFilter;
  if(picker)picker.onchange=()=>{session.topicFilter=picker.value;session.wrongOnly=false;session.readingReturn=null;render();save();};
  const wrongButton=container.querySelector('#theory-wrong');if(wrongButton)wrongButton.onclick=()=>{session.wrongOnly=!session.wrongOnly;session.readingReturn=null;render();save();};
  const readButton=container.querySelector('#theory-read');if(readButton)readButton.onclick=()=>readQuestion(q.id);
  container.querySelectorAll('[data-topic-read]').forEach(b=>b.onclick=()=>readQuestion(Number(b.dataset.topicRead)));
  container.querySelectorAll('[data-topic-practice]').forEach(b=>b.onclick=()=>{jumpTopic(b.dataset.topicPractice);container.querySelector('legend').focus();});
  const resetButton=container.querySelector('#theory-reset');if(resetButton)resetButton.onclick=()=>confirm(language==='th'?'เริ่มข้อสอบทั้งชุดใหม่?':'Restart the entire exam?',`<p>${language==='th'?'ล้างคำตอบ คะแนนครั้งแรก และผลทบทวนทั้ง 55 ข้อ ถ้าต้องการฝึกเพียงข้อเดียวให้ใช้ “ลองตอบข้อนี้ใหม่”':'This clears all 55 first answers and review attempts. To retry just one incorrect question, use Try this question again.'}</p>`,[{label:language==='th'?'ยกเลิก':'Cancel'},{label:text.reset,primary:true,action:()=>{if(timed){session.timedExam=newTimedExam();save();render();return;}session.answers={};session.checked={};session.retries={};session.index=0;session.wrongOnly=false;session.readingReturn=null;save();render();}}]);
  save();
 }
 render();
 const interval=setInterval(()=>{if(session.timedExam.status!=='running')return;const seconds=timedRemaining(session.timedExam);const label=container.querySelector('#theory-exam-clock');if(label)label.textContent=clock(seconds);if(seconds<=0)finish();},1000);interval.unref?.();
 return {
  dispose:()=>clearInterval(interval),
  isExamRunning:()=>session.timedExam.status==='running'&&timedRemaining(session.timedExam)>0,
  finishExam:finish,
  mode:()=>session.mode,
  openPractice(){if(session.timedExam.status==='running'&&timedRemaining(session.timedExam)>0)return false;session.mode='practice';session.readingReturn=null;save();render();return true;},

  progress:()=>({checked:Object.keys(session.checked).length,correct:theoryScore(session.answers,session.checked),wrong:filterTheoryQuestions('all',session.answers,session.checked,true).length,corrected:theoryTopicStats(session).reduce((n,t)=>n+t.corrected,0)}),
  openAnswers(){if(session.timedExam.status==='running'&&timedRemaining(session.timedExam)>0)return false;session.mode='answers';session.readingReturn=null;save();render();return true;},
  openMock(){session.mode='exam';save();render();},
  mockProgress(){const exam=session.timedExam;return {status:exam.status,answered:Object.keys(exam.answers).length,correct:exam.status==='submitted'?theoryScore(exam.answers,Object.fromEntries(theoryQuestions.map(q=>[q.id,true]))):null,total:theoryQuestions.length};},
  openTopic:jumpTopic,readingReturn:()=>session.readingReturn,
  resumeFromReading(){const id=session.readingReturn?.questionId;if(session.mode==='answers'){if(!id)return false;session.readingReturn=null;}else if(!resumeTheoryReading(session))return false;save();render();if(session.mode==='answers'){const list=container.querySelector('#theory-answer-list');const target=list?.querySelector('#theory-answer-'+id);target?.scrollIntoView({block:'start'});target?.focus();}return true;},
  reviewWrong(){if(session.timedExam.status==='running'&&timedRemaining(session.timedExam)>0)return false;if(!filterTheoryQuestions('all',session.answers,session.checked,true).length)return false;session.mode='practice';session.topicFilter='all';session.wrongOnly=true;session.readingReturn=null;save();render();return true;}
 };
}
