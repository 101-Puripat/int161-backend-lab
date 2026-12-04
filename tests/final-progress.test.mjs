import test from 'node:test';
import assert from 'node:assert/strict';
import {finalTasks,finalProjectFiles,F,finalEditableFiles,restoreFinalWork} from '../src/content/final-project.mjs';
import {FINAL_GRADER_REVISION} from '../src/engine/final-grader.mjs';
import {restoreFinalProgress,recordFinalResult,finalProgress} from '../src/final-progress.mjs';
import {parseFinalImport} from '../src/final-import.mjs';
import {setupTheoryExam} from '../src/theory-exam.mjs';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {createDomHarness} from './helpers/dom.mjs';
const summary=group=>({revision:FINAL_GRADER_REVISION,group,results:finalTasks.filter(t=>group==='all'||t.id===group).map(t=>({group:t.id,name:t.title,passed:true,points:t.points}))});
test('full final results survive single-task grading and persist across reload',()=>{
 const state=restoreFinalProgress({version:3});recordFinalResult(state,summary('all'));recordFinalResult(state,summary('update'));
 const p=finalProgress(state);assert.equal(p.checkedTasks,6);assert.equal(p.score,100);assert(p.complete);
 const restored=restoreFinalProgress({version:3,taskResults:state.groups});assert.equal(finalProgress(restored).score,100);
});
test('edited code invalidates scores without deleting earlier diagnostics and rechecks only restore that task',()=>{
 const state=restoreFinalProgress();recordFinalResult(state,summary('all'));state.version++;
 assert.equal(finalProgress(state).score,0);assert.equal(finalProgress(state).staleTasks,6);assert(finalProgress(state).tasks[0].summary);
 recordFinalResult(state,summary('detail'));const p=finalProgress(state);assert.equal(p.checkedTasks,1);assert.equal(p.staleTasks,5);assert.equal(p.score,15);
});
test('legacy full final results migrate using their original code version',()=>{
 const state=restoreFinalProgress({version:5,checkedVersion:4,lastAll:summary('all')});const p=finalProgress(state);assert.equal(p.checkedTasks,0);assert.equal(p.staleTasks,6);
});
test('final ZIP restores eight editable files and rejects missing or ambiguous paths',()=>{
 const files=finalProjectFiles(true),zip=Object.fromEntries(Object.entries(files).map(([name,content])=>['project/'+name,content]));
 zip['project/previous-work/src/service.js']='backup must not be imported';
 const imported=parseFinalImport(zip);assert.deepEqual(Object.keys(imported.files),finalEditableFiles);assert.equal(imported.files[F.service],files[F.service]);assert.equal(imported.migrated,false);
 delete zip['project/'+F.errors];assert.throws(()=>parseFinalImport(zip),/error-handler.js/);
 zip['project/'+F.errors]=files[F.errors];zip[F.service]='duplicate';assert.throws(()=>parseFinalImport(zip),/service.js/);
});
test('legacy ZIP preserves raw code and rewrites only moved service imports',()=>{
 const legacy={'src/schemas.js':'// schemas','src/service.js':"import {prisma} from './db.js';\nimport {AppError} from './errors.js';\n// saved work",'src/errors.js':'// errors'};
 const restored=parseFinalImport(legacy);assert(restored.migrated);assert.deepEqual(restored.legacyBackup,legacy);assert.match(restored.files[F.service],/configs\/db-config.js/);assert.match(restored.files[F.service],/middlewares\/error-handler.js/);assert.equal(restored.files[F.schema],'// schemas');assert.equal(Object.keys(restored.files).length,8);
 const partial={...finalProjectFiles(true)};delete partial[F.repository];Object.assign(partial,legacy);assert.throws(()=>parseFinalImport(partial),/repository.js/);
 assert.equal(restoreFinalWork(restored.files).migrated,false);
});
test('reviewing previously wrong questions exits answer-reader mode, while active exams remain protected',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;let actions;
 const api=setupTheoryExam((title,body,buttons)=>actions=buttons,()=>{}),host=env.hosts['#theory-content'];
 try{const q=theoryQuestions[0];host.querySelectorAll('input[name="theory-answer"]')[(q.answer+1)%4].onchange();host.querySelector('#theory-submit').onclick();api.openAnswers();assert.equal(api.mode(),'answers');assert(api.reviewWrong());assert.equal(api.mode(),'practice');assert(host.querySelector('#theory-retry'));api.openMock();host.querySelector('#theory-exam-start').onclick();assert.equal(api.openPractice(),false);assert.equal(api.reviewWrong(),false);assert.equal(api.openAnswers(),false);assert(api.isExamRunning());}finally{api.dispose();delete globalThis.document;delete globalThis.localStorage;}
});
