import test from 'node:test';
import assert from 'node:assert/strict';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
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
  for (const topic of ['http', 'prisma', 'jwt', 'validation', 'filtering']) {
    assert.equal(theoryQuestions.filter(question=>question.topic===topic).length, 12);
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
  const restored = restoreTheoryAttempt({answers, checked});
  assert.deepEqual(restored.answers, answers);
  assert.deepEqual(restored.checked, checked);
  checked[second.id] = true;
  assert.equal(theoryScore(answers, checked), 2);
});

test('legacy submitted attempts retain reviewed answers and unfinished attempts remain drafts', () => {
  const answers = {1:0, 2:1, 3:99};
  assert.deepEqual(restoreTheoryAttempt({answers, submitted:true}), {
    answers:{1:0, 2:1}, checked:{1:true, 2:true}
  });
  assert.deepEqual(restoreTheoryAttempt({answers, submitted:false}), {
    answers:{1:0, 2:1}, checked:{}
  });
  assert.deepEqual(restoreTheoryAttempt({checked:{10:true}}).checked, {});
});

test('reading material puts practice last and includes theory sections from the supplied files', () => {
  assert.equal(chapters.length, 6);
  assert.equal(chapters.at(-1).id, 'midterm');
  assert.equal(chapters.filter(chapter => chapter.kind === 'theory').length, 5);
  assert.equal(chapters.reduce((total,chapter)=>total+chapter.topics.length,0),53);
  assert.equal(new Set(chapters.map(chapter=>chapter.id)).size,6);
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
  assert.deepEqual(searchReading(''),[]);
});

test('chapter question filtering and wrong-answer review preserve drafts and global question IDs', () => {
  const question=theoryQuestions.find(item=>item.topic==='jwt');
  const other=theoryQuestions.find(item=>item.topic==='prisma');
  const answers={[question.id]:(question.answer+1)%4,[other.id]:(other.answer+1)%4};
  const checked={[question.id]:true};
  assert.equal(filterTheoryQuestions('jwt',answers,checked).length,12);
  assert.deepEqual(filterTheoryQuestions('all',answers,checked,true).map(item=>item.id),[question.id]);
  assert.equal(filterTheoryQuestions('prisma',answers,checked,true).length,0);
});
