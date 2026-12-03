import test from 'node:test';
import assert from 'node:assert/strict';
import {theoryQuestions,legacyTheoryQuestions,questionSignature,theoryTopics} from '../src/content/theory-questions.mjs';
import {theoryScore, restoreTheoryAttempt, filterTheoryQuestions} from '../src/theory-exam.mjs';
import {chapters} from '../src/content/lessons.mjs';
import {searchReading} from '../src/lessons.mjs';

test('theory exam supplies 60 unique bilingual questions, four options and explanations', () => {
  assert.equal(theoryQuestions.length, 60);
  assert.equal(new Set(theoryQuestions.map(question=>question.id)).size, 60);
  for (const question of theoryQuestions) {
    assert.equal(question.options.length, 4);
    assert(question.answer >= 0 && question.answer < 4);
    for (const language of ['th', 'en']) {
      assert(question.question[language].trim());
      assert(question.explanation[language].trim());
      assert(question.options.every(option=>option[language].trim()));
      assert.equal(new Set(question.options.map(option=>option[language])).size, 4);
    }
  }
  for (const [topic,count] of Object.entries({http:10,database:6,errors:5,dto:4,prisma:9,jwt:10,validation:8,filtering:8})) {
    assert.equal(theoryQuestions.filter(question=>question.topic===topic).length,count);
    assert(theoryTopics[topic].th && theoryTopics[topic].en);
    assert(chapters.some(chapter=>chapter.id===topic));
  }
});

test('theory grading handles complete, incomplete and wrong submissions', () => {
  const correct = Object.fromEntries(theoryQuestions.map(question=>[question.id, question.answer]));
  const wrong = Object.fromEntries(theoryQuestions.map(question=>[question.id, (question.answer+1)%4]));
  const half = Object.fromEntries(theoryQuestions.slice(0,30).map(question=>[question.id, question.answer]));
  assert.equal(theoryScore(correct), 60);
  assert.equal(theoryScore(wrong), 0);
  assert.equal(theoryScore(half), 30);
  assert.equal(theoryScore({}), 0);
});

test('checking one question grades only that question while keeping other choices as drafts', () => {
  const first = theoryQuestions[0];
  const second = theoryQuestions[1];
  const answers = {[first.id]:first.answer, [second.id]:second.answer};
  const checked = {[first.id]:true};
  assert.equal(theoryScore(answers, checked), 1);
  const signatures=Object.fromEntries(theoryQuestions.map(q=>[q.id,questionSignature(q)]));
  const restored = restoreTheoryAttempt({answers, checked, signatures});
  assert.deepEqual(restored.answers, answers);
  assert.deepEqual(restored.checked, checked);
  checked[second.id] = true;
  assert.equal(theoryScore(answers, checked), 2);
});

test('legacy answers follow identical questions when reordered and changed questions start fresh', () => {
  const answers=Object.fromEntries(legacyTheoryQuestions.map(q=>[q.id,q.answer]));
  const restored=restoreTheoryAttempt({answers,submitted:true});
  assert.equal(Object.keys(restored.answers).length,41);
  assert.equal(theoryScore(restored.answers,restored.checked),41);
  const dto=theoryQuestions.find(q=>q.question.th===legacyTheoryQuestions[8].question.th);
  assert.equal(restored.answers[dto.id],dto.answer);
  assert.equal(restored.checked[dto.id],true);
  assert(!Object.hasOwn(restored.answers,theoryQuestions.find(q=>q.topic==='database').id));
  assert.deepEqual(restoreTheoryAttempt({answers,submitted:false}).checked,{});
  assert.deepEqual(restoreTheoryAttempt({checked:{10:true}}).checked, {});
});

test('question signatures prevent stale choices from being reused after an option or answer change', () => {
  const q=theoryQuestions[0];
  const stale={...q,answer:(q.answer+1)%4};
  assert.deepEqual(restoreTheoryAttempt({answers:{[q.id]:q.answer},checked:{[q.id]:true},signatures:{[q.id]:questionSignature(stale)}}),{answers:{},checked:{}});
  assert.deepEqual(restoreTheoryAttempt({answers:{[q.id]:99},signatures:{[q.id]:questionSignature(q)}}).answers,{});
});

test('reading material puts practice last and includes theory sections from the supplied files', () => {
  assert.equal(chapters.length, 9);
  assert.equal(chapters.at(-1).id, 'midterm');
  assert.equal(chapters.filter(chapter => chapter.kind === 'theory').length, 8);
  assert.equal(chapters.reduce((total,chapter)=>total+chapter.topics.length,0),71);
  assert.equal(new Set(chapters.map(chapter=>chapter.id)).size,9);
  for (const chapter of chapters) {
    assert.equal(new Set(chapter.topics.map(topic=>topic.id)).size, chapter.topics.length);
    for (const topic of chapter.topics) {
      for (const field of ['title','summary','remember']) assert(topic[field].trim());
      assert(topic.points.length >= 3 || (topic.sections || []).length > 0);
      assert(chapter.sources.length > 0);
    }
  }
});

test('reading search finds concepts inside text and comparison tables', () => {
  assert(searchReading('RBAC').some(item=>item.topic.id==='authorization-models'));
  assert(searchReading('PKCE').some(item=>item.topic.id==='pkce'));
  assert(searchReading('deepPartial').some(item=>item.topic.id==='metadata-version'));
  assert(searchReading('skipDuplicates').some(item=>item.topic.id==='bulk-crud'));
  assert(searchReading('Event Loop').some(item=>item.topic.id==='runtime'));
  assert(searchReading('prepared statement').some(item=>item.chapter.id==='database'));
  assert(searchReading('return new Error').some(item=>item.chapter.id==='errors'));
  assert(searchReading('totalItems').some(item=>item.chapter.id==='dto'));
  assert(searchReading('Week 8').some(item=>item.topic.id==='cross-exam'));
  assert.deepEqual(searchReading(''),[]);
});

test('chapter question filtering and wrong-answer review preserve drafts and global question IDs', () => {
  const question=theoryQuestions.find(item=>item.topic==='jwt');
  const other=theoryQuestions.find(item=>item.topic==='prisma');
  const answers={[question.id]:(question.answer+1)%4,[other.id]:(other.answer+1)%4};
  const checked={[question.id]:true};
  assert.equal(filterTheoryQuestions('jwt',answers,checked).length,10);
  assert.deepEqual(filterTheoryQuestions('all',answers,checked,true).map(item=>item.id),[question.id]);
  assert.equal(filterTheoryQuestions('prisma',answers,checked,true).length,0);
});
