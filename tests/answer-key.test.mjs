import test from 'node:test';
import assert from 'node:assert/strict';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {findAnswerQuestions} from '../src/theory-answer-key.mjs';
import {setupTheoryExam} from '../src/theory-exam.mjs';
import {restoreTheorySession,chooseTheoryAnswer,checkTheoryAnswer,serializeTheorySession} from '../src/theory-session.mjs';
import {createDomHarness} from './helpers/dom.mjs';

test('answer list filters the full bank by topic and keywords in both languages',()=>{
 assert.equal(findAnswerQuestions().length,55);
 assert.equal(findAnswerQuestions('prisma').length,22);
 assert.equal(findAnswerQuestions('jwt').length,18);
 assert.equal(findAnswerQuestions('validation').length,15);
 const query='not before';assert(findAnswerQuestions('jwt',query).length>0);
 assert(findAnswerQuestions('validation','null').every(q=>q.topic==='validation'));
 assert.deepEqual(findAnswerQuestions('all','no-such-int161-phrase'),[]);
});

test('all 55 answers are visible without submitting and reading never changes scores',()=>{
 const session=restoreTheorySession(null),q=theoryQuestions[0];
 chooseTheoryAnswer(session,q.id,(q.answer+1)%4);checkTheoryAnswer(session,q.id);
 session.topicFilter='jwt';session.index=23;
 const before=serializeTheorySession(session);
 const env=createDomHarness({'int161-theory-v1':JSON.stringify(before)});
 globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 let api;
 try{
  api=setupTheoryExam(()=>{},()=>{});const host=env.hosts['#theory-content'];
  host.querySelector('[data-theory-mode="answers"]').onclick();
  let list=host.querySelector('#theory-answer-list');
  assert.equal(list.querySelectorAll('[data-answer-question]').length,55);
  assert.equal(list.querySelectorAll('.answer-key-correct').length,55);
  assert.equal(list.querySelectorAll('.answer-key-explanation').length,55);
  const first=theoryQuestions[0],letter=String.fromCharCode(65+first.answer);
  assert(list.innerHTML.includes('คำตอบที่ถูก · '+letter));
  assert.equal(host.querySelector('#theory-submit'),null);
  const saved=()=>JSON.parse(env.storage.get('int161-theory-v1'));
  assert.deepEqual(saved().answers,before.answers);assert.deepEqual(saved().checked,before.checked);
  assert.deepEqual(saved().timedExam,before.timedExam);assert.deepEqual(api.progress(),{checked:1,correct:0,wrong:1,corrected:0});
  const picker=host.querySelector('#answer-key-topic');picker.value='validation';picker.onchange();
  assert.equal(list.querySelectorAll('[data-answer-question]').length,15);
  const search=host.querySelector('#answer-key-search');search.value='no-such-int161-phrase';search.oninput();
  assert.equal(list.querySelectorAll('[data-answer-question]').length,0);assert(host.querySelector('#answer-key-jump').disabled);
  search.value='';search.oninput();
  host.querySelector('[data-answer-language="en"]').onclick();
  list=host.querySelector('#theory-answer-list');assert.equal(host.lang,'en');
  assert(list.innerHTML.includes('Correct answer'));assert.equal(list.querySelectorAll('[data-answer-question]').length,15);
  assert.deepEqual(saved().answers,before.answers);assert.deepEqual(saved().checked,before.checked);
  api.dispose();api=setupTheoryExam(()=>{},()=>{});
  assert.equal(host.querySelector('#answer-key-topic').value,'validation');assert.equal(host.lang,'en');
  assert.equal(host.querySelector('#theory-answer-list').querySelectorAll('[data-answer-question]').length,15);
 }finally{api?.dispose();delete globalThis.document;delete globalThis.localStorage;}
});

test('answer reader returns from related reading without changing the practice position',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 let api,target;
 try{
  api=setupTheoryExam(()=>{},(chapterId,topicId)=>target={chapterId,topicId});
  const host=env.hosts['#theory-content'];api.openTopic('jwt');
  const prior=JSON.parse(env.storage.get('int161-theory-v1'));
  assert(api.openAnswers());const list=host.querySelector('#theory-answer-list');
  list.querySelector('[data-answer-reading="1"]').onclick();assert.equal(target.chapterId,'prisma');
  assert(api.resumeFromReading());
  const after=JSON.parse(env.storage.get('int161-theory-v1'));
  assert.equal(after.index,prior.index);assert.equal(after.topicFilter,prior.topicFilter);
  assert.equal(env.doc.activeElement.getAttribute('id'),'theory-answer-1');
  assert.deepEqual(api.progress(),{checked:0,correct:0,wrong:0,corrected:0});
 }finally{api?.dispose();delete globalThis.document;delete globalThis.localStorage;}
});

test('closed-book mock exam blocks answer reader until submission',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 let api;
 try{
  api=setupTheoryExam(()=>{},()=>{});const host=env.hosts['#theory-content'];
  api.openMock();host.querySelector('#theory-exam-start').onclick();
  assert(host.querySelector('[data-theory-mode="answers"]').disabled);
  assert.equal(api.openAnswers(),false);assert.equal(host.querySelector('#theory-answer-list'),null);
  host.querySelector('[data-theory-mode="answers"]').onclick();assert.equal(host.querySelector('#theory-answer-list'),null);
  api.finishExam();const exam=JSON.parse(env.storage.get('int161-theory-v1')).timedExam;
  assert(api.openAnswers());assert.equal(host.querySelector('#theory-answer-list').querySelectorAll('[data-answer-question]').length,55);
  assert.deepEqual(JSON.parse(env.storage.get('int161-theory-v1')).timedExam,exam);
 }finally{api?.dispose();delete globalThis.document;delete globalThis.localStorage;}
});
