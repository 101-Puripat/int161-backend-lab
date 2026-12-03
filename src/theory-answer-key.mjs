import {theoryQuestions,theoryTopics} from './content/theory-questions.mjs';
import {questionReading} from './content/question-reading.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function findAnswerQuestions(topic='all',query=''){
 const words=String(query).trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return theoryQuestions.filter(q=>(topic==='all'||q.topic===topic)&&words.every(word=>JSON.stringify([q.question,q.options,q.explanation]).toLocaleLowerCase().includes(word)));
}

// This reader only consumes the bank. It never submits choices or changes scores.
export function renderTheoryAnswerKey(container,{controls='',language='th',topic='all',query='',onLanguage,onTopic,onQuery,onRead}){
 const en=language==='en';
 let selected=Object.hasOwn(theoryTopics,topic)?topic:'all',search=query;
 const topicTitle=id=>theoryTopics[id][language];
 container.lang=language;
 container.innerHTML=controls+`
  <div class="theory-header"><div><h2>${en?'Read all 55 questions with answers':'อ่านโจทย์พร้อมเฉลยครบ 55 ข้อ'}</h2><p>${en?'Every correct answer and explanation is visible immediately. No submission is required, and reading does not change your practice or mock-exam scores.':'ทุกข้อแสดงคำตอบที่ถูกและคำอธิบายทันที อ่านได้เลยโดยไม่ต้องเลือกตอบหรือกดตรวจ คะแนนฝึกและคะแนนจำลองสอบคงเดิม'}</p></div><div class="language-switch" role="group" aria-label="Language"><button type="button" data-answer-language="th" aria-pressed="${!en}">TH</button><button type="button" data-answer-language="en" aria-pressed="${en}">ENG</button></div></div>
  <p class="exam-bank-note">${en?'Answers to the site’s original practice bank, not the actual exam paper.':'เฉลยของชุดฝึกที่เรียบเรียงตามบทเรียนและ Topics ไฟนอล ไม่ใช่ข้อสอบจริง'}</p>
  <div class="answer-key-filters"><label>${en?'Topic':'เลือกหมวด'}<select id="answer-key-topic"><option value="all">${en?'All topics':'ทุกหมวด'}</option>${Object.keys(theoryTopics).map(id=>`<option value="${id}">${escape(topicTitle(id))}</option>`).join('')}</select></label><label class="answer-key-search">${en?'Search questions or explanations':'ค้นหาโจทย์หรือคำอธิบาย'}<input id="answer-key-search" type="search" maxlength="200" autocomplete="off" placeholder="${en?'e.g. cursor, JWT, nullable':'เช่น cursor, JWT, nullable'}"></label><label>${en?'Jump to question':'ไปข้อที่ต้องการ'}<select id="answer-key-jump"></select></label></div>
  <p id="answer-key-count" class="muted" role="status"></p><div id="theory-answer-list" class="theory-answer-list"></div>`;
 const $=s=>container.querySelector(s),list=$('#theory-answer-list'),picker=$('#answer-key-topic'),input=$('#answer-key-search'),jump=$('#answer-key-jump');
 picker.value=selected;input.value=search;
 function renderList(){
  const questions=findAnswerQuestions(selected,search);
  $('#answer-key-count').textContent=en?`${questions.length} of ${theoryQuestions.length} questions`:`แสดง ${questions.length} จาก ${theoryQuestions.length} ข้อ`;
  jump.disabled=questions.length===0;
  jump.innerHTML=`<option value="">${en?'Choose a question':'เลือกหมายเลขข้อ'}</option>`+questions.map(q=>`<option value="${q.id}">${en?'Question':'ข้อ'} ${q.id}</option>`).join('');
  list.innerHTML=questions.length?questions.map(q=>{
   const letter=String.fromCharCode(65+q.answer),reading=questionReading(q.id);
   return `<article id="theory-answer-${q.id}" class="answer-key-card" data-answer-question="${q.id}" tabindex="-1" aria-labelledby="answer-key-heading-${q.id}">
    <p class="theory-question-meta">${en?'Question':'ข้อ'} ${q.id}/${theoryQuestions.length} · ${escape(topicTitle(q.topic))}</p><h3 id="answer-key-heading-${q.id}">${escape(q.question[language])}</h3>
    <div class="answer-key-correct"><strong>${en?'Correct answer':'คำตอบที่ถูก'} · ${letter}</strong><p>${escape(q.options[q.answer][language])}</p></div>
    <div class="answer-key-explanation"><h4>${en?'Why this answer':'คำอธิบาย'}</h4><p>${escape(q.explanation[language])}</p></div>
    <details class="answer-key-options"><summary>${en?'View all four choices':'ดูตัวเลือกทั้ง 4 ข้อ'}</summary><ol type="A">${q.options.map((option,index)=>`<li ${index===q.answer?'class="correct-choice"':''}>${escape(option[language])}${index===q.answer?` <strong>✓ ${en?'Correct':'คำตอบที่ถูก'}</strong>`:''}</li>`).join('')}</ol></details>
    <button type="button" class="text-button" data-answer-reading="${q.id}">${en?'Read the related lesson':'อ่านเรื่องที่เกี่ยวข้อง'}${en?'':' · '+escape(reading.title)}</button>
   </article>`;
  }).join(''):`<p class="answer-key-empty">${en?'No matching questions. Try another keyword or choose all topics.':'ไม่พบข้อที่ตรงกับคำค้น ลองเปลี่ยนคำค้นหรือเลือกทุกหมวด'}</p>`;
  list.querySelectorAll('[data-answer-reading]').forEach(button=>button.onclick=()=>onRead?.(Number(button.dataset.answerReading)));
 }
 picker.onchange=()=>{selected=picker.value;onTopic?.(selected);renderList();};
 input.oninput=()=>{search=input.value.slice(0,200);onQuery?.(search);renderList();};
 jump.onchange=()=>{const target=list.querySelector('#theory-answer-'+jump.value);if(target){target.scrollIntoView({block:'start'});target.focus();}};
 container.querySelectorAll('[data-answer-language]').forEach(button=>button.onclick=()=>onLanguage?.(button.dataset.answerLanguage));
 renderList();
}
