import {chapters} from './content/lessons.mjs';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

export function setupLessons(openTheory) {
  const host = document.querySelector('#lessons-content');
  let saved;
  try { saved = JSON.parse(localStorage.getItem('int161-reading-v1') || 'null'); } catch {}
  let chapter = chapters.find(item=>item.id===saved?.chapter) || chapters[0];
  let topic = chapter.topics.find(item=>item.id===saved?.topic) || chapter.topics[0];

  function remember() {
    try {
      localStorage.setItem('int161-reading-v1', JSON.stringify({chapter:chapter.id, topic:topic.id}));
    } catch {}
  }
  function navigate(nextChapter, nextTopic) {
    chapter = nextChapter;
    topic = nextTopic;
    remember();
    render();
    host.querySelector('#reading-heading').focus();
  }
  function render() {
    const topicIndex = chapter.topics.indexOf(topic);
    host.innerHTML = `
      <div class="section-title"><div><h2>อ่านเนื้อหาแยกบท</h2><p class="muted">เลือกบทและเรื่องที่ต้องการอ่าน · ${chapters.length} บท · ${chapters.reduce((sum,item)=>sum+item.topics.length,0)} เรื่องย่อย</p></div></div>
      <div class="reading-layout">
        <nav class="reading-chapters" aria-label="เลือกบทเรียน">
          ${chapters.map(item=>`<button type="button" data-chapter="${item.id}" aria-current="${item===chapter?'true':'false'}"><strong>${escape(item.title)}</strong><span>${item.topics.length} เรื่องย่อย</span></button>`).join('')}
        </nav>
        <div class="reading-main">
          <div class="reading-chapter-heading"><h3>${escape(chapter.title)}</h3><p>${escape(chapter.description)}</p></div>
          <nav class="reading-topics" aria-label="หัวข้อในบทนี้">
            ${chapter.topics.map(item=>`<button type="button" data-topic="${item.id}" aria-current="${item===topic?'true':'false'}">${escape(item.title)}</button>`).join('')}
          </nav>
          <article class="reading-article">
            <h2 id="reading-heading" tabindex="-1">${escape(topic.title)}</h2>
            <p class="reading-summary">${escape(topic.summary)}</p>
            <h3>สิ่งที่ต้องเข้าใจ</h3><ul>${topic.points.map(point=>'<li>'+escape(point)+'</li>').join('')}</ul>
            <h3>ดูตัวอย่าง</h3><pre tabindex="0"><code>${escape(topic.code)}</code></pre>
            <h3>ตัวอย่างนี้ทำอะไร</h3><p>${escape(topic.output)}</p>
            <div class="reading-remember"><strong>จุดที่ควรจำ</strong><p>${escape(topic.remember)}</p></div>
            <div class="reading-controls">
              <button id="reading-prev" class="button secondary" ${topicIndex===0?'disabled':''}>เรื่องก่อนหน้า</button>
              <button id="reading-next" class="button secondary" ${topicIndex===chapter.topics.length-1?'disabled':''}>เรื่องถัดไป</button>
              <button id="reading-theory" class="button primary">ไปหน้าข้อสอบทฤษฎี</button>
            </div>
          </article>
        </div>
      </div>`;
    host.querySelectorAll('[data-chapter]').forEach(button=>button.onclick=()=>{
      const next = chapters.find(item=>item.id===button.dataset.chapter);
      navigate(next, next.topics[0]);
    });
    host.querySelectorAll('[data-topic]').forEach(button=>button.onclick=()=>{
      navigate(chapter, chapter.topics.find(item=>item.id===button.dataset.topic));
    });
    host.querySelector('#reading-prev').onclick=()=>navigate(chapter,chapter.topics[topicIndex-1]);
    host.querySelector('#reading-next').onclick=()=>navigate(chapter,chapter.topics[topicIndex+1]);
    host.querySelector('#reading-theory').onclick=openTheory;
  }
  render();
}
