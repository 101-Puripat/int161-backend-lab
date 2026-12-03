import test from 'node:test';
import assert from 'node:assert/strict';
import {latestPracticalResult} from '../src/practice-progress.mjs';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {chapters,readingAliases} from '../src/content/lessons.mjs';
import {questionReading} from '../src/content/question-reading.mjs';
import {restoreReadingProgress} from '../src/lessons.mjs';
import {restoreTheorySession,chooseTheoryAnswer,checkTheoryAnswer,beginTheoryRetry,theoryScore,theoryTopicStats,filterTheoryQuestions,serializeTheorySession,rememberTheoryReading,resumeTheoryReading} from '../src/theory-session.mjs';

test('practical overview selects the latest full result in the current mode and criterion',()=>{
 const history=[{mode:'exam',group:'all',suite:'original',passed:11},{mode:'guided',group:'list',suite:'original',passed:2},{mode:'guided',group:'all',suite:'strict',passed:13},{mode:'guided',group:'all',suite:'original',passed:3}];
 assert.equal(latestPracticalResult(history,'guided').passed,3);
 assert.equal(latestPracticalResult(history,'exam').passed,11);
 assert.equal(latestPracticalResult(history,'guided','strict').passed,13);
 assert.equal(latestPracticalResult(history,'debug'),null);
});

test('retrying wrong questions preserves the first score and records review success separately',()=>{
 const s=restoreTheorySession(null),q=theoryQuestions[11];
 assert.equal(beginTheoryRetry(s,q.id),false);
 assert.equal(checkTheoryAnswer(s,q.id),false);
 assert(chooseTheoryAnswer(s,q.id,(q.answer+1)%4));assert(checkTheoryAnswer(s,q.id));
 const original=s.answers[q.id];
 assert.equal(chooseTheoryAnswer(s,q.id,q.answer),false);
 assert(beginTheoryRetry(s,q.id));assert(chooseTheoryAnswer(s,q.id,q.answer));
 assert.equal(theoryTopicStats(s).find(t=>t.id==='prisma').corrected,0);
 assert(checkTheoryAnswer(s,q.id));
 assert.equal(s.answers[q.id],original);assert.equal(theoryScore(s.answers,s.checked),0);
 const stats=theoryTopicStats(s).find(t=>t.id==='prisma');
 assert.deepEqual([stats.total,stats.checked,stats.correct,stats.wrong,stats.corrected],[22,1,0,1,1]);
 assert.deepEqual(filterTheoryQuestions('prisma',s.answers,s.checked,true).map(q=>q.id),[q.id]);
 const fresh=restoreTheorySession(serializeTheorySession(s));
 assert.equal(fresh.retries[q.id].answer,q.answer);assert.equal(fresh.retries[q.id].checked,true);
 assert.equal(theoryScore(fresh.answers,fresh.checked),0);
});

test('filters, language, a retry draft and the exact reading return survive reload',()=>{
 const s=restoreTheorySession(null),q=theoryQuestions[11];
 chooseTheoryAnswer(s,q.id,(q.answer+1)%4);checkTheoryAnswer(s,q.id);beginTheoryRetry(s,q.id);
 s.index=q.id-1;s.topicFilter='prisma';s.wrongOnly=true;s.language='en';
 rememberTheoryReading(s);
 const restored=restoreTheorySession(serializeTheorySession(s));
 assert.equal(restored.language,'en');assert.equal(restored.topicFilter,'prisma');assert.equal(restored.wrongOnly,true);
 assert.equal(restored.retries[q.id].checked,false);assert(!('answer' in restored.retries[q.id]));
 restored.index=0;assert(resumeTheoryReading(restored));assert.equal(restored.index,q.id-1);
 assert.equal(restored.readingReturn,null);assert.equal(restored.topicFilter,'prisma');assert(restored.wrongOnly);
});

test('every question links to an existing relevant reading section after lesson merging',()=>{
 for(const q of theoryQuestions){const target=questionReading(q.id);assert.equal(target.chapterId,q.reading.chapterId);assert(chapters.find(c=>c.id===q.reading.chapterId).topics.some(t=>t.id===target.topicId));}
 assert.equal(questionReading(12).topicId,'relations');
 assert.equal(questionReading(theoryQuestions.find(q=>q.question.th.startsWith('exp ใน JWT')).id).topicId,'claims');
});

test('merged reading preserves old locations and does not mark unread merged sections as complete',()=>{
 const partial=restoreReadingProgress({chapter:'jwt',topic:'registered-claims',completed:['jwt/claims']});
 assert.equal(partial.topic.id,'claims');assert(!partial.completed.has('jwt/claims'));
 const full=restoreReadingProgress({chapter:'jwt',topic:'registered-claims',completed:['jwt/claims','jwt/registered-claims']});
 assert(full.completed.has('jwt/claims'));
 assert(restoreReadingProgress({version:2,chapter:'jwt',topic:'claims',completed:['jwt/claims']}).completed.has('jwt/claims'));
 assert.equal(readingAliases['validation/defaults'],'validation/optional');
 assert.equal(chapters.find(c=>c.id==='http').topics[0].id,'runtime');
 assert.equal(chapters.find(c=>c.id==='prisma').topics[0].id,'orm-components');
 const merged=chapters.find(c=>c.id==='jwt').topics.find(t=>t.id==='claims');
 assert(merged.checks.length>=1);assert(merged.examples.length>=1);
 assert(JSON.stringify(merged).includes('jti'));
});

test('recommended reading from another topic returns to a filter that contains that question',()=>{
 const s=restoreTheorySession(null),q=theoryQuestions.find(q=>q.topic==='jwt');
 s.topicFilter='prisma';s.wrongOnly=true;
 rememberTheoryReading(s,q.id);assert(resumeTheoryReading(s));
 assert.equal(s.topicFilter,'jwt');assert.equal(s.wrongOnly,false);
 assert(filterTheoryQuestions(s.topicFilter,s.answers,s.checked,s.wrongOnly).some(item=>item.id===q.id));
});
