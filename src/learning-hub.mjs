import {practiceModeLabels} from './practice-progress.mjs';
import {chapters} from './content/lessons.mjs';
const theoryCount = chapters.filter(chapter=>chapter.kind==='theory').reduce((n,chapter)=>n+chapter.topics.length,0);
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

export function progressMarkup(reading, theory) {
  return `<div class="learning-progress">
    <div><strong>${reading.completed}/${reading.total}</strong><span>เรื่องที่ทำเครื่องหมายว่าอ่านแล้ว</span></div>
    <div><strong>${theory.checked}/60</strong><span>ข้อทฤษฎีที่ตรวจแล้ว</span></div>
    <div><strong>${theory.checked ? theory.correct+'/'+theory.checked : '—'}</strong><span>ข้อที่ถูกครั้งแรกจากข้อที่ตรวจ</span></div>
  </div>`;
}

export function setupLearningHub(openView, reviewWrong) {
  const host = document.querySelector('#home-content');
  return {
    render({reading, theory, practical, practicalMode}) {
      host.innerHTML = `
        <div class="hub-heading"><h1>เตรียมสอบ INT161</h1><p>อ่านทฤษฎี ทำข้อสอบทีละข้อ และฝึกเขียน API พร้อมเฉลย</p></div>
        <div class="hub-paths">
          <article><h2>อ่านเนื้อหา</h2><p>${theoryCount} เรื่องทฤษฎี พร้อมตารางเปรียบเทียบ จุดที่ควรจำ และแพทเทิร์นมิดเทอมท้ายชุด</p><p class="hub-detail">อ่านล่าสุด · ${escape(reading.last)}</p><button class="button primary" data-hub-view="lessons">อ่านต่อ</button></article>
          <article><h2>ทำทฤษฎี</h2><p>60 ข้อ เลือก TH/ENG ได้ ตรวจคำตอบและอ่านเหตุผลทีละข้อ เลือกฝึกเฉพาะบทได้</p><p class="hub-detail">ตรวจแล้ว ${theory.checked}/60 · ถูกครั้งแรก ${theory.correct} ข้อ · ทบทวนแก้ถูก ${theory.corrected||0} ข้อ</p><button class="button primary" data-hub-view="theory">ทำทฤษฎีต่อ</button>${theory.wrong?'<button id="hub-review-wrong" class="text-button">ทบทวน '+theory.wrong+' ข้อที่เคยผิด</button>':''}</article>
          <article><h2>ฝึกปฏิบัติ</h2><p>Countries &amp; Cities ตามแบบมิดเทอม มีใบงาน .md ตัวเขียนโค้ด API Client และเทส</p><p class="hub-detail">${escape(practiceModeLabels[practicalMode])} · ${practical?'ผลทั้งชุดล่าสุด '+practical.passed+'/'+practical.total+' เทส':'ยังไม่มีผลตรวจครบชุด'}</p><button class="button primary" data-hub-view="practice">ฝึกปฏิบัติ</button></article>
        </div>
        <div class="hub-links"><button class="button secondary" data-hub-view="exam-doc">อ่านใบงาน .md</button><button class="button secondary" data-hub-view="solutions">ดูเฉลยปฏิบัติ</button><button class="button secondary" data-hub-view="review">ทบทวนเร็ว</button><button class="button secondary" data-hub-view="history">ผลการฝึกในเครื่องนี้</button></div>
        ${progressMarkup(reading,theory)}
        <p class="local-results-note">ข้อมูลการอ่านและผลการฝึกเก็บในเบราว์เซอร์ที่กำลังใช้ หากเปิดจากคนละอุปกรณ์หรือโปรไฟล์จะเป็นข้อมูลคนละชุด คนที่ใช้โปรไฟล์เดียวกันจะเห็นผลร่วมกัน</p>
        <details class="hub-scope"><summary>เนื้อหาอ้างอิงและขอบเขตชุดฝึก</summary><p>บทอ่านเชื่อมบท 1–9: Node.js, HTTP/REST, MySQL, Express, Error Handling และ DTO/Pagination เข้ากับ Prisma, JWT, Zod และ Filtering/Pagination เดิม แต่ละบทมีรายการอ้างอิงให้เปิดดู ทฤษฎี 60 ข้อแบ่ง 8 หมวด เป็นแนวข้อสอบคาดการณ์จากบทเรียนและโจทย์ตัวอย่าง ไม่ใช่ข้อสอบจริง</p><p>ภาคปฏิบัติที่รันตรวจในเว็บเป็นชุดมิดเทอม Countries &amp; Cities ผ่าน Express/MySQL2 adapter และฐานข้อมูลจำลอง ดาวน์โหลด ZIP เพื่อทดสอบกับ Node/MySQL จริงได้ ตัวอย่าง Prisma/JWT/Zod ในบทอ่านใช้ประกอบความเข้าใจ</p></details>`;
      host.querySelectorAll('[data-hub-view]').forEach(button => button.onclick = () => openView(button.dataset.hubView));
      const wrong = host.querySelector('#hub-review-wrong');
      if(wrong)wrong.onclick = reviewWrong;
    }
  };
}
