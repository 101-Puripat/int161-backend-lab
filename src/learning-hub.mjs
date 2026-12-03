import {examConfig} from './content/exam-config.mjs';
import {chapters} from './content/lessons.mjs';
const theoryCount = chapters.filter(chapter=>chapter.kind==='theory').reduce((n,chapter)=>n+chapter.topics.length,0);
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

export function progressMarkup(reading, theory) {
  return `<div class="learning-progress">
    <div><strong>${reading.completed}/${reading.total}</strong><span>เรื่องที่ทำเครื่องหมายว่าอ่านแล้ว</span></div>
    <div><strong>${theory.checked}/55</strong><span>ข้อทฤษฎีที่ตรวจแล้ว</span></div>
    <div><strong>${theory.checked ? theory.correct+'/'+theory.checked : '—'}</strong><span>ข้อที่ถูกครั้งแรกจากข้อที่ตรวจ</span></div>
  </div>`;
}

export function setupLearningHub(openView, reviewWrong, startReading, startMock, readAnswers) {
  const host = document.querySelector('#home-content');
  return {
    render({reading, theory, practical}) {
      host.innerHTML = `
        <div class="hub-heading"><h1>เตรียมสอบปลายภาค INT161</h1><p>ประกาศล่าสุด: MCQ 55 ข้อ · Single Choose · 60 นาที · Close Book</p><p>Prisma Pagination / Filtering / Relations · Authentication &amp; Authorization · Input Validation</p></div>
        <div class="hub-paths">
          <article><h2>อ่านหัวข้อไฟนอล</h2><p>Prisma, Filtering/Pagination, Auth และ Zod อยู่ด้านบน ตามด้วย Exception Handler สำหรับปฏิบัติ ส่วน HTTP/MySQL และมิดเทอมเป็นพื้นฐานเสริม</p><p class="hub-detail">อ่านล่าสุด · ${escape(reading.last)}</p><button class="button primary" id="hub-start-reading">เริ่มอ่านหัวข้อสอบ</button><button class="text-button" data-hub-view="lessons">อ่านต่อจากเรื่องล่าสุด</button></article>
          <article><h2>ทำทฤษฎี</h2><p>55 ข้อ เลือก TH/ENG ได้ ตรวจคำตอบและอ่านเหตุผลทีละข้อ เลือกฝึกเฉพาะบทได้</p><p class="hub-detail">ตรวจแล้ว ${theory.checked}/55 · ถูกครั้งแรก ${theory.correct} ข้อ · ทบทวนแก้ถูก ${theory.corrected||0} ข้อ</p><button class="button primary" data-hub-view="theory">ฝึกทฤษฎีต่อ</button><button id="hub-mock-exam" class="button secondary">จำลองสอบ 60 นาที</button><button id="hub-read-answers" class="text-button">อ่านโจทย์พร้อมเฉลยครบ 55 ข้อ</button>${theory.wrong?'<button id="hub-review-wrong" class="text-button">ทบทวน '+theory.wrong+' ข้อที่เคยผิด</button>':''}</article>
          <article><h2>ปฏิบัติไฟนอล</h2><p>Template ฝึก Express + Prisma/MySQL Adapter + Zod ครอบคลุม Filter, Pagination, Relations, Validation และ Exception Handler พร้อมใบงาน เทส และเฉลย</p><p class="hub-detail">${practical?'เทสชุดฝึกล่าสุด '+practical.passed+'/'+practical.total:'ยังไม่มีผลตรวจชุดไฟนอล'} · เวลาปฏิบัติยังไม่ระบุในประกาศ</p><button class="button primary" data-hub-view="final-doc">เปิดโจทย์สอบจำลองไฟนอล</button></article>
        </div>
        <div class="hub-links"><button class="button secondary" data-hub-view="final-doc">อ่านโจทย์และข้อกำหนดไฟนอล</button><button class="button secondary" data-hub-view="review">ทบทวนเร็ว</button><button class="button secondary" data-hub-view="history">ผลการฝึกในเครื่องนี้</button></div>
        ${progressMarkup(reading,theory)}
        <p class="local-results-note">ข้อมูลการอ่านและผลการฝึกเก็บในเบราว์เซอร์ที่กำลังใช้ หากเปิดจากคนละอุปกรณ์หรือโปรไฟล์จะเป็นข้อมูลคนละชุด คนที่ใช้โปรไฟล์เดียวกันจะเห็นผลร่วมกัน</p>
        <details class="hub-scope"><summary>เนื้อหาอ้างอิงและขอบเขตชุดฝึก</summary><p>เนื้อหาเรียงตาม Topics ล่าสุด โดยใช้พื้นฐานเรื่อง 1–9: Node.js, HTTP/REST, MySQL, Express, Error Handling และ DTO/Pagination เข้ากับ Prisma, JWT, Zod และ Filtering/Pagination เดิม แต่ละบทมีรายการอ้างอิงให้เปิดดู ทฤษฎี 55 ข้อแบ่ง 3 หมวด เป็นแนวข้อสอบคาดการณ์จากบทเรียนและโจทย์ตัวอย่าง ไม่ใช่ข้อสอบจริง</p><p>ชุดไฟนอลในเว็บใช้โค้ดจริงและ Zod จริง พร้อม Prisma/Express simulator เฉพาะขอบเขตฝึก ZIP ใช้ Prisma/MySQL จริง ทดสอบแยกใน CI ส่วนมิดเทอม Countries &amp; Cities อยู่เมนูทบทวนเดิม Template จริงและกฎข้อสอบจริงต้องยึดไฟล์ที่อาจารย์แจก</p></details>`;
      host.querySelectorAll('[data-hub-view]').forEach(button => button.onclick = () => openView(button.dataset.hubView));
      host.querySelector('#hub-start-reading').onclick=startReading;
      host.querySelector('#hub-mock-exam').onclick=startMock;
      host.querySelector('#hub-read-answers').onclick=readAnswers;
      const wrong = host.querySelector('#hub-review-wrong');
      if(wrong)wrong.onclick = reviewWrong;
    }
  };
}
