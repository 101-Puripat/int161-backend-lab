import test from 'node:test';
import assert from 'node:assert/strict';
import {setupTheoryExam} from '../src/theory-exam.mjs';
import {setupLessons} from '../src/lessons.mjs';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {createDomHarness} from './helpers/dom.mjs';
import {restoreTheorySession,chooseTheoryAnswer,checkTheoryAnswer,serializeTheorySession} from '../src/theory-session.mjs';

test('wrong-answer retry, topic filtering, direct reading and return work together across reload',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 const host=env.hosts['#theory-content'],reader=env.hosts['#lessons-content'];
 let exam,reading;
 function start(){
  exam=setupTheoryExam(()=>{},(chapter,topic)=>reading.openChapter(chapter,topic));
  reading=setupLessons(id=>exam.openTopic(id),()=>{},{getTheoryReturn:exam.readingReturn,returnToTheory:()=>exam.resumeFromReading()});
 }
 start();exam.openTopic('database');
 host.querySelector('[data-question="11"]').onclick();
 const q=theoryQuestions[11];
 host.querySelectorAll('input[name="theory-answer"]').find(n=>Number(n.value)===(q.answer+1)%4).onchange();
 host.querySelector('#theory-submit').onclick();
 assert(host.querySelectorAll('input[name="theory-answer"]').every(n=>n.disabled));
 host.querySelector('#theory-wrong').onclick();host.querySelector('#theory-retry').onclick();
 assert(host.querySelectorAll('input[name="theory-answer"]').every(n=>!n.disabled));
 assert.equal(host.querySelector('#theory-feedback'),null);
 host.querySelectorAll('input[name="theory-answer"]').find(n=>Number(n.value)===q.answer).onchange();
 host.querySelector('#theory-submit').onclick();
 assert.equal(exam.progress().correct,0);assert.equal(exam.progress().corrected,1);
 assert.equal(host.querySelectorAll('[data-question]').length,1);
 host.querySelector('#theory-read').onclick();
 assert.match(reader.innerHTML,/Placeholder, Prepared Statement/);
 assert.match(reader.innerHTML,/กลับไปข้อ 12 ที่กำลังทำ/);
 start();assert.equal(host.querySelector('#theory-topic').value,'database');
 assert.equal(host.querySelector('#theory-wrong').getAttribute('aria-pressed'),'true');
 reader.querySelector('#reading-return-theory').onclick();
 assert.equal(host.querySelector('[data-question="11"]').getAttribute('aria-current'),'step');
 assert.equal(exam.readingReturn(),null);
 const toggle=reader.querySelector('#reading-chapters-toggle');
 toggle.onclick();assert.equal(toggle.getAttribute('aria-expanded'),'true');
 toggle.onclick();assert.equal(toggle.getAttribute('aria-expanded'),'false');
 delete globalThis.document;delete globalThis.localStorage;
});

test('language switching preserves a retry draft and restarting clears both types of answers',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 const host=env.hosts['#theory-content'];let actions;
 const exam=setupTheoryExam((title,body,buttons)=>{actions=buttons;},()=>{}),q=theoryQuestions[0];
 host.querySelectorAll('input[name="theory-answer"]').find(n=>Number(n.value)===(q.answer+1)%4).onchange();
 host.querySelector('#theory-submit').onclick();host.querySelector('#theory-retry').onclick();
 host.querySelectorAll('input[name="theory-answer"]').find(n=>Number(n.value)===q.answer).onchange();
 host.querySelector('[data-language="en"]').onclick();
 assert.equal(host.lang,'en');assert.match(host.innerHTML,/Check this answer/);
 host.querySelector('#theory-submit').onclick();assert.equal(exam.progress().corrected,1);
 host.querySelector('#theory-reset').onclick();actions.find(button=>button.primary).action();
 assert.deepEqual(exam.progress(),{checked:0,correct:0,wrong:0,corrected:0});
 assert.equal(host.querySelector('#theory-topic-summary').open,false);
 delete globalThis.document;delete globalThis.localStorage;
});

test('finishing the 60-question bank opens topic results without requiring a final submission',()=>{
 const session=restoreTheorySession(null);
 for(const q of theoryQuestions){chooseTheoryAnswer(session,q.id,q.answer);checkTheoryAnswer(session,q.id);}
 const env=createDomHarness({'int161-theory-v1':JSON.stringify(serializeTheorySession(session))});
 globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 const exam=setupTheoryExam(()=>{},()=>{});
 assert.equal(exam.progress().correct,60);
 assert.equal(env.hosts['#theory-content'].querySelector('#theory-topic-summary').open,true);
 assert.match(env.hosts['#theory-content'].innerHTML,/ตรวจครบ 60 ข้อ/);
 delete globalThis.document;delete globalThis.localStorage;
});
