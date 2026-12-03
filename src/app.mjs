import {starterFiles,solutionFiles,debugFiles,taskContent,fileDescriptions,STUDENT_ID,normalizeProjectFiles} from './content/projects.mjs';
import {examFiles} from './content/exam-starter.mjs';
import {setupExamReader} from './exam-reader.mjs';
import {setupTheoryExam} from './theory-exam.mjs';
import {setupLessons} from './lessons.mjs';
import {setupLearningHub, progressMarkup} from './learning-hub.mjs';
import {groups} from './engine/grader.mjs';
import {zipFiles,readZip} from './zip.mjs';
import {reviewCards} from './review.mjs';
import {setupNavigation} from './navigation.mjs';
import {setupTheme} from './theme.mjs';

const $=selector=>document.querySelector(selector),$$=selector=>[...document.querySelectorAll(selector)];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=value=>typeof value==='string'?value:JSON.stringify(value,null,2);
const KEY='int161-backend-lab-v1';
const bases={guided:starterFiles,exam:examFiles,debug:debugFiles};
const names={guided:'ฝึกทีละข้อ',exam:'จำลองสอบ',debug:'ฝึกแก้บั๊ก'};
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}
const saved=load();
let state={mode:['guided','exam','debug'].includes(saved?.mode)?saved.mode:'guided',task:taskContent[saved?.task]?saved.task:'identity',projects:{},history:Array.isArray(saved?.history)?saved.history.slice(0,30):[],progress:saved?.progress||{},examEnd:Number(saved?.examEnd)||null,examRemaining:Number.isFinite(saved?.examRemaining)?saved.examRemaining:7200};
for(const mode of Object.keys(bases))state.projects[mode]=saved?.projects?.[mode]&&typeof saved.projects[mode]==='object'?normalizeProjectFiles(saved.projects[mode]):{...bases[mode]};
let currentFile='src/app.js',view='practice',tab='tests',busy=false,worker=null,booted=false,serial=0,pending=new Map(),logs=[],results=[],lastSummary=null,dirty=true,hints={},saveTimeout,toastTimeout,dialogCleanup;
const editor=$('#editor');
function toast(text){$('#toast').textContent=text;$('#toast').classList.remove('hidden');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').classList.add('hidden'),4200);}
function persist(){
  clearTimeout(saveTimeout);
  try{localStorage.setItem(KEY,JSON.stringify(state));$('#save-state').textContent='บันทึกอัตโนมัติในเครื่อง';}
  catch{$('#save-state').textContent='บันทึกไม่สำเร็จ กรุณาส่งออก';toast('พื้นที่บันทึกเต็ม กรุณาส่งออก ZIP เก็บงานก่อนปิดเว็บ');}
}
function saveEditor(){if(state.projects[state.mode][currentFile]!==editor.value){state.projects[state.mode][currentFile]=editor.value;dirty=true;}}
function updateLines(){const count=editor.value.split('\n').length;$('#line-numbers').textContent=Array.from({length:count},(_,i)=>i+1).join('\n');updateCursor();}
function updateCursor(){const text=editor.value.slice(0,editor.selectionStart),lines=text.split('\n');$('#cursor-position').textContent=`Ln ${lines.length}, Col ${lines.at(-1).length+1}`;}
editor.addEventListener('input',()=>{saveEditor();updateLines();$('#save-state').textContent='กำลังบันทึก…';clearTimeout(saveTimeout);saveTimeout=setTimeout(persist,350);});
editor.addEventListener('scroll',()=>{$('#line-numbers').scrollTop=editor.scrollTop;});
editor.addEventListener('keyup',updateCursor);editor.addEventListener('click',updateCursor);
editor.addEventListener('keydown',event=>{
  if(event.key==='Tab'){event.preventDefault();const {selectionStart:start,selectionEnd:end}=editor;editor.setRangeText('  ',start,end,'end');editor.dispatchEvent(new Event('input'));}
  if(event.key==='Enter'&&!event.ctrlKey&&!event.metaKey){const start=editor.selectionStart,indent=editor.value.slice(0,start).split('\n').at(-1).match(/^\s*/)[0];if(indent){event.preventDefault();editor.setRangeText('\n'+indent,start,editor.selectionEnd,'end');editor.dispatchEvent(new Event('input'));}}
});
document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key==='s'){event.preventDefault();saveEditor();persist();toast('บันทึกโค้ดแล้ว');}if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();if(!busy)runCode();}});
window.addEventListener('beforeunload',()=>{saveEditor();persist();});

function openFile(path,save=true){if(save)saveEditor();if(!(path in state.projects[state.mode]))return;currentFile=path;editor.value=state.projects[state.mode][path];$('#current-file').textContent=path;$('#file-purpose').textContent=fileDescriptions[path]||'ไฟล์ JavaScript ของโปรเจกต์';updateLines();renderFiles();}
function renderFiles(){
  const files=Object.keys(state.projects[state.mode]).filter(p=>p.endsWith('.js'));
  const picker = $('#file-select');
  picker.replaceChildren(...files.map(path => new Option(path.replace('src/', ''), path)));
  picker.value = currentFile;
  picker.onchange = () => openFile(picker.value);
  $('#file-tree').innerHTML='<div class="tree-label">EXPLORER</div>'+files.map(path=>`<button title="${esc(path)}" class="${path===currentFile?'active':''}" data-file="${esc(path)}"><span>${esc(path.replace('src/',''))}</span></button>`).join('');
  $$('#file-tree [data-file]').forEach(b=>b.onclick=()=>openFile(b.dataset.file));
}
function renderNav(){
  const progress=state.progress[state.mode]||{};
  $('#task-nav').innerHTML=groups.map((g,i)=>`<button class="task-nav-item ${g.id===state.task?'active':''} ${progress[g.id]?'done':''}" data-task="${g.id}"><span class="task-number">${progress[g.id]?'✓':i+1}</span>${esc(g.label)}</button>`).join('');
  $$('#task-nav button').forEach(b=>b.onclick=()=>selectTask(b.dataset.task));
}
function selectTask(task){saveEditor();state.task=task;showView('practice');renderProblem();renderNav();openFile(taskContent[task].files[0]);persist();}
function renderProblem(){
  const task=taskContent[state.task],index=groups.findIndex(g=>g.id===state.task),hintLevel=hints[state.mode+state.task]||0;
  $('#task-position').textContent=`ข้อ ${index+1} / 6`;
  $('#problem-content').innerHTML=`<div class="task-meta"><span class="task-category">${state.mode==='debug'?'BUG FIXING':'BACKEND FUNDAMENTALS'}</span><span>◷ ${esc(task.time)}</span></div><h2>${esc(task.title)}</h2><p class="problem-intro">${esc(task.intro)}</p><div class="endpoint"><span class="http-method">${task.method}</span><code>${esc(task.endpoint)}</code></div><div class="requirements-title">สิ่งที่ต้องทำให้ได้</div><ul class="requirements">${task.requirements.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><div class="separator"></div><div class="requirements-title">ไฟล์ที่เกี่ยวข้อง</div><div class="related-files">${task.files.map(p=>`<button title="${esc(p)}" data-related="${esc(p)}">${esc(p.split('/').at(-1))}</button>`).join('')}</div>${state.mode!=='exam'?`<div class="hint-actions"><button id="hint" class="hint-button">◉ ขอคำใบ้ ${hintLevel}/3</button><button id="solution" class="solution-button">ดูเฉลย</button></div>${hintLevel?`<div class="hint-box">${task.hints.slice(0,hintLevel).map((h,i)=>`<p>${i+1}. ${esc(h)}</p>`).join('')}</div>`:''}`:'<div class="hint-box">โหมดสอบซ่อนคำใบ้ ใช้เวลาที่มีลองทำด้วยตัวเองก่อน</div>'}<div class="task-navigation">${index?'<button id="prev-task">ข้อก่อนหน้า</button>':''}${index<5?'<button id="next-task">ข้อต่อไป</button>':''}</div>`;
  $$('[data-related]').forEach(b=>b.onclick=()=>openFile(b.dataset.related));
  if($('#hint'))$('#hint').onclick=()=>{hints[state.mode+state.task]=Math.min(3,hintLevel+1);renderProblem();};
  if($('#solution'))$('#solution').onclick=showSolution;
  if($('#prev-task'))$('#prev-task').onclick=()=>selectTask(groups[index-1].id);
  if($('#next-task'))$('#next-task').onclick=()=>selectTask(groups[index+1].id);
}
function renderMode(){
  $$('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===state.mode));
  const descriptions={guided:'เริ่มทีละ Endpoint · มีคำใบ้ 3 ระดับ · เก็บความคืบหน้าแยกแต่ละโหมด',exam:'โครงไฟล์จากชุดมิดเทอม · อ่านใบงานจากเมนูอ่านโจทย์และข้อกำหนด · ถ้าเคยทำโหมดนี้แล้ว เลือกเริ่มชุดนี้ใหม่เพื่อใช้ไฟล์ตั้งต้นฉบับนี้',debug:'โค้ดชุดนี้มีบั๊กที่จำลองจากงานเดิม ลองรันเทส อ่านผล แล้วไล่แก้ทีละจุด'};
  $('#mode-note').textContent=descriptions[state.mode];
  $('#check').textContent=state.mode==='exam'?'✓ ตรวจทุกข้อ':'✓ ตรวจข้อนี้';
  renderNav();renderProblem();
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{if(busy)return;saveEditor();state.mode=b.dataset.mode;stopRuntime();results=[];lastSummary=null;renderMode();openFile(currentFile in state.projects[state.mode]?currentFile:'src/app.js',false);renderTests();persist();});
$$('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));
function showView(next, updateHash = true) {
  const views = ['home','practice','history','review','exam-doc','solutions','theory','lessons'];
  if (!views.includes(next)) next = 'home';
  view = next;
  for (const target of views) $('#' + target + '-view').classList.toggle('hidden', target !== next);
  $$('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === next));
  $('#practice-shortcuts').hidden = next !== 'practice';
  if (next === 'history') renderHistory();
  if (next === 'home') renderHome();
  if (updateHash && location.hash !== '#' + next) window.history.pushState(null, '', '#' + next);
}
function renderHome() {
  learningHub.render({reading:reading.progress(), theory:theoryExam.progress(), practical:state.history.find(item=>item.group==='all' && item.suite==='original')});
}

function selectTab(next){tab=next;$$('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===next));for(const t of ['tests','request','console','database'])$('#'+t+'-pane').classList.toggle('hidden',t!==next);if(next==='database'&&booted)refreshDatabase();}
$$('[data-tab]').forEach(b=>b.onclick=()=>selectTab(b.dataset.tab));

function setBusy(value){busy=value;$$('#run,#check,#check-all,#send-request,#reset,#suite,#export,[data-mode]').forEach(b=>b.disabled=value);$('#runtime-state').classList.toggle('running-pulse',value);}
function stopRuntime(){worker?.terminate();worker=null;booted=false;dirty=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('หยุดการทำงานแล้ว'));}pending.clear();$('#runtime-state').innerHTML='<span class="runtime-dot"></span>Browser practice';}
function createWorker(){
  worker=new Worker(new URL('./engine/worker.mjs',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{
    if(data.event==='log'){logs.push(data.text);renderLogs();return;}
    if(data.event==='result'){results.push(data.result);renderTests();return;}
    const p=pending.get(data.id);if(!p)return;clearTimeout(p.timer);pending.delete(data.id);if(data.ok)p.resolve(data.result);else p.reject(Object.assign(new Error(data.error.message),{stack:data.error.stack}));
  };
  worker.onerror=event=>{const error=new Error(event.message||'โหลด Worker ไม่สำเร็จ กรุณาเปิดเว็บผ่าน HTTP/HTTPS');for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}pending.clear();worker?.terminate();worker=null;booted=false;};
}
function call(action,args={}){return new Promise((resolve,reject)=>{const id=++serial;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('โค้ดใช้เวลานานเกิน 12 วินาที ตรวจว่ามี loop ที่ไม่จบหรือไม่'));stopRuntime();},12000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,action,...args});});}
async function boot(){saveEditor();if(booted&&!dirty)return;stopRuntime();logs=[];renderLogs();createWorker();await call('boot',{files:state.projects[state.mode]});booted=true;dirty=false;$('#runtime-state').innerHTML='<span class="runtime-dot"></span>รันแล้ว · ข้อมูลฝึกพร้อม';}
async function runCode(){setBusy(true);selectTab('console');try{await boot();toast('รันแล้ว ลองเรียก API หรือตรวจเทสได้เลย');}catch(error){reportError(error);}finally{setBusy(false);}}
function reportError(error){logs.push('ERROR: '+error.message);renderLogs();selectTab('console');toast(error.message);}
function renderLogs(){$('#console-output').textContent=logs.length?logs.join('\n'):'Console พร้อมแสดงผลเมื่อรันโค้ด';$('#log-count').textContent=logs.length;}
async function checkTests(group){
  if(busy)return;setBusy(true);selectTab('tests');results=[];lastSummary=null;renderTests(true);
  try{
    await boot();const suite=$('#suite').value;
    lastSummary=await call('grade',{options:{suite,group,studentId:STUDENT_ID}});
    const summary=lastSummary;
    const done={...(state.progress[state.mode]||{})};
    for(const g of groups){const matching=summary.results.filter(r=>r.group===g.id);if(matching.length)done[g.id]=matching.every(r=>r.passed);}
    state.progress[state.mode]=done;
    const entry={time:Date.now(),mode:state.mode,suite,group,passed:summary.passed,total:summary.total,score:summary.score,maxScore:summary.maxScore};
    state.history.unshift(entry);state.history=state.history.slice(0,30);persist();renderNav();renderTests();updateOverview();
    toast(summary.passed===summary.total?'ผ่านทุกเทสในชุดที่เลือกแล้ว!':`ผ่าน ${summary.passed}/${summary.total} เทส ลองเปิดดูรายละเอียดข้อที่ยังไม่ผ่าน`);
  }catch(error){reportError(error);$('#tests-pane').innerHTML=`<div class="empty-state"><strong>ยังตรวจคำตอบไม่ได้</strong><p>${esc(error.message)}</p><p>แก้ปัญหาการรันก่อน แล้วกดตรวจอีกครั้ง</p></div>`;}
  finally{setBusy(false);}
}
$('#run').onclick=runCode;
$('#check').onclick=()=>checkTests(state.mode==='exam'?'all':state.task);
$('#check-all').onclick=()=>checkTests('all');
function renderTests(loading=false){
  $('#test-count').textContent=results.length;
  if(!results.length){$('#tests-pane').innerHTML=`<div class="empty-state"><span class="empty-icon">${loading?'…':'✓'}</span><strong>${loading?'กำลังรันโค้ดและตรวจ Request…':'เขียนโค้ด แล้วลองตรวจข้อแรก'}</strong><p>${loading?'เทสจะตรวจจาก Response ที่ได้จากโค้ดของคุณ':'เลือกเกณฑ์ตัวตรวจมิดเทอมเดิม หรือชุดตรวจครบตามข้อกำหนดได้'}</p></div>`;return;}
  const passed=results.filter(r=>r.passed).length,max=results.reduce((n,r)=>n+r.points,0),score=results.reduce((n,r)=>n+(r.passed?r.points:0),0);
  $('#tests-pane').innerHTML=`<div class="test-summary"><span class="score-badge">${passed} / ${results.length}</span><span>เทสที่ผ่าน${max?` · ${score}/${max} คะแนน`:''}</span><span class="summary-note">${results[0].suite==='original'?'เกณฑ์ตัวตรวจเดิม · ทั้งชุดรวม 110 คะแนน คิดเต็ม 100':'เกณฑ์ตามข้อกำหนด · แสดงแยกจากคะแนนตัวตรวจเดิม'}</span></div>`+results.map((r,i)=>`<details class="test-row ${r.status}"><summary><span class="test-status">${r.passed?'✓':r.status==='blocked'?'!':'×'}</span><span class="test-name">${esc(r.name)}</span><span class="test-points">${r.points?(r.passed?r.points:0)+'/'+r.points:r.passed?'ผ่าน':r.status==='blocked'?'ติดขั้นก่อน':'ยังไม่ผ่าน'}</span></summary><div class="test-details">${r.passed?'<p>ผลการทดสอบตรงตามเกณฑ์ของเคสนี้</p>':`<p>${esc(r.message)}</p>${r.expected!==undefined?`<div class="diagnostic"><div>คาดหวัง<pre>${esc(pretty(r.expected))}</pre></div><div>ได้จริง<pre>${esc(pretty(r.actual)??'undefined')}</pre></div></div>`:''}${state.mode!=='exam'?`<p>คำใบ้: ${esc(r.hint)}</p><button data-error-file="${esc(r.file)}">เปิด ${esc(r.file.split('/').at(-1))}</button>`:''}`}${r.request?`<pre>${esc(r.request.method+' '+r.request.url)}${r.response?'\nHTTP '+r.response.status+'\n'+esc(r.response.text.slice(0,5000)):''}</pre>`:''}</div></details>`).join('');
  $$('[data-error-file]').forEach(b=>b.onclick=()=>{openFile(b.dataset.errorFile);$('#workspace').scrollIntoView({behavior:'smooth'});});
}
function updateOverview(){const recent=state.history.find(r=>r.suite==='original'&&r.group==='all');$('#overview-passed').textContent=`${recent?.passed||0} / 11`;}

$('#send-request').onclick=async()=>{
  if(busy)return;const method=$('#request-method').value,url=$('#request-url').value.trim();
  if(!url.startsWith('/api/')){toast('ใช้ path ที่เริ่มด้วย /api/68130500000/');return;}
  let body;try{if(!['GET','DELETE'].includes(method)&&$('#request-body').value.trim())body=JSON.parse($('#request-body').value);}catch{toast('Request Body ไม่ใช่ JSON ที่ถูกต้อง');return;}
  setBusy(true);try{await boot();const r=await call('request',{request:{method,url,body,headers:{'content-type':'application/json'}}});$('#response-status').textContent='HTTP '+r.status;try{$('#response-body').textContent=JSON.stringify(JSON.parse(r.text),null,2);}catch{$('#response-body').textContent=r.text||'(ไม่มี Response Body)';}selectTab('request');}catch(error){reportError(error);}finally{setBusy(false);}
};
$('#request-body').value=JSON.stringify({country_code:'T99',name:'My Practice Country',continent:'Asia',region:'Southeast Asia',surface_area:50000,population:1500000,head_of_state:'Practice Governor'},null,2);
async function refreshDatabase(){if(busy)return;try{if(!booted){$('#database-content').textContent='กดรันโค้ดก่อนดูข้อมูลฝึก';return;}const data=await call('snapshot');$('#database-content').innerHTML=`<table><thead><tr><th>ID</th><th>Code</th><th>Country</th><th>Continent</th><th>Population</th><th>Cities</th></tr></thead><tbody>${data.countries.map(c=>`<tr><td>${c.id}</td><td>${esc(c.country_code)}</td><td>${esc(c.name)}</td><td>${esc(c.continent)}</td><td>${Number(c.population).toLocaleString('en-US')}</td><td>${data.cities.filter(city=>city.country_id===c.id).length}</td></tr>`).join('')}</tbody></table>`;}catch(error){toast(error.message);}}
$('#refresh-db').onclick=refreshDatabase;

function modal(title,content,actions=[]){dialogCleanup?.();$('#dialog-title').textContent=title;$('#dialog-content').innerHTML=content;$('#dialog-actions').replaceChildren();for(const a of actions){const b=document.createElement('button');b.className='button '+(a.primary?'primary':'secondary');b.textContent=a.label;b.onclick=()=>{if(a.close!==false)$('#dialog').close();a.action?.();};$('#dialog-actions').append(b);}if(!$('#dialog').open)$('#dialog').showModal();}
$('#dialog-close').onclick=()=>$('#dialog').close();$('#dialog').addEventListener('click',event=>{if(event.target===$('#dialog')){const r=$('#dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('#dialog').close();}});
function showSolution(){
  const files=taskContent[state.task].files;
  modal('เฉลยอ้างอิง — '+taskContent[state.task].title,`<p>ลองอ่านแล้วกลับไปเขียนเองก่อน คุณสามารถเลือกดูทีละไฟล์ด้านล่างได้ การเปิดดูยังไม่เปลี่ยนโค้ดของคุณ</p><select id="solution-file" aria-label="ไฟล์เฉลย">${files.map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select><pre id="solution-code">${esc(solutionFiles[files[0]])}</pre>`,[{label:'กลับไปลองเอง'},{label:'ใช้เฉลยไฟล์ที่ดูอยู่',primary:true,action:()=>{const path=$('#solution-file').value;saveEditor();state.projects[state.mode][path]=solutionFiles[path];dirty=true;openFile(path,false);persist();toast('แทนเฉพาะไฟล์ที่เลือกแล้ว ไฟล์อื่นยังเป็นโค้ดของคุณ');}}]);
  $('#solution-file').onchange=()=>$('#solution-code').textContent=solutionFiles[$('#solution-file').value];
}
$('#reset').onclick=()=>modal('เริ่มชุด '+names[state.mode]+' ใหม่?',`<p>โค้ดในโหมดนี้จะกลับเป็นไฟล์เริ่มต้น ส่วนโหมดอื่นและประวัติยังอยู่ หากต้องการเก็บโค้ดปัจจุบัน ให้ส่งออก ZIP ก่อน</p>`,[{label:'ยกเลิก'},{label:'เริ่มใหม่',primary:true,action:()=>{stopRuntime();state.projects[state.mode]={...bases[state.mode]};state.progress[state.mode]={};editor.value=state.projects[state.mode][currentFile]||'';openFile(currentFile);results=[];lastSummary=null;renderTests();renderNav();persist();toast('เริ่มโหมดนี้ใหม่แล้ว');}}]);
function help() {
  const menu = $('#menu-drawer');
  if (menu.open) menu.close();
  modal('วิธีใช้เว็บฝึก INT161', `
    <div class="usage-guide">
      <section>
        <h3>อ่านเนื้อหาก่อนฝึก</h3><p>เปิดเมนู <strong>“อ่านเนื้อหาแยกบท”</strong> เลือกบท แล้วเลือกเรื่องจากช่อง “เลือกเรื่องในบทนี้” แต่ละเรื่องมีคำอธิบาย ตัวอย่างโค้ดและจุดที่ควรจำ เว็บจะจำเรื่องที่อ่านล่าสุดไว้ให้ ใช้ช่องค้นหาเพื่อหาแนวคิดข้ามบท และกด “ทำเครื่องหมายว่าอ่านแล้ว” เพื่อเก็บความคืบหน้า ตัวอย่างประกอบแสดงทันที ส่วนคำตอบเช็กความเข้าใจและแหล่งอ้างอิงกดเปิดอ่านได้</p><p>บทเรียนใหม่เชื่อมเรื่อง 1–9 กับเนื้อหาเดิม แยก MySQL, Error Handling และ DTO เป็นบทเฉพาะ พร้อม HTTP/REST และ SQL Pagination แพทเทิร์นมิดเทอมอยู่ท้ายสุด เลือกอ่านตามบทหรือกดเรื่องก่อนหน้า/ถัดไปได้</p>
        <h3>เริ่มฝึกเขียนโค้ด</h3>
        <ol>
          <li><strong>เลือก “ฝึกทีละข้อ”</strong><p>เหมาะสำหรับเริ่มต้น มีคำใบ้ช่วย ถ้าต้องการลองเหมือนวันสอบให้เลือก “จำลองสอบ”</p></li>
          <li><strong>อ่านเมนู “อ่านโจทย์และข้อกำหนด”</strong><p>ดูว่าต้องสร้าง API อะไร รับค่าแบบไหน และต้องส่งคำตอบกลับเป็น JSON แบบใด</p></li>
          <li><strong>เปิด “เขียนโค้ดและตรวจเทส” แล้วเลือกไฟล์</strong><p>กดชื่อไฟล์ใต้โจทย์ หรือใช้ช่อง “เปลี่ยนไฟล์” เหนือช่องเขียนโค้ด จากนั้นแก้โค้ดในช่องด้านขวา</p></li>
          <li><strong>กด “รันโค้ด” แล้ว “ตรวจข้อนี้”</strong><p>ดูผลในแท็บ “ผลตรวจ” ถ้ายังไม่ผ่าน ให้กดแถวนั้นเพื่อดูสิ่งที่คาดหวัง ผลที่ได้จริง และคำใบ้ ถ้ารันไม่ได้ให้อ่านแท็บ Console</p></li>
          <li><strong>แก้แล้วตรวจอีกครั้ง</strong><p>เมื่อต้องการตรวจทั้งชุด กด “ตรวจทุกข้อ” หากอยากดูวิธีทำ เปิดเมนู “เฉลยปฏิบัติ” ได้เลย</p></li>
        </ol>
      </section>
      <section>
        <h3>ทำทฤษฎี 60 ข้อ</h3>
        <ol>
          <li>เปิดเมนู <strong>“ทำข้อสอบ 60 ข้อ” ในหมวดข้อสอบทฤษฎี</strong> แล้วเลือกคำตอบข้อละ 1 ตัวเลือก</li>
          <li>กดหมายเลขข้อเพื่อข้ามไปข้อที่ต้องการ ปุ่ม <strong>TH / ENG</strong> ใช้เปลี่ยนภาษาโดยคำตอบยังอยู่</li>
          <li>เลือกคำตอบแล้วกด <strong>“ตรวจข้อนี้และดูเฉลย”</strong> เพื่อดูผลและเหตุผลทันที แล้วค่อยกด “ข้อต่อไป” คะแนนคิดเฉพาะข้อที่กดตรวจแล้ว คำตอบที่ตรวจแล้วจะล็อกไว้ ถ้าอยากลองตอบใหม่ให้กด “เริ่มทำใหม่”</li><li>ช่อง <strong>“เลือกบท”</strong> แบ่ง 8 หมวดรวม 60 ข้อ ปุ่ม “ทบทวนข้อที่ผิด” กรองเฉพาะข้อที่ตรวจแล้วและตอบผิด ส่วน “อ่านบทที่เกี่ยวข้อง” พากลับไปบทเรียนของข้อนั้น</li>
        </ol><p>ชุดนี้เป็นแนวข้อสอบที่เรียบเรียงจากเนื้อหาและรูปแบบตัวอย่าง ไม่ใช่ข้อสอบจริง เมื่อปรับชุดคำถาม ระบบจะเทียบคำถาม ตัวเลือก และเฉลย แล้วเก็บคำตอบเก่าไว้เฉพาะข้อที่ยังตรงกัน เพื่อให้คะแนนถูกต้อง ค่าภาษา โค้ดปฏิบัติ และความคืบหน้าการอ่านยังใช้ต่อได้</p>
      </section>
      <section>
        <h3>ปุ่มที่อาจต้องใช้</h3>
        <dl>
          <dt>โหมดมืด / โหมดสว่าง</dt><dd>กดปุ่มรูปดวงจันทร์/ดวงอาทิตย์บนแถบด้านบนเพื่อสลับ Dark/Light ปุ่มบอกโหมดที่จะเปลี่ยนไป ครั้งแรกใช้ธีมตามเครื่อง แล้วจำค่าที่เลือกในเบราว์เซอร์นี้ ครอบคลุมทุกหน้าและหน้าวิธีใช้</dd>
          <dt>ซ่อนเมนู / เปิดเมนู</dt><dd>ยุบแถบซ้ายเพื่อเพิ่มพื้นที่เขียนโค้ด แล้วเปิดกลับได้จากมุมซ้ายบน</dd>
          <dt>ลองเรียก API</dt><dd>เลือก Method เช่น GET ใส่ URL แล้วกด “ส่ง Request” เพื่อดูผลจากโค้ดที่เขียน</dd>
          <dt>ตรวจตามข้อกำหนด</dt><dd>เลือกชุดตรวจนี้เพื่อตรวจรายละเอียดตามใบงานเพิ่มเติมจากตัวตรวจมิดเทอมเดิม</dd>
          <dt>ส่งออกโปรเจกต์</dt><dd>ดาวน์โหลด ZIP เพื่อเก็บงานหรือเปิดใน VS Code อ่านวิธีรันในเครื่องจาก RUN-LOCALLY.md ใน ZIP</dd>
          <dt>เริ่มชุดนี้ใหม่ / เริ่มทำใหม่</dt><dd>เริ่มใหม่ในโหมดที่เลือก มีข้อความถามก่อนล้างงาน ควรส่งออกงานที่ต้องการเก็บไว้ก่อน</dd>
        </dl>
      </section>
      <p class="usage-note"><strong>งานบันทึกอัตโนมัติในเบราว์เซอร์นี้</strong> ถ้าเปลี่ยนเครื่องหรือเบราว์เซอร์ ให้ส่งออก ZIP เก็บไว้ และนำเข้าจากปุ่มด้านล่าง</p>
      <details class="usage-details"><summary>ข้อมูลเพิ่มเติมสำหรับการรันโค้ด</summary><p>เว็บใช้รหัสฝึก <code>68130500000</code> และฐานข้อมูลจำลอง ทุกครั้งที่กดตรวจจะคืนข้อมูลฝึกเป็น 25 ประเทศและ 83 เมืองก่อนเริ่มตรวจ ส่วนการลองเรียก API ต่อกันจะใช้ข้อมูลในรอบที่กำลังรัน</p><p>ภาคปฏิบัติยังยึด Prefix, DTO, การตรวจชื่อ/รหัสซ้ำ, PUT และ Error Envelope ตามใบงาน Countries &amp; Cities ส่วน Week 8–9 นำมาเฉพาะหลักที่ใช้ร่วมกัน ไม่เพิ่ม Spring Boot/JPA หรือเปลี่ยนเกณฑ์ตรวจของมิดเทอม</p><p>ชุดเว็บรองรับ Express/MySQL2 adapter และ SQL พื้นฐานในโจทย์ หากต้องการทดสอบกับ Node.js และ MySQL จริง ให้ส่งออก ZIP แล้วทำตาม RUN-LOCALLY.md</p></details><p><a href="./docs/CONTENT_GUIDE.md" download>ดาวน์โหลดขอบเขตเนื้อหาและแหล่งอ้างอิง .md</a></p>
    </div>
  `, [
    {label:'นำเข้า ZIP โปรเจกต์', action:importProject},
    {label:'ไปทำทฤษฎี', action:()=>showView('theory')},
    {label:'เริ่มฝึกเขียนโค้ด', primary:true, action:()=>showView('practice')}
  ]);
}
$('#help').onclick = help;
$('#help-top').onclick = help;
$('#runtime-help').onclick = help;

function updateTimer(){
  const remaining=state.examEnd?Math.max(0,Math.ceil((state.examEnd-Date.now())/1000)):state.examRemaining;
  $('#timer').textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');$('#timer').classList.toggle('timer-expired',remaining===0);$('#timer-toggle').textContent=state.examEnd?'พักเวลา':remaining===0?'เริ่มเวลาใหม่':'เริ่มจับเวลา';$('#timer-label').textContent=state.examEnd?'กำลังจับเวลา':'เวลาจำลองสอบ';
  if(state.examEnd&&remaining===0){state.examEnd=null;state.examRemaining=0;persist();toast('ครบเวลา 120 นาทีแล้ว โค้ดยังอยู่ ลองตรวจผลของคุณได้เลย');}
}
$('#timer-toggle').onclick=()=>{if(state.examEnd){state.examRemaining=Math.max(0,Math.ceil((state.examEnd-Date.now())/1000));state.examEnd=null;}else{if(!state.examRemaining)state.examRemaining=7200;state.examEnd=Date.now()+state.examRemaining*1000;}persist();updateTimer();};
setInterval(updateTimer,1000);
function renderHistory() {
  const read = reading.progress();
  const theory = theoryExam.progress();
  const recent = state.history.length ? '<h3>ผลตรวจปฏิบัติล่าสุด</h3><div class="history-list">'+state.history.map(r=>`<div class="history-item"><span class="test-status">${r.passed===r.total?'✓':'◷'}</span><div><strong>${esc(names[r.mode])} · ${r.group==='all'?'ตรวจทุกข้อ':esc(taskContent[r.group]?.title||r.group)}</strong><div class="history-meta">${new Date(r.time).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})} · ${r.suite==='original'?'เกณฑ์มิดเทอมเดิม':'เกณฑ์ตามข้อกำหนด'}</div></div><span class="history-score">${r.passed}/${r.total}</span></div>`).join('')+'</div>' : '<p class="muted">ยังไม่มีผลตรวจปฏิบัติ เริ่มฝึกแล้วกดตรวจเพื่อเก็บผลได้เลย</p>';
  $('#history-content').innerHTML = progressMarkup(read,theory) + '<p class="local-results-note">อ่านล่าสุด · '+esc(read.last)+'</p><div class="hub-links"><button id="progress-reading" class="button secondary">อ่านต่อ</button><button id="progress-theory" class="button secondary">ทำทฤษฎีต่อ</button></div>' + recent;
  $('#progress-reading').onclick=()=>showView('lessons');
  $('#progress-theory').onclick=()=>showView('theory');
}
$('#clear-history').onclick=()=>modal('ล้างประวัติตรวจปฏิบัติในเครื่องนี้?',`<p>ล้างเฉพาะประวัติผลตรวจ โค้ดที่เขียนไว้ยังอยู่</p>`,[{label:'ยกเลิก'},{label:'ล้างประวัติ',primary:true,action:()=>{state.history=[];persist();renderHistory();updateOverview();}}]);
$('#review-content').innerHTML='<div class="review-grid">'+reviewCards.map(c=>`<article class="review-card"><div class="review-label">${esc(c.tag)}</div><h3>${esc(c.title)}</h3>${c.body}<button class="text-button" data-review-chapter="${c.chapter}">อ่านบทเต็ม</button></article>`).join('')+'</div>';

$$('[data-review-chapter]').forEach(button => button.onclick = () => { showView('lessons'); reading.openChapter(button.dataset.reviewChapter); });

function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('#export').onclick=async()=>{
  saveEditor();persist();setBusy(true);
  try{
    const files={...state.projects[state.mode]};
    for(const path of ['database/init.sql','practice/package.json','practice/package-lock.json','practice/compose.yaml','practice/.env.example','practice/README.md','practice/tests/test-runner.mjs','practice/tests/midterm-original.mjs','src/engine/grader.mjs','docs/MIDTERM_EXAM.md']){
      const r=await fetch(new URL('../'+path,import.meta.url));if(!r.ok)throw new Error('โหลดไฟล์สำหรับส่งออกไม่สำเร็จ: '+path);
      const name=path==='practice/README.md'?'RUN-LOCALLY.md':path==='docs/MIDTERM_EXAM.md'?'README.md':path.startsWith('practice/')?path.slice(9):path==='src/engine/grader.mjs'?'tests/grader.mjs':path;files[name]=await r.text();
    }
    files['lab-workspace.json']=JSON.stringify({version:1,mode:state.mode,files:state.projects[state.mode]},null,2);
    download(zipFiles(files),`int161-${state.mode}-${new Date().toISOString().slice(0,10)}.zip`);toast('ส่งออกโปรเจกต์พร้อมตัวตรวจและฐานข้อมูลแล้ว');
  }catch(error){toast(error.message);}finally{setBusy(false);}
};
function importProject(){
  const input=document.createElement('input');input.type='file';input.accept='.zip,.json';
  input.onchange=async()=>{const file=input.files?.[0];if(!file)return;if(file.size>6_000_000){toast('ไฟล์ต้องไม่เกิน 6 MB');return;}
    try{const raw=file.name.endsWith('.json')?JSON.parse(await file.text()):await readZip(await file.arrayBuffer());let files;
      if(raw.files)files=raw.files;
      else if(raw['lab-workspace.json'])files=JSON.parse(raw['lab-workspace.json']).files;
      else{files={};for(const [path,content]of Object.entries(raw)){const start=path.indexOf('src/');if(start>=0&&path.endsWith('.js'))files[path.slice(start)]=content;}}
      files = normalizeProjectFiles(files || {});
      if(typeof files['src/app.js']!=='string')throw new Error('ต้องมีไฟล์ src/app.js ในโปรเจกต์');
      for(const [path,content]of Object.entries(files))if((!path.startsWith('src/') && path!=='student.json')||path.includes('..')||typeof content!=='string'||content.length>200000)throw new Error('โครงสร้างไฟล์ที่นำเข้าไม่ถูกต้อง');
      modal('นำเข้าโปรเจกต์ในโหมดนี้?',`<p>จะนำเข้า ${Object.keys(files).length} ไฟล์แทนโค้ดในโหมด ${esc(names[state.mode])} เทสใช้รหัสฝึก 68130500000 หากโปรเจกต์ใช้รหัสอื่นต้องแก้ prefix ให้ตรง</p>`,[{label:'ยกเลิก'},{label:'นำเข้า',primary:true,action:()=>{stopRuntime();state.projects[state.mode]=files;state.progress[state.mode]={};currentFile='src/app.js';editor.value=files[currentFile];openFile(currentFile);persist();renderNav();toast('นำเข้าโปรเจกต์แล้ว');}}]);
    }catch(error){toast('นำเข้าไม่ได้: '+error.message);}
  };input.click();
}

editor.value=state.projects[state.mode][currentFile];renderMode();openFile(currentFile);updateOverview();updateTimer();
setupTheme();
setupNavigation();
setupExamReader();
const theoryExam = setupTheoryExam(modal, id => {
  showView('lessons');
  reading.openChapter(id);
});
const reading = setupLessons(id => {
  showView('theory');
  theoryExam.openTopic(id);
}, () => showView('practice'));
const learningHub = setupLearningHub(showView, () => {
  showView('theory');
  theoryExam.reviewWrong();
});
$('.brand').addEventListener('click', event => { event.preventDefault(); showView('home'); });
showView(location.hash.slice(1) || 'home', false);
window.addEventListener('hashchange', () => {
  const target = location.hash.slice(1);
  if (target !== 'main' && target !== 'workspace') showView(target || 'home', false);
});
