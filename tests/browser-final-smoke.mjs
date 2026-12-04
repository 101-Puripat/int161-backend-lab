// Run against the built site in CI, with a real browser and real download events.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from '../.browser-deps/node_modules/playwright/index.mjs';
import {F,finalEditableFiles,finalSolution} from '../src/content/final-project.mjs';
import {readZip} from '../src/zip.mjs';
import {theoryQuestions} from '../src/content/theory-questions.mjs';
const root=new URL('../dist/',import.meta.url);
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.md':'text/plain','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{let name=new URL(req.url,'http://localhost').pathname;if(name==='/')name='/index.html';const target=new URL('.'+name,root);if(!target.href.startsWith(root.href))throw Error('Outside build');const body=await fs.readFile(target);res.writeHead(200,{'Content-Type':(types[name.slice(name.lastIndexOf('.'))]||'text/plain')+'; charset=utf-8'});res.end(body);}catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 try{browser=await chromium.launch({channel:'chrome'});}catch{execFileSync(process.execPath,[fileURLToPath(new URL('../.browser-deps/node_modules/playwright/cli.js',import.meta.url)),'install','--with-deps','chromium'],{stdio:'inherit'});browser=await chromium.launch();}
 const page=await browser.newPage({viewport:{width:1440,height:1000},colorScheme:'light'});page.setDefaultTimeout(15000);
 const errors=[],downloads=[];page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>downloads.push(d));
 const shot=async name=>{const data=(await page.screenshot({type:'jpeg',quality:45})).toString('base64');for(let i=0;i<data.length;i+=8000)console.log('QA_SCREENSHOT '+name+' '+i+' '+data.slice(i,i+8000));};
 const visible=async selector=>assert(await page.locator(selector).isVisible(),'Expected visible: '+selector);
 const downloadFile=async action=>{const waiting=page.waitForEvent('download');await action();const download=await waiting;const bytes=await fs.readFile(await download.path());return {name:download.suggestedFilename(),bytes};};
 await page.goto(base+'/#final-doc');await page.locator('#final-doc h1').waitFor();
 await visible('[data-view="final-doc"].active');assert.match(await page.locator('#final-doc').innerText(),/Database Schema/);assert.match(await page.locator('#final-doc').innerText(),/Submission Checklist/);
 await page.locator('#final-start').click();await visible('[data-view="final-lab"].active');assert.equal(await page.locator('#final-task-nav [data-final-task]').count(),6);
 await page.locator('[data-final-task="detail"]').click();await page.locator('#final-file').selectOption(F.service);
 const code='// retained browser practice work\n'+await page.locator('#final-code').inputValue();await page.locator('#final-code').fill(code);
 await page.locator('#final-run').click();await page.waitForFunction(()=>document.querySelector('#final-console').textContent.includes('พร้อมรัน API'));
 await page.locator('#final-check-current').click();await page.locator('#final-results h2').waitFor();assert.match(await page.locator('#final-results h2').innerText(),/0\/2/);
 await page.locator('#final-check').click();await page.waitForFunction(()=>document.querySelector('#final-results h2')?.textContent.includes('0/31'));
 assert.equal(await page.locator('.final-results-panel').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');await page.evaluate(()=>window.scrollTo(0,document.querySelector('.final-results-panel').getBoundingClientRect().top+window.scrollY-90));await shot('final-results');
 await page.locator('#final-check-current').click();await page.waitForFunction(()=>document.querySelector('#final-results h2')?.textContent.includes('0/2'));
 await page.locator('[data-view="history"]').click();assert.match(await page.locator('#history-content').innerText(),/6\/6 ข้อ/);assert.match(await page.locator('#history-content').innerText(),/0\/31/);
 await page.locator('[data-view="final-lab"]').click();assert.equal(await page.locator('#final-downloads').isVisible(),false);
 await page.evaluate(()=>{window.scrollTo(0,0);document.querySelector('#sidebar').scrollTop=250;});await shot('desktop-code');
 await page.locator('#final-read-requirements').click();await visible('#final-requirements-dialog[open]');assert.equal(downloads.length,0);
 await page.locator('#final-requirements-content [data-final-heading="final-modal-sheet-update"]').click();assert(page.url().endsWith('#final-lab'));await shot('worksheet-dialog');
 await page.keyboard.press('Escape');assert.equal(await page.locator('#final-requirements-dialog').evaluate(el=>el.open),false);assert.equal(await page.locator('#final-code').inputValue(),code);
 await page.locator('[data-view="final-doc"]').click();await visible('#final-doc-panel');await page.locator('#final-resume').click();await visible('#final-code-panel');assert.equal(await page.locator('#final-code').inputValue(),code);
 await page.locator('[data-view="final-doc"]').click();assert(await page.locator('#final-downloads').evaluate(el=>el.nextElementSibling.classList.contains('final-document-actions')));await page.locator('#final-downloads>summary').click();
 const work=await downloadFile(()=>page.locator('#final-export').click());assert.equal(work.name,'int161-final-practice.zip');let zip=await readZip(work.bytes.buffer.slice(work.bytes.byteOffset,work.bytes.byteOffset+work.bytes.byteLength));assert.equal(zip[F.service],code);assert(zip['tests/final-test-support.mjs']);assert.match(zip['FINAL_EXAM.md'],/Required Endpoints/);
 const answer=await downloadFile(()=>page.locator('#final-solution-zip').click());assert.equal(answer.name,'int161-final-solution.zip');zip=await readZip(answer.bytes.buffer.slice(answer.bytes.byteOffset,answer.bytes.byteOffset+answer.bytes.byteLength));assert(!zip[F.service].includes('retained browser practice work'));assert.match(zip[F.repository],/prisma.products.findMany/);
 const md=await downloadFile(()=>page.locator('#final-downloads a[download]').click());assert.equal(md.name,'INT161_FINAL_EXAM.md');assert.match(md.bytes.toString('utf8'),/ข้อสอบปฏิบัติการจำลอง/);assert.equal(downloads.length,3);
 await page.locator('[data-view="final-lab"]').click();await page.locator('#final-task-answer').click();await visible('#final-answer');assert.equal(await page.locator('#final-answer-task').inputValue(),'detail');assert.equal(await page.locator('#final-answer-file option').count(),7);await page.locator('#final-answer-scope').selectOption('all');assert.equal(await page.locator('#final-answer-file option').count(),8);assert.match(await page.locator('#final-answer-explanation').innerText(),/findUnique/);
 await page.locator('#final-answer-back').click();assert.equal(await page.locator('#final-code').inputValue(),code);
 await page.reload();await visible('#final-code-panel');assert.equal(await page.locator('#final-code').inputValue(),code);
 await page.locator('#final-code').fill('while(true){}\n'+code);await page.locator('#final-run').click();await page.locator('#final-stop').click();await page.waitForFunction(()=>!document.querySelector('#final-run').disabled);assert.match(await page.locator('#final-results').innerText(),/หยุดการรันแล้ว/);
 await page.locator('[data-view="final-doc"]').click();await page.locator('#final-downloads>summary').click();await page.locator('#final-import-file').setInputFiles({name:work.name,mimeType:'application/zip',buffer:work.bytes});await page.locator('#dialog-actions button.primary').click();await visible('#final-code-panel');assert.equal(await page.locator('#final-code').inputValue(),code);
 for(const file of finalEditableFiles){await page.locator('#final-file').selectOption(file);await page.locator('#final-code').fill(finalSolution[file]);}
 await page.locator('#final-check').click();await page.waitForFunction(()=>document.querySelector('#final-results h2')?.textContent.includes('31/31'));assert.match(await page.locator('#final-results h2').innerText(),/100\/100/);
 console.log('PASS browser: eight-file solution executes through app/router/validation/service/repository/mapper/error handler and passes 31/31');
 console.log('PASS browser: sidebar routes, six task selectors, inline worksheet, code persistence and all three downloads');
 console.log('PASS browser: grading all then one task retains progress, infinite code can be stopped, and ZIP restores original work');
 await page.locator('[data-view="home"]').click();await visible('#hub-practice-theory');await page.locator('#hub-start-reading').click();await visible('#reading-heading');await page.locator('#reading-complete').click();await page.locator('#reading-theory').click();
 const first=await page.evaluate(()=>JSON.parse(localStorage.getItem('int161-theory-v1')).index);const wrong=(theoryQuestions[first].answer+1)%4;
 await page.locator('input[name="theory-answer"]').nth(wrong).check();await page.locator('#theory-submit').click();await visible('#theory-feedback');await page.locator('#theory-read').click();await visible('#reading-heading');await page.locator('#reading-theory').click();await visible('#theory-feedback');
 await page.locator('[data-theory-destination="answers"]').click();assert.equal(await page.locator('.answer-key-card').count(),55);await page.locator('[data-view="home"]').click();await page.locator('#hub-review-wrong').click();await visible('#theory-retry');assert.equal(await page.locator('.question-jump').count(),1);
 await page.locator('[data-theory-destination="exam"]').click();await page.locator('#theory-exam-start').click();await page.locator('input[name="theory-answer"]').first().check();await page.locator('#theory-next').click();await page.locator('input[name="theory-answer"]').nth(1).check();assert.equal(await page.locator('[data-theory-destination="answers"]').isDisabled(),true);await page.reload();await visible('#theory-exam-clock');
 await page.locator('#theory-exam-submit').click();await page.locator('#dialog-actions button.primary').click();await visible('#theory-feedback');await page.locator('[data-view="history"]').click();assert.match(await page.locator('#history-content').innerText(),/ตอบ 2\/55 ข้อ/);
 await page.locator('[data-view="home"]').click();assert.equal(await page.evaluate(()=>window.scrollY),0);await shot('home-ready');console.log('PASS browser: reading, immediate theory feedback, answer reader, wrong-answer review, timed answers across reload and mock-score overview');
 if(!await page.locator('#midterm-navigation').evaluate(el=>el.open))await page.locator('#midterm-navigation>summary').click();await page.locator('[data-view="exam-doc"]').click();await page.locator('#exam-document h1').waitFor();await visible('#midterm-downloads');await page.locator('#midterm-resume').click();assert.equal(await page.locator('#timer').count(),0);assert.equal(await page.locator('#timer-toggle').count(),0);assert.equal(await page.locator('#midterm-downloads').isVisible(),false);
 const midtermCode='// preserved midterm work\n'+await page.locator('#editor').inputValue();await page.locator('#editor').fill(midtermCode);await page.locator('#midterm-read-requirements').click();await visible('#midterm-requirements-dialog[open]');assert.match(await page.locator('#midterm-requirements-content').innerText(),/Countries/);await page.keyboard.press('Escape');assert.equal(await page.locator('#editor').inputValue(),midtermCode);await page.locator('#solution').click();await visible('#solution-code');await page.locator('#dialog-close').click();assert.equal(await page.locator('#editor').inputValue(),midtermCode);await page.locator('#run').click();await page.waitForFunction(()=>!document.querySelector('#run').disabled);await page.locator('#check').click();await page.locator('#tests-pane .test-row').first().waitFor();console.log('PASS browser: matching midterm controls, in-page worksheet preserves work, no practical timer and real browser execution');
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/#final-doc');await page.locator('#final-doc h1').waitFor();
 await page.locator('#menu-toggle').click();await visible('#menu-drawer[open]');await page.locator('[data-view="final-lab"]').click();assert.equal(await page.locator('#menu-drawer').evaluate(el=>el.open),false);
 await page.locator('#menu-toggle').click();await page.locator('[data-final-task="update"]').click();assert.equal(await page.locator('#menu-drawer').evaluate(el=>el.open),false);assert.match(await page.locator('#final-question').innerText(),/แก้ไขสินค้า/);
 const mobileWork=await page.locator('#final-code').inputValue();await page.locator('#final-read-requirements').click();await visible('#final-requirements-dialog[open]');await page.locator('#final-requirements-close').click();assert.equal(await page.locator('#final-code').inputValue(),mobileWork);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Mobile page overflows horizontally');
 await page.locator('#theme-toggle').click();assert(['🌙','☀️'].includes(await page.locator('#theme-toggle').innerText()));await page.evaluate(()=>window.scrollTo(0,0));await shot('mobile-code');
 await page.getByRole('button',{name:'วิธีใช้',exact:true}).click();
 const helpDialog=page.locator('#dialog[open]');
 await helpDialog.getByRole('heading',{name:'เริ่มใช้งานใน 4 ขั้น'}).waitFor();
 assert.equal(await helpDialog.locator('video, audio').count(),0);
 await page.locator('#dialog-close').click();
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS browser: mobile drawer closes for task selection, worksheet returns to saved code, theme toggle and no horizontal overflow');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
