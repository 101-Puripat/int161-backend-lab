import test from 'node:test';
import assert from 'node:assert/strict';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {theoryScore} from '../src/theory-exam.mjs';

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
