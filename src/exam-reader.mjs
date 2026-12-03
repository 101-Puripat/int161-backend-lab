import {solutionFiles,taskContent,fileDescriptions} from './content/projects.mjs';
import {groups} from './engine/grader.mjs';
import {zipFiles} from './zip.mjs';

const escapeHtml = text => text.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function inline(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
export function renderMarkdown(source) {
  const output = [];
  const lines = source.replaceAll('\r','').split('\n');
  let code = null;
  let list = null;
  let table = false;
  function closeList() {
    if (list) output.push('</' + list + '>');
    list = null;
  }
  function closeTable() {
    if (table) output.push('</tbody></table></div>');
    table = false;
  }
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();closeTable();
      if (code !== null) { output.push('<pre><code>' + escapeHtml(code.join('\n')) + '</code></pre>');code = null; }
      else code = [];
      continue;
    }
    if (code !== null) {code.push(line);continue;}
    if (/^\s*\|/.test(line)) {
      closeList();
      const cells = line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
      if (cells.every(cell=>/^:?-+:?$/.test(cell))) continue;
      const first = !table;
      if (first) {output.push('<div class="table-scroll"><table>');table=true;}
      output.push('<tr>'+cells.map(cell=>'<'+(first?'th':'td')+'>'+inline(cell)+'</'+(first?'th':'td')+'>').join('')+'</tr>');
      continue;
    }
    closeTable();
    const item = /^\s*(?:([-*])|\d+\.)\s+(.*)$/.exec(line);
    if (item) {
      const type = item[1] ? 'ul' : 'ol';
      if (list !== type) {closeList();list=type;output.push('<'+type+'>');}
      output.push('<li>'+inline(item[2])+'</li>');continue;
    }
    closeList();
    if (!line.trim()) continue;
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {const level=heading[1].length;output.push('<h'+level+'>'+inline(heading[2])+'</h'+level+'>');}
    else if (/^---+$/.test(line.trim())) output.push('<hr>');
    else if (/^>/.test(line)) output.push('<blockquote>'+inline(line.replace(/^>\s?/,''))+'</blockquote>');
    else output.push('<p>'+inline(line)+'</p>');
  }
  if (code !== null) output.push('<pre><code>'+escapeHtml(code.join('\n'))+'</code></pre>');
  closeList();closeTable();
  return output.join('\n');
}

export function setupExamReader() {
  const taskPicker = document.querySelector('#answer-task');
  const filePicker = document.querySelector('#answer-file');
  taskPicker.replaceChildren(new Option('ครบทั้งโปรเจกต์','all'),...groups.map(group=>new Option(group.label,group.id)));
  function showFile() {
    document.querySelector('#answer-code').textContent = solutionFiles[filePicker.value] || '';
    document.querySelector('#answer-purpose').textContent = fileDescriptions[filePicker.value] || 'ข้อมูลระบุตัวตนของผู้ฝึก';
  }
  function showTask() {
    const files = taskPicker.value === 'all' ? Object.keys(solutionFiles) : taskContent[taskPicker.value].files;
    filePicker.replaceChildren(...files.map(path=>new Option(path,path)));
    showFile();
  }
  taskPicker.onchange = showTask;
  filePicker.onchange = showFile;
  showTask();
  const worksheetReady=fetch(new URL('../docs/MIDTERM_EXAM.md',import.meta.url)).then(response=>{
    if (!response.ok) throw new Error('โหลดใบงานไม่ได้');
    return response.text();
  }).then(source=>{for(const id of ['#exam-document','#midterm-requirements-content'])document.querySelector(id).innerHTML=renderMarkdown(source);}).catch(()=>{
    for(const id of ['#exam-document','#midterm-requirements-content'])document.querySelector(id).textContent='โหลดใบงานไม่สำเร็จ ลองรีเฟรชหรือดาวน์โหลดไฟล์ .md ในหน้าอ่านโจทย์';
  });
  document.querySelector('#download-solution').onclick = async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const files = {...solutionFiles};
      const resources = {
        'practice/package.json':'package.json',
        'practice/package-lock.json':'package-lock.json',
        'practice/compose.yaml':'compose.yaml',
        'practice/.env.example':'.env.example',
        'practice/README.md':'RUN-LOCALLY.md',
        'practice/tests/test-runner.mjs':'tests/test-runner.mjs',
        'practice/tests/midterm-original.mjs':'tests/midterm-original.mjs',
        'src/engine/grader.mjs':'tests/grader.mjs',
        'database/init.sql':'database/init.sql',
        'docs/MIDTERM_EXAM.md':'README.md',
        'docs/SOLUTION.md':'SOLUTION.md'
      };
      for (const [path, name] of Object.entries(resources)) {
        const response = await fetch(new URL('../'+path,import.meta.url));
        if (!response.ok) throw new Error('โหลดไฟล์ไม่สำเร็จ '+path);
        files[name] = await response.text();
      }
      const url = URL.createObjectURL(zipFiles(files));
      const link = document.createElement('a');
      link.href = url;link.download='int161-midterm-solution.zip';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      button.textContent = 'ดาวน์โหลดอีกครั้ง';
    } catch {
      button.textContent = 'โหลดไม่สำเร็จ กดลองอีกครั้ง';
    } finally { button.disabled = false; }
  };
  const dialog=document.querySelector('#midterm-requirements-dialog');
  document.querySelector('#midterm-read-requirements').onclick=()=>dialog.showModal();
  document.querySelector('#midterm-requirements-close').onclick=()=>{dialog.close();document.querySelector('#midterm-read-requirements').focus();};
  return {worksheetReady};
}
