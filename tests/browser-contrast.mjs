import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import {chromium} from '../.browser-deps/node_modules/playwright/index.mjs';
import {finalEditableFiles,F} from '../src/content/final-project.mjs';
import {chapters} from '../src/content/lessons.mjs';
import {inspectContrast} from './helpers/contrast.mjs';
const root=new URL('../dist/',import.meta.url),types={html:'text/html',mjs:'text/javascript',js:'text/javascript',css:'text/css',md:'text/plain',json:'application/json',svg:'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{let name=new URL(req.url,'http://localhost').pathname;if(name==='/')name='/index.html';const target=new URL('.'+name,root);if(!target.href.startsWith(root.href))throw Error('Outside build');res.writeHead(200,{'Content-Type':(types[name.split('.').at(-1)]||'text/plain')+'; charset=utf-8'});res.end(await fs.readFile(target));}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;let browser;
const reports=[],errors=[],layoutIssues=[];
try{
 try{browser=await chromium.launch({channel:'chrome'});}catch{browser=await chromium.launch();}
 const page=await browser.newPage({viewport:{width:1920,height:1080},colorScheme:'light'});page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
 const route=async(name,ready)=>{await page.goto(base+'/#'+name);await page.locator(ready).waitFor();};
 const expand=async scope=>page.locator(scope+' details').evaluateAll(nodes=>nodes.forEach(d=>d.open=true));
 const audit=async(label,scope='body')=>reports.push(await inspectContrast(page,label,scope));
 const shot=async(name,selector)=>{const data=(await page.locator(selector).screenshot({type:'jpeg',quality:55})).toString('base64');for(let i=0;i<data.length;i+=8000)console.log('QA_SCREENSHOT '+name+' '+i+' '+data.slice(i,i+8000));};
 await route('home','#hub-start-reading');
 // Prove the scanner catches both the reported transparent editor bug and dim text.
 await page.evaluate(()=>{const node=document.createElement('div');node.id='qa-contrast-fixture';node.style.cssText='background:white;padding:10px;color:black';node.innerHTML='<span id="qa-pass" style="color:black">Visible text</span><span id="qa-fail" style="color:white">Invisible text</span><span id="qa-opacity" style="color:black;opacity:.2">Dim text</span><textarea id="qa-input" readonly style="color:white;background:transparent">Invisible code</textarea>';document.body.append(node);});
 const fixture=await inspectContrast(page,'fixture','#qa-contrast-fixture');assert(!fixture.issues.some(i=>i.element.includes('qa-pass')));for(const id of ['qa-fail','qa-opacity','qa-input'])assert(fixture.issues.some(i=>i.element.includes(id)),'Scanner did not detect '+id);await page.locator('#qa-contrast-fixture').evaluate(el=>el.remove());
 for(const theme of ['light','dark']){
  if(await page.evaluate(()=>document.documentElement.dataset.theme)!==theme)await page.locator('#theme-toggle').click();
  await route('home','#hub-start-reading');await expand('#home-content');await audit(theme+'/home');
  await page.locator('#help-top').click();await expand('#dialog');await audit(theme+'/help','#dialog');await page.locator('#dialog-close').click();
  await route('lessons','#reading-topic-select');
  for(const chapter of chapters){
   await page.locator('[data-chapter="'+chapter.id+'"]').evaluate(el=>el.click());
   for(const topic of chapter.topics){await page.locator('#reading-topic-select').selectOption(topic.id);await expand('#lessons-content');await audit(theme+'/reading/'+chapter.id+'/'+topic.id);}
  }
  await route('review','#review-content');await expand('#review-content');await audit(theme+'/review');
  await page.locator('[data-theory-destination="practice"]').click();await audit(theme+'/theory/practice');
  const radios=page.locator('input[name="theory-answer"]');if(!await radios.first().isDisabled()){await radios.first().check();await page.locator('#theory-submit').click();}await audit(theme+'/theory/feedback');
  await page.locator('[data-theory-destination="answers"]').click();await expand('#theory-content');await audit(theme+'/theory/answers');
  await page.locator('[data-answer-language="en"]').click();await expand('#theory-content');await audit(theme+'/theory/answers-en');await page.locator('[data-answer-language="th"]').click();
  await page.locator('[data-theory-destination="exam"]').click();
  if(!await page.locator('#theory-exam-start').count()){await page.locator('#theory-reset').click();await page.locator('#dialog-actions button.primary').click();}
  if(await page.locator('#theory-exam-start').count()){await audit(theme+'/theory/lobby');await page.locator('#theory-exam-start').click();await page.locator('input[name="theory-answer"]').first().check();await audit(theme+'/theory/running');await page.locator('#theory-exam-submit').click();await audit(theme+'/theory/submit','#dialog');await page.locator('#dialog-actions button.primary').click();}
  await expand('#theory-content');await audit(theme+'/theory/result');
  await route('exam-doc','#exam-document h1');await expand('#exam-doc-view');await audit(theme+'/midterm/worksheet');
  await route('practice','#editor');assert(await page.locator('#file-select').isVisible(),'File picker must remain visible on a wide screen');
  for(const file of await page.locator('#file-select').evaluate(el=>[...el.options].map(o=>o.value))){await page.locator('#file-select').selectOption(file);await audit(theme+'/midterm/editor/'+file);}
  await page.locator('#file-select').selectOption('src/app.js');const midterm=await page.locator('#editor').inputValue();await shot(theme+'-midterm-code','#practice-view .code-panel');
  await page.locator('#editor').fill('while(true){}\n'+midterm);await page.locator('#run').click();await audit(theme+'/midterm/readonly');await page.locator('#midterm-stop').click();await page.waitForFunction(()=>!document.querySelector('#run').disabled);await page.locator('#editor').fill(midterm);
  await page.locator('#check-all').click();await page.locator('#tests-pane .test-row').first().waitFor();await expand('#tests-pane');await audit(theme+'/midterm/tests');
  for(const tab of ['request','console','database']){await page.locator('[data-tab="'+tab+'"]').click();if(tab==='request')await page.locator('#request-body').fill('{"name":"Example"}');await audit(theme+'/midterm/'+tab);}
  await page.locator('#midterm-read-requirements').click();await audit(theme+'/midterm/reader','#midterm-requirements-dialog');await page.locator('#midterm-requirements-close').click();
  await route('solutions','#answer-code');for(const file of await page.locator('#answer-file').evaluate(el=>[...el.options].map(o=>o.value))){await page.locator('#answer-file').selectOption(file);await audit(theme+'/midterm/solution/'+file);}
  await route('final-doc','#final-doc h1');await expand('#final-doc-panel');await audit(theme+'/final/worksheet');
  await route('final-lab','#final-code');
  for(const file of finalEditableFiles){await page.locator('#final-file').selectOption(file);await audit(theme+'/final/editor/'+file);}
  await page.locator('.final-template').evaluate(el=>el.open=true);for(const file of await page.locator('#final-template-file').evaluate(el=>[...el.options].map(o=>o.value))){await page.locator('#final-template-file').selectOption(file);await audit(theme+'/final/template/'+file);}
  await page.locator('#final-file').selectOption(F.service);const service=await page.locator('#final-code').inputValue();await shot(theme+'-final-code','.final-code-area');await page.locator('#final-code').fill('while(true){}\n'+service);await page.locator('#final-run').click();await audit(theme+'/final/readonly');await page.locator('#final-stop').click();await page.waitForFunction(()=>!document.querySelector('#final-run').disabled);await page.locator('#final-code').fill(service);
  await page.locator('#final-check').click();await page.waitForFunction(()=>document.querySelector('#final-results h2')?.textContent.includes('/31'));await expand('#final-results');await audit(theme+'/final/tests');
  for(const tab of ['api','console','data']){await page.locator('[data-final-result="'+tab+'"]').click();if(tab==='api')await page.locator('#final-api-body').fill('{"price":100,"stock":0}');await audit(theme+'/final/'+tab);}
  await page.locator('#final-read-requirements').click();await audit(theme+'/final/reader','#final-requirements-dialog');await page.locator('#final-requirements-close').click();
  await route('final-solutions','#final-answer-code');await page.locator('#final-answer-scope').selectOption('all');for(const file of finalEditableFiles){await page.locator('#final-answer-file').selectOption(file);await audit(theme+'/final/solution/'+file);}
  await route('history','#history-content');await expand('#history-content');await audit(theme+'/progress');
  for(const viewport of [{width:320,height:740},{width:390,height:844},{width:768,height:1024},{width:820,height:1180},{width:1024,height:1366},{width:1180,height:820},{width:1366,height:1024}]){
   await page.setViewportSize(viewport);
   for(const [view,ready] of [['home','#hub-start-reading'],['lessons','#reading-heading'],['theory','.exam-mode-switch'],['practice','#editor'],['final-lab','#final-code'],['final-doc','#final-doc h1'],['exam-doc','#exam-document h1'],['solutions','#answer-code'],['final-solutions','#final-answer-code'],['history','#history-content']]){
    await route(view,ready);await page.evaluate(()=>document.fonts.ready);await audit(theme+'/responsive/'+viewport.width+'/'+view);
    const issues=await page.evaluate(()=>{
     const visible=el=>el.checkVisibility()&&el.getBoundingClientRect().width>0;
     const controls=[...document.querySelectorAll('main button,main a.button,main select,main input:not([type="radio"]),.topbar button')].filter(visible).map(el=>({id:el.id||el.textContent.trim().slice(0,55),el,r:el.getBoundingClientRect()}));
     const problems=[];
     if(document.documentElement.scrollWidth>innerWidth+1)problems.push('Page overflows horizontally');
     for(const {id,r,el} of controls){if(r.x< -1||r.right>innerWidth+1)problems.push('Control outside screen: '+id);if(r.height<43.5)problems.push('Touch control too short: '+id+' '+r.height);}
     for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
      const a=controls[i],b=controls[j];if(a.el.contains(b.el)||b.el.contains(a.el))continue;
      if(Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left)>2&&Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top)>2)problems.push('Controls overlap: '+a.id+' / '+b.id);
     }
     return problems;
    });
    for(const issue of issues)layoutIssues.push({page:theme+'/'+viewport.width+'/'+view,issue});
    if(view==='lessons'){
     const rows=await page.locator('.reading-pagination>.button').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width};}));assert(Math.abs(rows[0].y-rows[1].y)<1);assert(Math.abs(rows[0].width-rows[1].width)<1);
     if((viewport.width===390||viewport.width===820)&&theme==='light')await shot('responsive-reading-'+viewport.width,'.reading-controls');
    }
   }
   await route('home','#hub-start-reading');
   if(viewport.width<=1100){
    await page.locator('#menu-toggle').click();assert(await page.locator('#menu-drawer').evaluate(el=>el.open));await audit(theme+'/responsive/'+viewport.width+'/drawer','#menu-drawer');
    assert.equal(await page.locator('#sidebar').evaluate(el=>getComputedStyle(el).backgroundColor),theme==='light'?'rgb(246, 249, 254)':'rgb(16, 27, 45)');
    if((viewport.width===390||viewport.width===1024)&&theme==='light')await shot('responsive-menu-'+viewport.width,'#menu-drawer');
    await page.locator('[data-view="final-lab"]').click();assert.equal(await page.locator('#menu-drawer').evaluate(el=>el.open),false);
   }
  }
  await page.setViewportSize({width:1920,height:1080});

 }
 const unique=new Map();for(const report of reports)for(const issue of report.issues){const key=JSON.stringify([report.label.split('/')[0],issue.element,issue.class,issue.foreground,issue.background,issue.disabled]);if(!unique.has(key))unique.set(key,{page:report.label,...issue});}
 console.log('RESPONSIVE_AUDIT '+JSON.stringify({viewports:[320,390,768,820,1024,1180,1366],issues:layoutIssues}));assert.deepEqual(layoutIssues,[],'Responsive layout issues: '+JSON.stringify(layoutIssues));
 console.log('CONTRAST_AUDIT '+JSON.stringify({states:reports.length,textChecks:reports.reduce((n,r)=>n+r.checked,0),issues:[...unique.values()]}));assert.equal(errors.length,0,errors.join('\n'));assert.equal(unique.size,0,'Unreadable text remains: '+JSON.stringify([...unique.values()].slice(0,30)));console.log('PASS contrast: every reading topic, both practical editors, solutions, worksheets, API fields, readonly/disabled states, theory and mobile in light/dark themes');
}finally{console.log('CONTRAST_PARTIAL '+JSON.stringify({states:reports.length,issues:reports.flatMap(r=>r.issues.map(i=>({page:r.label,...i}))).slice(0,50)}));await browser?.close();await new Promise(resolve=>server.close(resolve));}
