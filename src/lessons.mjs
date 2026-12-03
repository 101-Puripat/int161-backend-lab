import {chapters} from './content/lessons.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const allTopics = chapters.flatMap(chapter => chapter.topics.map(topic => ({chapter,topic})));

export function searchReading(query) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return allTopics.filter(({chapter,topic}) => {
    const text = (chapter.title + ' ' + JSON.stringify(topic)).toLocaleLowerCase();
    return words.every(word => text.includes(word));
  });
}

export function setupLessons(openTheory, openPractice) {
  const host = document.querySelector('#lessons-content');
  let saved;
  try { saved = JSON.parse(localStorage.getItem('int161-reading-v1') || 'null'); } catch {}
  let chapter = chapters.find(item => item.id === saved?.chapter) || chapters[0];
  let topic = chapter.topics.find(item => item.id === saved?.topic) || chapter.topics[0];
  const validKeys = new Set(allTopics.map(item => item.chapter.id + '/' + item.topic.id));
  const completed = new Set(Array.isArray(saved?.completed) ? saved.completed.filter(key => validKeys.has(key)) : []);

  function remember() {
    try {
      localStorage.setItem('int161-reading-v1', JSON.stringify({
        chapter:chapter.id, topic:topic.id, completed:[...completed]
      }));
    } catch {}
  }
  function navigate(nextChapter, nextTopic) {
    chapter = nextChapter;
    topic = nextTopic;
    remember();
    render();
    host.querySelector('#reading-heading').focus();
  }
  function renderSections(sections = []) {
    return sections.map(section => `
      <section><h3>${escape(section.heading)}</h3>
      ${(section.paragraphs || []).map(text => '<p>'+escape(text)+'</p>').join('')}
      ${section.steps ? '<ol>'+section.steps.map(text => '<li>'+escape(text)+'</li>').join('')+'</ol>' : ''}
      ${section.table ? `<div class="article-table"><table><thead><tr>${section.table.headers.map(text => '<th>'+escape(text)+'</th>').join('')}</tr></thead><tbody>${section.table.rows.map(row => '<tr>'+row.map(text => '<td>'+escape(text)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>` : ''}
      </section>`).join('');
  }
  function render() {
    const currentIndex = allTopics.findIndex(item => item.topic === topic);
    const before = allTopics[currentIndex - 1];
    const after = allTopics[currentIndex + 1];
    const key = chapter.id + '/' + topic.id;
    host.innerHTML = `
      <div class="section-title"><div><h2>อ่านทฤษฎีเตรียมสอบ</h2><p class="muted">${allTopics.filter(item=>item.chapter.kind==='theory').length} เรื่องทฤษฎี และแพทเทิร์นมิดเทอม ${allTopics.filter(item=>item.chapter.kind==='practice').length} เรื่องท้าย · อ่านแล้ว ${completed.size}/${allTopics.length}</p></div></div>
      <label class="reading-search">ค้นหาเนื้อหา<input id="reading-search" type="search" placeholder="เช่น JWT, nullable, cursor หรือ status" autocomplete="off"></label>
      <div id="reading-search-results" class="reading-search-results" aria-live="polite"></div>
      <div class="reading-layout">
        <nav class="reading-chapters" aria-label="เลือกบทเรียน">
          ${chapters.map(item => `<button type="button" data-chapter="${item.id}" aria-current="${item === chapter?'true':'false'}"><strong>${escape(item.title)}</strong><span>${item.kind === 'practice' ? 'ต่อยอดปฏิบัติ' : 'อ่านสอบทฤษฎี'} · ${item.topics.length} เรื่อง</span></button>`).join('')}
        </nav>
        <div class="reading-main">
          <div class="reading-chapter-heading"><h3>${escape(chapter.title)}</h3><p>${escape(chapter.description)}</p></div>
          <label class="reading-topic-label">เลือกเรื่องในบทนี้<select id="reading-topic-select">${chapter.topics.map(item => '<option value="'+item.id+'" '+(item===topic?'selected':'')+'>'+escape(item.title)+'</option>').join('')}</select></label>
          <article class="reading-article">
            <h2 id="reading-heading" tabindex="-1">${escape(topic.title)}</h2>
            <p class="reading-summary">${escape(topic.summary)}</p>
            ${topic.points.length ? '<h3>หลักการที่ต้องรู้</h3><ul>'+topic.points.map(point => '<li>'+escape(point)+'</li>').join('')+'</ul>' : ''}
            ${renderSections(topic.sections)}
            <div class="reading-remember"><strong>จำไปตอบข้อสอบ</strong><p>${escape(topic.remember)}</p></div>
            ${topic.check ? `<details class="reading-check"><summary>ลองตอบก่อนดูคำอธิบาย · ${escape(topic.check.question)}</summary><p>${escape(topic.check.answer)}</p></details>` : ''}
            ${topic.code ? `<section class="reading-code" aria-label="ตัวอย่างประกอบความเข้าใจ"><h3>ตัวอย่างประกอบความเข้าใจ</h3><pre tabindex="0"><code>${escape(topic.code)}</code></pre>${topic.output ? '<p>'+escape(topic.output)+'</p>' : ''}</section>` : ''}
            <details class="reading-sources"><summary>อ้างอิงจากไฟล์ที่เรียน</summary><ul>${chapter.sources.map(source => '<li>'+escape(source)+'</li>').join('')}</ul>${topic.id==='metadata-version' ? '<p>ตรวจข้อแตกต่างของเวอร์ชันเพิ่มเติมจาก <a href="https://zod.dev/v4/changelog" target="_blank" rel="noopener">Zod Migration Guide</a> และ <a href="https://zod.dev/blog/zod-4-5" target="_blank" rel="noopener">Zod 4.5</a></p>' : ''}</details>
            <button id="reading-complete" class="button secondary" aria-pressed="${completed.has(key)}">${completed.has(key)?'อ่านเรื่องนี้แล้ว ✓':'ทำเครื่องหมายว่าอ่านแล้ว'}</button>
            <div class="reading-controls">
              <button id="reading-prev" class="button secondary" ${before?'':'disabled'}>เรื่องก่อนหน้า</button>
              <button id="reading-next" class="button secondary" ${after?'':'disabled'}>${after && after.chapter!==chapter?'บทถัดไป':'เรื่องถัดไป'}</button>
              <button id="reading-theory" class="button primary">ทำทฤษฎีบทนี้</button>
              ${chapter.kind === 'practice' ? '<button id="reading-practice" class="button secondary">ไปฝึกปฏิบัติ</button>' : ''}
            </div>
          </article>
        </div>
      </div>`;
    host.querySelectorAll('[data-chapter]').forEach(button => button.onclick = () => {
      const next = chapters.find(item => item.id === button.dataset.chapter);
      navigate(next, next.topics[0]);
    });
    host.querySelector('#reading-topic-select').onchange = event => {
      navigate(chapter,chapter.topics.find(item => item.id===event.target.value));
    };
    host.querySelector('#reading-prev').onclick = () => {if(before)navigate(before.chapter,before.topic);};
    host.querySelector('#reading-next').onclick = () => {if(after)navigate(after.chapter,after.topic);};
    host.querySelector('#reading-theory').onclick = () => openTheory(chapter.id);
    const practice = host.querySelector('#reading-practice');
    if (practice) practice.onclick = openPractice;
    host.querySelector('#reading-complete').onclick = () => {
      if(completed.has(key))completed.delete(key);else completed.add(key);
      remember();render();host.querySelector('#reading-complete').focus();
    };
    host.querySelector('#reading-search').oninput = event => {
      const results = searchReading(event.target.value);
      const target = host.querySelector('#reading-search-results');
      const hasQuery = event.target.value.trim().length > 0;
      target.innerHTML = !hasQuery ? '' : '<p>พบ '+results.length+' เรื่อง</p>'+results.map(({chapter,topic},index) => '<button type="button" data-reading-result="'+index+'">'+escape(chapter.title)+' · '+escape(topic.title)+'</button>').join('');
      target.querySelectorAll('[data-reading-result]').forEach(button => button.onclick=()=>{
        const result=results[Number(button.dataset.readingResult)];
        navigate(result.chapter,result.topic);
      });
    };
  }
  render();
  return {
    progress:() => ({completed:completed.size,total:allTopics.length,last:chapter.title+' · '+topic.title}),
    openChapter(id) {
      const next=chapters.find(item=>item.id===id);
      if(next)navigate(next,next.topics[0]);
    }
  };
}
