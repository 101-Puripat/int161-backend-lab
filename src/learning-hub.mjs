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

export function setupLearningHub(openView, reviewWrong, startReading, startMock, readAnswers,startPractice=()=>openView('theory')) {
  const host = document.querySelector('#home-content');
  return {
    render({reading, theory, practical,mock}) {
      host.innerHTML = `
        <div class="hub-heading"><h1>เตรียมสอบปลายภาค INT161</h1><p>ทฤษฎี 55 ข้อ · เลือกคำตอบเดียว · 60 นาที · Close Book</p><p>Prisma / Filtering / Pagination / Relations · Auth · Input Validation</p></div>
        <p class="usage-note hub-getting-start"><strong>เริ่มใช้เว็บ:</strong> อ่านบทหลัก → ฝึกตอบทฤษฎี → ลงมือทำปฏิบัติ แล้วลองจำลองสอบจับเวลา อ่านและฝึกบนเว็บได้เลย ไม่ต้องติดตั้งโปรแกรม</p>
        <div class="hub-paths">
          <article><h2>1. อ่านเนื้อหา</h2><p>บทหลักไฟนอลอยู่ด้านบน มีตัวอย่างและจุดที่ควรจำ ส่วนพื้นฐานและแพทเทิร์นมิดเทอมอยู่ท้ายชุด</p><p class="hub-detail">อ่านล่าสุด · ${escape(reading.last)}</p><button class="button primary" id="hub-start-reading">เริ่มอ่านหัวข้อสอบ</button><button class="text-button" data-hub-view="lessons">อ่านต่อจากเรื่องล่าสุด</button></article>
          <article><h2>2. ฝึกทฤษฎี</h2><p>ฝึกทีละข้อ: ตรวจแล้วเห็นเฉลยทันที<br>อ่านเฉลย: เห็นคำตอบครบโดยไม่ต้องตอบ<br>จำลองสอบ: จับเวลาและดูเฉลยหลังส่ง</p><p class="hub-detail">ตรวจแล้ว ${theory.checked}/55 · ถูกครั้งแรก ${theory.correct} · แก้ถูกหลังทบทวน ${theory.corrected||0}${mock?.status==='submitted'?'<br>จำลองสอบล่าสุด '+mock.correct+'/55':''}</p><button class="button primary" id="hub-practice-theory">ฝึกตอบทีละข้อ · TH/ENG</button><button id="hub-mock-exam" class="button secondary">จำลองสอบ 60 นาที</button><button id="hub-read-answers" class="text-button">อ่านโจทย์พร้อมเฉลยครบ 55 ข้อ</button>${theory.wrong?'<button id="hub-review-wrong" class="text-button">ทบทวน '+theory.wrong+' ข้อที่เคยผิด</button>':''}</article>
          <article><h2>3. ลงมือทำปฏิบัติ</h2><p>อ่านโจทย์แบบข้อสอบ แล้วเขียน Prisma + Zod ตรวจรายข้อหรือทั้งชุด พร้อมคำใบ้และเฉลย</p><p class="hub-detail">${practical?.checkedTasks?'ตรวจโค้ดปัจจุบันแล้ว '+practical.checkedTasks+'/6 ข้อ · ผ่าน '+practical.passed+'/'+practical.total+' เทส':practical?.staleTasks?'โค้ดเปลี่ยนหลังตรวจ กดตรวจใหม่เพื่ออัปเดตคะแนน':'เริ่มจากอ่านโจทย์และข้อกำหนด'}<br>6 ข้อ · 31 เทส · 100 คะแนนฝึก</p><button class="button primary" data-hub-view="final-doc">อ่านโจทย์สอบจำลองไฟนอล</button><button class="text-button" data-hub-view="final-lab">เขียนโค้ดต่อจากเดิม</button></article>
        </div>
        <div class="hub-links"><button class="button secondary" data-hub-view="final-doc">อ่านโจทย์และข้อกำหนดไฟนอล</button><button class="button secondary" data-hub-view="review">ทบทวนเร็ว</button><button class="button secondary" data-hub-view="history">ผลการฝึกในเครื่องนี้</button></div>
        ${progressMarkup(reading,theory)}
        <p class="local-results-note">ข้อมูลการอ่านและผลการฝึกเก็บในเบราว์เซอร์ที่กำลังใช้ หากเปิดจากคนละอุปกรณ์หรือโปรไฟล์จะเป็นข้อมูลคนละชุด คนที่ใช้โปรไฟล์เดียวกันจะเห็นผลร่วมกัน</p>
        <details class="hub-scope"><summary>เนื้อหาอ้างอิงและขอบเขตชุดฝึก</summary><p>เนื้อหาเรียงตาม Topics ล่าสุด โดยใช้พื้นฐานเรื่อง 1–9: Node.js, HTTP/REST, MySQL, Express, Error Handling และ DTO/Pagination เข้ากับ Prisma, JWT, Zod และ Filtering/Pagination เดิม แต่ละบทมีรายการอ้างอิงให้เปิดดู ทฤษฎี 55 ข้อแบ่ง 3 หมวด เป็นแนวข้อสอบคาดการณ์จากบทเรียนและโจทย์ตัวอย่าง ไม่ใช่ข้อสอบจริง</p><p>ชุดไฟนอลในเว็บใช้โค้ดจริงและ Zod จริง พร้อม Prisma/Express simulator เฉพาะขอบเขตฝึก ZIP ใช้ Prisma/MySQL จริง ทดสอบแยกใน CI ส่วนมิดเทอม Countries &amp; Cities อยู่เมนูทบทวนเดิม Template จริงและกฎข้อสอบจริงต้องยึดไฟล์ที่อาจารย์แจก</p></details>`;
      host.querySelectorAll('[data-hub-view]').forEach(button => button.onclick = () => openView(button.dataset.hubView));
      host.querySelector('#hub-start-reading').onclick=startReading;
      host.querySelector('#hub-mock-exam').onclick=startMock;
      host.querySelector('#hub-practice-theory').onclick=startPractice;
      host.querySelector('#hub-read-answers').onclick=readAnswers;
      const wrong = host.querySelector('#hub-review-wrong');
      if(wrong)wrong.onclick = reviewWrong;
    }
  };
}
