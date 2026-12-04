import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {examConfig} from '../src/content/exam-config.mjs';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
import {startTimedExam,timedRemaining,chooseTimedAnswer,submitTimedExam,restoreTimedExam} from '../src/theory-timer.mjs';
import {createPrismaSimulator} from '../src/engine/prisma-simulator.mjs';
import {finalSeed,finalProjectFiles,F} from '../src/content/final-project.mjs';
import {loadFinalProject} from '../src/engine/final-runtime.mjs';
import {gradeFinal} from '../src/engine/final-grader.mjs';
import {setupTheoryExam} from '../src/theory-exam.mjs';
import {createDomHarness} from './helpers/dom.mjs';

test('confirmed final scope is 55 single-choice questions in 60 closed-book minutes',()=>{
 assert.equal(theoryQuestions.length,55);assert.equal(examConfig.theory.minutes,60);assert(examConfig.theory.closedBook);
 assert.deepEqual(Object.fromEntries(examConfig.theoryTopics.map(id=>[id,theoryQuestions.filter(q=>q.topic===id).length])),{prisma:22,jwt:18,validation:15});
 assert.equal(examConfig.practicalMinutes,null);
});
test('timed exam persists a wall-clock deadline and rejects answers at expiry',()=>{
 const exam=startTimedExam(1000);assert.equal(timedRemaining(exam,1000),3600);
 assert(chooseTimedAnswer(exam,1,2,2000));assert.equal(exam.answers[1],2);
 const restored=restoreTimedExam(JSON.parse(JSON.stringify(exam)));assert.equal(timedRemaining(restored,601000),3000);
 assert.equal(chooseTimedAnswer(restored,2,1,3601000),false);assert.equal(restored.status,'submitted');
 assert.equal(chooseTimedAnswer(restored,1,0,3602000),false);assert.equal(restored.answers[1],2);
 assert.equal(submitTimedExam(restored),false);
});
test('mock exam hides explanations, reading and scores until submitted, independent of practice',()=>{
 const env=createDomHarness();globalThis.document=env.doc;globalThis.localStorage=env.localStorage;let actions;
 const api=setupTheoryExam((title,body,buttons)=>actions=buttons,()=>{}),host=env.hosts['#theory-content'];
 host.querySelector('[data-theory-mode="exam"]').onclick();host.querySelector('#theory-exam-start').onclick();
 assert(api.isExamRunning());assert.equal(host.querySelector('#theory-read'),null);assert.equal(host.querySelector('#theory-topic-summary'),null);
 host.querySelectorAll('input[name="theory-answer"]')[0].onchange();assert.equal(host.querySelector('#theory-feedback'),null);
 host.querySelector('#theory-exam-submit').onclick();actions.find(a=>a.primary).action();
 assert.equal(api.isExamRunning(),false);assert(host.querySelector('#theory-feedback'));assert(host.querySelector('#theory-topic-summary').open);
 assert.equal(api.progress().checked,0);assert.equal(api.progress().correct,0);
 api.dispose();delete globalThis.document;delete globalThis.localStorage;
});
test('Prisma simulator distinguishes relation selection, parent filters and vacuous every',async()=>{
 const {prisma}=createPrismaSimulator(finalSeed);
 const every=await prisma.brands.findMany({where:{products:{every:{price:{gt:0}}}}});assert(every.some(b=>b.id===3));
 const nonempty=await prisma.brands.findMany({where:{products:{some:{},every:{price:{gt:0}}}}});assert(!nonempty.some(b=>b.id===3));
 const allChildren=await prisma.brands.findMany({where:{products:{some:{price:{gt:700}}}},include:{products:true}});assert.equal(allChildren[0].products.length,4);
 const filtered=await prisma.brands.findMany({where:{id:2},include:{products:{where:{price:{gt:700}}}}});assert.equal(filtered[0].products.length,1);
 await assert.rejects(prisma.products.findMany({select:{id:true},include:{brand:true}}),/same a level|share a level/);
});
const hasZod=fs.existsSync(new URL('../assets/vendor/zod/index.js',import.meta.url));
let sequence=0;
const options={makeUrl:source=>'data:text/javascript;base64,'+Buffer.from(source+'\n// fresh '+sequence++).toString('base64')};
test('final solution passes all API cases with real Zod and Prisma simulator', {skip:!hasZod},async()=>{
 const runtime=await loadFinalProject(finalProjectFiles(true),options);
 try{const result=await gradeFinal(runtime.request,runtime);assert.equal(result.passed,result.total,JSON.stringify(result.results.filter(r=>!r.passed)));assert.equal(result.total,31);assert.equal(result.score,100);}finally{runtime.dispose();}
});
test('final starter fails behavior checks and a missing count filter is detected',{skip:!hasZod},async()=>{
 let runtime=await loadFinalProject(finalProjectFiles(false),options);
 try{assert.equal((await gradeFinal(runtime.request,runtime)).passed,0);}finally{runtime.dispose();}
 const files=finalProjectFiles(true);files[F.repository]=files[F.repository].replace('prisma.products.count({where})','prisma.products.count({})');
 runtime=await loadFinalProject(files,options);
 try{const result=await gradeFinal(runtime.request,runtime);assert(result.results.some(r=>r.name.includes('matching count')&&!r.passed));}finally{runtime.dispose();}
});
test('CI must prepare the real Zod package before running browser-runtime tests',()=>{if(process.env.CI)assert(hasZod,'Run vendor-zod.mjs before npm test');});

test('real request grading detects missing app wiring, skipped validation and incorrect statuses',{skip:!hasZod},async()=>{
 const variants=[
  [F.app,s=>s.replace("app.use('/api/final/products', productRouter);",''),'list'],
  [F.validation,s=>s.replace('return next(parsed.error)','return next()'),'validation'],
  [F.route,s=>s.replace('res.status(201)','res.status(200)'),'create'],
  [F.app,s=>s.replace('app.use(errorHandler);',''),'validation']
 ];
 for(const [path,mutate,group] of variants){
  const files=finalProjectFiles(true);files[path]=mutate(files[path]);const runtime=await loadFinalProject(files,options);
  try{const result=await gradeFinal(runtime.request,{...runtime,group});assert(result.passed<result.total,`Undetected broken wiring: ${path}`);}finally{runtime.dispose();}
 }
});
