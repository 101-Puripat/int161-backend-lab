import {theoryQuestions,legacyTheoryQuestions,theoryBankRevision,questionSignature,theoryTopics} from './content/theory-questions.mjs';

const labels = {
  th: {
    title:'ข้อสอบทฤษฎี 60 ข้อ', intro:'ชุดฝึกจากเนื้อหาที่เรียน เลือกคำตอบแล้วกดตรวจข้อนี้ อ่านเฉลยและเหตุผลได้ทันที จากนั้นไปข้อถัดไป',
    answered:'ตอบแล้ว', question:'ข้อ', previous:'ข้อก่อนหน้า', next:'ข้อต่อไป', submit:'ตรวจข้อนี้และดูเฉลย', checked:'ตรวจแล้ว', reset:'เริ่มทำใหม่',
    correct:'ตอบถูก', wrong:'ยังไม่ถูก', unanswered:'ยังไม่ได้ตอบ', answer:'คำตอบที่ถูก', explain:'คำอธิบาย', saved:'บันทึกคำตอบในเบราว์เซอร์นี้อัตโนมัติ',
    cancel:'กลับไปทำต่อ', send:'ส่งคำตอบ', resetTitle:'เริ่มข้อสอบทฤษฎีใหม่?', resetText:'คำตอบเดิมและผลตรวจของชุดนี้จะถูกล้าง', resetConfirm:'เริ่มใหม่',
    score:'คะแนน', topics:{http:'HTTP / Express และแพทเทิร์นมิดเทอม',prisma:'Prisma ORM',jwt:'JWT และสิทธิ์การเข้าถึง',validation:'Input Validation / Zod',filtering:'Filtering และ Pagination'}
  },
  en: {
    title:'Theory exam · 60 questions', intro:'Practice questions based on your course materials. Choose one answer, check this question to see its explanation, then continue to the next question.',
    answered:'Answered', question:'Question', previous:'Previous', next:'Next', submit:'Check this answer', checked:'Checked', reset:'Start again',
    correct:'Correct', wrong:'Incorrect', unanswered:'Unanswered', answer:'Correct answer', explain:'Explanation', saved:'Your answers are saved automatically in this browser.',
    cancel:'Continue exam', send:'Submit', resetTitle:'Start a new theory attempt?', resetText:'This clears the current theory answers and score.', resetConfirm:'Start again',
    score:'Score', topics:{http:'HTTP / Express and midterm patterns',prisma:'Prisma ORM',jwt:'JWT and access control',validation:'Input validation / Zod',filtering:'Filtering and pagination'}
  }
};
const storageKey = 'int161-theory-v1';
for (const language of ['th','en']) {
  labels[language].topics = Object.fromEntries(Object.entries(theoryTopics).map(([id,title])=>[id,title[language]]));
}
export function filterTheoryQuestions(topic, answers, checked, wrongOnly = false) {
  return theoryQuestions.filter(question =>
    (topic === 'all' || question.topic === topic) &&
    (!wrongOnly || checked[question.id] === true && answers[question.id] !== question.answer)
  );
}
const escape = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function theoryScore(answers, checked) {
  return theoryQuestions.reduce((total, question) => {
    const eligible = checked === undefined || checked[question.id] === true;
    return total + (eligible && answers[question.id] === question.answer ? 1 : 0);
  }, 0);
}

export function restoreTheoryAttempt(previous) {
  const answers = {};
  const checked = {};
  const oldSignatures = previous?.signatures || Object.fromEntries(legacyTheoryQuestions.map(q=>[q.id,questionSignature(q)]));
  const oldIds = new Map(Object.entries(oldSignatures).map(([id,signature])=>[signature,id]));
  for (const question of theoryQuestions) {
    const oldId = oldIds.get(questionSignature(question));
    const choice = previous?.answers?.[oldId];
    if (!Number.isInteger(choice) || choice < 0 || choice > 3) continue;
    answers[question.id] = choice;
    if (previous?.submitted === true || previous?.checked?.[oldId] === true) {
      checked[question.id] = true;
    }
  }
  return {answers, checked};
}

export function setupTheoryExam(confirm, openReading) {
  const container = document.querySelector('#theory-content');
  let previous;
  try { previous = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch {}
  const {answers, checked} = restoreTheoryAttempt(previous);
  const updatedBank = Boolean(previous && previous.bankRevision !== theoryBankRevision);
  let index = !updatedBank && Number.isInteger(previous?.index) && previous.index>=0 && previous.index<60 ? previous.index : 0;
  let language = previous?.language==='en'?'en':'th';
  let topicFilter = 'all';
  let wrongOnly = false;
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify({version:3,bankRevision:theoryBankRevision,signatures:Object.fromEntries(theoryQuestions.map(q=>[q.id,questionSignature(q)])),answers,checked,index,language}));} catch {}
  }
  function status(question) {
    if (!(question.id in answers)) return 'unanswered';
    if (!checked[question.id]) return 'answered';
    return answers[question.id]===question.answer?'correct':'wrong';
  }
  function updateProgress() {
    const text = labels[language];
    document.querySelector('#theory-progress').textContent = text.checked+' '+Object.keys(checked).length+' / 60';
    container.querySelectorAll('[data-question]').forEach(button=>{
      const question=theoryQuestions[Number(button.dataset.question)];
      button.className='question-jump '+status(question)+(question.id===index+1?' current':'');
      button.setAttribute('aria-current',question.id===index+1?'step':'false');
      button.setAttribute('aria-label',text.question+' '+question.id+' · '+(question.id in answers?checked[question.id]?(status(question)==='correct'?text.correct:text.wrong):text.answered:text.unanswered));
    });
  }
  function render() {
    let visible = filterTheoryQuestions(topicFilter, answers, checked, wrongOnly);
    if (!visible.length) {
      wrongOnly = false;
      visible = filterTheoryQuestions(topicFilter, answers, checked);
    }
    if (!visible.some(question => question.id === index + 1)) index = visible[0].id - 1;
    const position = visible.findIndex(question => question.id === index + 1);
    const text=labels[language], question=theoryQuestions[index];
    const answerStatus=status(question);
    const submitted = checked[question.id] === true;
    container.lang=language;
    container.innerHTML=`
      <div class="theory-header"><div><h2>${text.title}</h2><p>${text.intro}</p></div><div class="language-switch" role="group" aria-label="Language"><button type="button" data-language="th" aria-pressed="${language==='th'}">TH</button><button type="button" data-language="en" aria-pressed="${language==='en'}">ENG</button></div></div>
      <p class="exam-bank-note">${language==='th'?'แนวข้อสอบเรียบเรียงตามบทเรียนและรูปแบบโจทย์ที่ให้มา เป็นการคาดการณ์เพื่อฝึก ไม่ใช่ข้อสอบจริง':'Original practice based on the supplied lessons and exam patterns. These are anticipated questions, not the actual exam.'}</p>
      ${updatedBank?`<p class="usage-note" role="status">${language==='th'?'ปรับชุดคำถามตามเนื้อหาใหม่แล้ว คำตอบเดิมจะคงไว้เฉพาะข้อที่คำถาม ตัวเลือก และเฉลยยังตรงกัน ส่วนข้อใหม่เริ่มทำได้ทันที':'The question bank has been updated. Previous answers are retained only for unchanged questions, options and explanations; new questions start unanswered.'}</p>`:''}
      <div class="theory-status"><strong id="theory-progress"></strong><span>${Object.keys(checked).length ? text.score+' '+theoryScore(answers,checked)+' / '+Object.keys(checked).length : text.saved}</span><button id="theory-reset" class="text-button">${text.reset}</button></div>
      <div class="theory-filter-bar">
        <label>${language==='th'?'เลือกบท':'Topic'}<select id="theory-topic"><option value="all">${language==='th'?'ทุกบท · 60 ข้อ':'All topics · 60 questions'}</option>${Object.entries(text.topics).map(([id,title])=>'<option value="'+id+'">'+escape(title)+'</option>').join('')}</select></label>
        <button id="theory-wrong" class="button secondary" aria-pressed="${wrongOnly}" ${filterTheoryQuestions(topicFilter,answers,checked,true).length?'':'disabled'}>${language==='th'?'ทบทวนข้อที่ผิด':'Review wrong answers'}</button>
        <button id="theory-read" class="text-button">${language==='th'?'อ่านบทที่เกี่ยวข้อง':'Read this chapter'}</button>
      </div>
      <div class="theory-layout"><article class="theory-question">
        <div class="theory-question-meta">${text.question} ${index+1} / 60 · ${text.topics[question.topic]}</div>
        <fieldset><legend>${escape(question.question[language])}</legend>
          ${question.options.map((option,number)=>`<label class="theory-option ${submitted&&number===question.answer?'answer-correct':''} ${submitted&&answers[question.id]===number&&number!==question.answer?'answer-wrong':''}"><input type="radio" name="theory-answer" value="${number}" ${answers[question.id]===number?'checked':''} ${submitted?'disabled':''}><span><b>${String.fromCharCode(65+number)}.</b> ${escape(option[language])}</span></label>`).join('')}
        </fieldset>
        ${submitted?`<div id="theory-feedback" class="theory-explanation ${answerStatus}" tabindex="-1" role="status"><strong>${answerStatus==='correct'?text.correct:answerStatus==='unanswered'?text.unanswered:text.wrong}</strong><p>${text.answer} · ${String.fromCharCode(65+question.answer)}. ${escape(question.options[question.answer][language])}</p><h3>${text.explain}</h3><p>${escape(question.explanation[language])}</p></div>`:''}
        <div class="theory-controls"><button id="theory-prev" class="button secondary" ${position===0?'disabled':''}>${text.previous}</button><button id="theory-next" class="button ${submitted?'primary':'secondary'}" ${position===visible.length-1?'disabled':''}>${text.next}</button>${!submitted?`<button id="theory-submit" class="button primary" ${question.id in answers?'':'disabled'}>${text.submit}</button>`:''}</div>
      </article><nav class="theory-question-map" aria-label="${text.title}">
        ${visible.map(question=>`<button type="button" class="question-jump" data-question="${question.id-1}">${question.id}</button>`).join('')}
      </nav></div>`;
    container.querySelectorAll('[data-language]').forEach(button=>button.onclick=()=>{
      language=button.dataset.language;save();render();
    });
    container.querySelectorAll('[data-question]').forEach(button=>button.onclick=()=>{
      index=Number(button.dataset.question);save();render();
      container.querySelector('legend').scrollIntoView({block:'nearest'});
    });
    container.querySelectorAll('input[name="theory-answer"]').forEach(input=>input.onchange=()=>{
      if (checked[question.id]) return;
      answers[question.id]=Number(input.value);save();updateProgress();
      container.querySelector('#theory-submit').disabled = false;
    });
    container.querySelector('#theory-prev').onclick=()=>{if(position>0){index=visible[position-1].id-1;save();render();}};
    container.querySelector('#theory-next').onclick=()=>{if(position<visible.length-1){index=visible[position+1].id-1;save();render();}};
    container.querySelector('#theory-reset').onclick=()=>confirm(text.resetTitle,'<p>'+text.resetText+'</p>',[
      {label:text.cancel},
      {label:text.resetConfirm,primary:true,action:()=>{
        for(const key of Object.keys(answers))delete answers[key];
        for(const key of Object.keys(checked))delete checked[key];
        index=0;wrongOnly=false;save();render();
      }}
    ]);
    const submit=container.querySelector('#theory-submit');
    if (submit) submit.onclick = () => {
      if (!(question.id in answers) || checked[question.id]) return;
      checked[question.id] = true;
      save();
      render();
      container.querySelector('#theory-feedback').focus();
    };
    const topicSelect = container.querySelector('#theory-topic');
    topicSelect.value = topicFilter;
    topicSelect.onchange = () => { topicFilter=topicSelect.value; wrongOnly=false; render(); save(); };
    container.querySelector('#theory-wrong').onclick = () => { wrongOnly=!wrongOnly; render(); save(); };
    container.querySelector('#theory-read').onclick = () => openReading?.(question.topic);
    updateProgress();
  }
  save();render();
  return {
    progress:() => ({checked:Object.keys(checked).length, correct:theoryScore(answers,checked), wrong:filterTheoryQuestions('all',answers,checked,true).length}),
    openTopic(id) {
      topicFilter = Object.hasOwn(labels.th.topics,id) ? id : 'http';
      wrongOnly = false;
      const questions = filterTheoryQuestions(topicFilter,answers,checked);
      index = (questions.find(question=>!checked[question.id]) || questions[0]).id-1;
      save();render();
    },
    reviewWrong() {
      if (!filterTheoryQuestions('all',answers,checked,true).length) return false;
      topicFilter='all';wrongOnly=true;render();save();return true;
    }
  };
}
