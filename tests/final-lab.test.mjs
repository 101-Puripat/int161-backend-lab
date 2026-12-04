import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setupFinalLab} from '../src/final-lab.mjs';
import {finalTasks,finalProjectFiles,F,finalEditableFiles} from '../src/content/final-project.mjs';
import {gradeFinal,FINAL_GRADER_REVISION} from '../src/engine/final-grader.mjs';
import {loadFinalProject} from '../src/engine/final-runtime.mjs';
import {createDomHarness} from './helpers/dom.mjs';

function harness(initial={}){
 const env=createDomHarness(initial),messages=[],requests=[],routes=[];globalThis.document=env.doc;globalThis.localStorage=env.localStorage;
 const api=setupFinalLab(()=>{},{onNavigate:tab=>routes.push(tab),fetcher:async url=>{requests.push(String(url));return {ok:true,text:async()=>'# ข้อสอบจำลอง\n\n'+finalTasks.map(t=>'### ข้อ '+t.title+' — '+t.points+' คะแนนฝึก\n\n'+t.text).join('\n\n')};},createWorker:()=>({terminate(){},postMessage(message){messages.push(message);const counts={list:9,detail:2,create:3,update:6,delete:2,validation:9};const results=finalTasks.filter(t=>message.group==='all'||message.group===t.id).flatMap(t=>Array.from({length:counts[t.id]},(_,i)=>({group:t.id,name:'Case '+i,points:1,passed:false,expected:'Test contract',response:{status:500}})));const result=message.action==='grade'?{revision:FINAL_GRADER_REVISION,group:message.group,results,passed:0,total:results.length,score:0,maxScore:results.length}:message.action==='request'?{status:200,text:'{"success":true}'}:{ready:true};queueMicrotask(()=>this.onmessage({data:{id:message.id,result}}));}})});
 return {...env,api,messages,requests,routes,host:env.hosts['#final-lab-content'],close(){api.dispose();delete globalThis.document;delete globalThis.localStorage;}};
}
test('in-practice worksheet opens without downloading or losing code and closes back to the editor',async()=>{
 const env=harness();try{
  await env.api.worksheetReady;const $=s=>env.doc.querySelector(s);$('#final-start').onclick();
  $('#final-task-nav').querySelector('[data-final-task="update"]').onclick();assert.equal(env.routes.at(-1),'code');
  $('#final-code').value='// keep this exact work';$('#final-code').oninput();const stored=env.storage.get('int161-final-lab-v1');
  $('#final-read-requirements').onclick();assert($('#final-requirements-dialog').open);assert.equal($('#final-code-panel').hidden,false);
  assert.match($('#final-requirements-content').innerHTML,/final-modal-sheet-update/);assert.equal(env.requests.length,1);assert.equal(env.messages.length,0);
  $('#final-requirements-close').onclick();assert.equal($('#final-requirements-dialog').open,false);assert.equal($('#final-code').value,'// keep this exact work');assert.equal(env.storage.get('int161-final-lab-v1'),stored);assert.equal(env.doc.activeElement,$('#final-read-requirements'));
  env.api.open('doc');env.api.open('code');assert.equal($('#final-file').value,F.route);assert.equal($('#final-code').value,'// keep this exact work');
 }finally{env.close();}
});
test('downloads are separated from reading and each file action explicitly says download',()=>{
 const env=harness();try{
  const downloads=env.host.querySelector('#final-downloads');assert(downloads);assert.equal(downloads.open,false);
  assert.equal(env.host.querySelectorAll('[data-final-tab]').length,0);
  assert.match(env.host.innerHTML,/กดแล้วจะดาวน์โหลดลงเครื่องทันที/);
  assert.equal(env.host.querySelector('#final-read-requirements').getAttribute('download'),undefined);
  const md=env.host.querySelectorAll('a[download]');assert.equal(md.length,1);assert.equal(md[0].getAttribute('download'),'INT161_FINAL_EXAM.md');
  assert.equal(env.host.querySelector('#final-task-nav'),null);assert.equal(env.doc.querySelector('#final-task-nav').querySelectorAll('[data-final-task]').length,6);
 }finally{env.close();}
});
test('final worksheet opens before coding, has concrete requests and task-specific hints/solutions',async()=>{
 const env=harness();try{
  const $=s=>env.doc.querySelector(s);
  assert.equal($('#final-doc-panel').hidden,false);assert.equal($('#final-code-panel').hidden,true);
  $('#final-start').onclick();assert.equal($('#final-code-panel').hidden,false);
  const nav=$('#final-task-nav');assert.equal(nav.querySelectorAll('[data-final-task]').length,6);
  nav.querySelector('[data-final-task="create"]').onclick();assert.equal($('#final-file').value,F.route);
  let q=$('#final-question');assert.match(q.innerHTML,/POST/);assert.match(q.innerHTML,/MY-001/);
  q.querySelector('#final-hint').onclick();q=$('#final-question');assert.match(q.querySelector('#final-hints').innerHTML,/strictObject/);
  q.querySelector('#final-task-answer').onclick();assert.equal($('#final-answer').hidden,false);assert.equal($('#final-answer-task').value,'create');assert.match($('#final-answer-explanation').textContent,/createSchema/);
  assert.equal($('#final-answer-file').querySelectorAll('option').length,finalTasks.find(t=>t.id==='create').files.length);$('#final-answer-scope').value='all';$('#final-answer-scope').onchange();assert.equal($('#final-answer-file').querySelectorAll('option').length,8);$('#final-answer-back').onclick();assert.equal($('#final-code-panel').hidden,false);
 }finally{env.close();}
});
test('final lab runs, grades only the selected task, grades all, and marks changed code stale',async()=>{
 const env=harness();try{
  const $=s=>env.doc.querySelector(s);$('#final-start').onclick();
  await $('#final-run').onclick();assert.equal(env.messages.at(-1).action,'boot');assert.equal($('#final-console-panel').hidden,false);
  $('#final-task-nav').querySelector('[data-final-task="update"]').onclick();
  await $('#final-check-current').onclick();assert.equal(env.messages.at(-1).group,'update');assert.equal(env.api.progress().checkedTasks,1);
  await $('#final-check').onclick();assert.equal(env.messages.at(-1).group,'all');assert.equal(env.api.progress().total,31);
  await $('#final-check-current').onclick();assert.equal(env.api.progress().checkedTasks,6);assert.equal(env.api.progress().total,31);
  $('#final-code').value='// saved student work';$('#final-code').oninput();assert.equal(env.api.progress().checkedTasks,0);assert.equal(env.api.progress().staleTasks,6);assert.match($('#final-results').innerHTML,/โค้ดเปลี่ยน/);
  const state=JSON.parse(env.storage.get('int161-final-lab-v1'));assert.equal(state.files[F.route],'// saved student work');
  $('#final-api-url').value='/api/final/products';$('#final-api-method').value='GET';await $('#final-api-send').onclick();assert.equal(env.messages.at(-1).action,'request');assert.match($('#final-api-response').textContent,/HTTP 200/);
 }finally{env.close();}
});
test('blocked code storage is visible and a pending run can be stopped without losing work',async()=>{
 const env=harness();try{const $=s=>env.doc.querySelector(s);env.localStorage.setItem=()=>{throw Error('quota');};$('#final-code').value='// keep in memory';$('#final-code').oninput();assert.match($('#final-save').textContent,/บันทึกอัตโนมัติไม่ได้/);const running=$('#final-run').onclick();assert.equal($('#final-stop').disabled,false);$('#final-stop').onclick();await running;assert.equal($('#final-run').disabled,false);assert.equal($('#final-code').value,'// keep in memory');assert.match($('#final-results').textContent,/หยุดการรันแล้ว/);}finally{env.close();}
});
test('existing three-file work survives the final lab redesign and legacy scores are not reused',()=>{
 const initial={'int161-final-lab-v1':JSON.stringify({files:{'src/service.js':'// existing work'},current:'src/service.js',results:{passed:22,total:22}})};
 const env=harness(initial);try{assert.equal(env.host.querySelector('#final-code').value,'// existing work');assert.equal(env.api.progress(),null);assert.match(env.host.querySelector('#final-results').innerHTML,/ยังไม่ได้ตรวจ/);const saved=JSON.parse(env.storage.get('int161-final-lab-v1'));assert.equal(saved.legacyBackup['src/service.js'],'// existing work');assert.equal(saved.files[F.service],'// existing work');assert.equal(Object.keys(saved.files).length,8);assert(env.host.querySelector('#final-migration-note'));}finally{env.close();}
});
test('final task score weights add to 100 and worksheet includes every endpoint example',()=>{
 assert.equal(finalTasks.reduce((n,t)=>n+t.points,0),100);
 const worksheet=fs.readFileSync(new URL('../docs/FINAL_EXAM.md',import.meta.url),'utf8');
 for(const task of finalTasks){assert(worksheet.includes(task.title));assert(worksheet.includes(task.example.url));}
 assert(worksheet.includes('31 เคส'));assert(worksheet.includes('npm test -- --group=list'));
});
const hasZod=fs.existsSync(new URL('../assets/vendor/zod/index.js',import.meta.url));
let sequence=0;
const options={makeUrl:source=>'data:text/javascript;base64,'+Buffer.from(source+'\n// task-test '+sequence++).toString('base64')};
test('PUT and DELETE checks pass independently when POST remains unimplemented',{skip:!hasZod},async()=>{
 const files=finalProjectFiles(true);files[F.service]=files[F.service].replace(/export async function createProduct\(data\) \{[\s\S]*?\n\}/,"export async function createProduct(){throw new AppError(501,'TODO','Not implemented');}");
 const runtime=await loadFinalProject(files,options);
 try{for(const group of ['update','delete']){runtime.simulator.reset();const result=await gradeFinal(runtime.request,{...runtime,group});assert(result.results.every(r=>r.group===group));assert.equal(result.passed,result.total,JSON.stringify(result));assert.equal(runtime.simulator.snapshot().products.length,8);}const result=await gradeFinal(runtime.request,{...runtime,group:'create'});assert.equal(result.passed,0);}finally{runtime.dispose();}
});
test('repeated all-task grading leaves seed intact and diagnostics include actual responses',{skip:!hasZod},async()=>{
 const runtime=await loadFinalProject(finalProjectFiles(true),options);
 try{for(let i=0;i<2;i++){const result=await gradeFinal(runtime.request,runtime);assert.equal(result.passed,31);assert.equal(result.score,100);assert(result.results.every(r=>r.request&&r.response&&r.expected));assert.equal(runtime.simulator.snapshot().products.length,8);}await assert.rejects(gradeFinal(runtime.request,{...runtime,group:'invalid'}),/Unknown task/);}finally{runtime.dispose();}
});
