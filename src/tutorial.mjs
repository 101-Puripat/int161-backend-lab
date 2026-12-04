const chapters = [
  {
    "title": "เริ่มจากหน้าหลัก",
    "start": 0.0,
    "caption": "เริ่มที่หน้าหลัก เลือกอ่านบทเรียน ฝึกทฤษฎี หรือทำโจทย์ปฏิบัติได้เลย"
  },
  {
    "title": "เมนูและธีม",
    "start": 4.533,
    "caption": "บนมือถือ แตะปุ่มเมนูเพื่อเลือกหน้า แตะรูปพระจันทร์เพื่ออ่านในโหมดมืด"
  },
  {
    "title": "ค้นหาบทเรียน",
    "start": 8.8,
    "caption": "เปิดอ่านเนื้อหาแยกบท เลือกหัวข้อ หรือค้นคำที่อยากทบทวน เช่น Zod"
  },
  {
    "title": "เก็บเรื่องที่อ่านแล้ว",
    "start": 13.4,
    "caption": "อ่านตัวอย่างแล้วกดทำเครื่องหมายว่าอ่านแล้ว เลือกเรื่องถัดไป หรือฝึกข้อสอบของบทนี้"
  },
  {
    "title": "สรุปก่อนสอบ",
    "start": 19.2,
    "caption": "ถ้าเหลือเวลาน้อย เปิดสรุปทบทวนก่อนสอบ เพื่ออ่านประเด็นสำคัญแยกตามเรื่อง"
  },
  {
    "title": "ตอบทีละข้อ",
    "start": 24.467,
    "caption": "ในหน้าฝึกทฤษฎี เลือกหมวด สลับไทยหรืออังกฤษ แล้วเลือกคำตอบหนึ่งข้อ"
  },
  {
    "title": "ตรวจคำตอบ",
    "start": 29.067,
    "caption": "กดตรวจเพื่อดูคำตอบกับเหตุผล ถ้าตอบผิด ลองใหม่ อ่านบทที่เกี่ยวข้อง หรือเลือกฝึกเฉพาะข้อที่เคยผิด"
  },
  {
    "title": "อ่านเฉลยทั้งชุด",
    "start": 35.2,
    "caption": "อยากอ่านเฉลยทันที เปิด “อ่านเฉลยครบ 55 ข้อ” ค้นคำ กรองหมวด หรือข้ามไปเลขข้อได้"
  },
  {
    "title": "ซ้อมสอบจับเวลา",
    "start": 41.0,
    "caption": "จำลองสอบมี 55 ข้อ 60 นาที แบบปิดหนังสือ เลือกตอบแล้วข้ามข้อได้ เวลายังเดินเมื่อปิดหน้า"
  },
  {
    "title": "ส่งข้อสอบ",
    "start": 47.467,
    "caption": "กดส่งและยืนยัน หรือรอหมดเวลา จึงจะเห็นคะแนนและย้อนดูเฉลยได้"
  },
  {
    "title": "เริ่มปฏิบัติไฟนอล",
    "start": 52.8,
    "caption": "ปฏิบัติไฟนอล ให้เริ่มที่อ่านโจทย์และข้อกำหนด ดูโครงสร้างตาราง สิ่งที่ต้องส่ง และตัวอย่างของแต่ละข้อ"
  },
  {
    "title": "ดาวน์โหลดและย้ายงาน",
    "start": 59.6,
    "caption": "ด้านบนของใบโจทย์มีไฟล์โจทย์ โค้ด และเฉลย ถ้าจะย้ายเครื่อง ให้ดาวน์โหลดโค้ด ZIP แล้วนำเข้าในชุดเดิม"
  },
  {
    "title": "เขียนโค้ดตามโจทย์",
    "start": 66.6,
    "caption": "กดเริ่มทำข้อหนึ่ง เลือกข้อและไฟล์ที่จะเขียน ดูตัวอย่างผลลัพธ์ และเปิดไฟล์เทมเพลตเพื่อเทียบได้"
  },
  {
    "title": "เปิดโจทย์ระหว่างเขียน",
    "start": 73.4,
    "caption": "ระหว่างเขียน กดอ่านโจทย์และข้อกำหนดได้ทุกเมื่อ ปิดแล้วกลับไปแก้โค้ดเดิมต่อ"
  },
  {
    "title": "รันและตรวจ",
    "start": 78.6,
    "caption": "กดรันโค้ด แล้วตรวจข้อนี้ หรือตรวจทั้งชุด ถ้าโค้ดทำงานค้าง กดหยุดการรัน"
  },
  {
    "title": "อ่านผลตรวจ",
    "start": 83.933,
    "caption": "เปิดรายการที่ไม่ผ่าน เทียบค่าที่โจทย์ต้องการกับค่าที่ได้ แก้โค้ดแล้วตรวจซ้ำ ไฟนอลมี 31 เทส"
  },
  {
    "title": "ลองเรียก API",
    "start": 90.667,
    "caption": "ลองเรียก API เลือก Method ใส่ Path และ Body ถ้าต้องใช้ กดส่งเพื่อดูสถานะกับข้อมูลที่ตอบกลับ"
  },
  {
    "title": "ดูข้อมูลขณะรัน",
    "start": 97.133,
    "caption": "เปิด Console เพื่ออ่านข้อความจากโค้ด หรือเปิดข้อมูลฝึกแล้วโหลดข้อมูลล่าสุด เพื่อดูว่าข้อมูลเปลี่ยนอย่างไร"
  },
  {
    "title": "คำใบ้และเฉลยรายข้อ",
    "start": 104.2,
    "caption": "ถ้าติด ให้เปิดคำใบ้ทีละระดับ หรือดูเฉลยข้อนี้ เลือกไฟล์เพื่ออ่านแนวคิด แล้วกลับมาลองเอง"
  },
  {
    "title": "ฝึกปฏิบัติมิดเทอม",
    "start": 110.6,
    "caption": "มิดเทอมใช้วิธีอ่าน เขียน และตรวจเหมือนกัน เลือกฝึกทีละข้อ ทั้งชุด หรือแก้บั๊ก และสลับเกณฑ์ตรวจได้"
  },
  {
    "title": "เริ่มใหม่หรือรันบนเครื่อง",
    "start": 117.533,
    "caption": "ก่อนเริ่มชุดใหม่ เก็บโค้ดเป็น ZIP ถ้าต้องการใช้ฐานข้อมูลจริง ให้ทำตามคู่มือในไฟล์ที่ดาวน์โหลด"
  },
  {
    "title": "กลับมาฝึกต่อ",
    "start": 123.467,
    "caption": "เปิดผลการฝึกในเครื่องนี้ เพื่อดูเรื่องที่อ่าน คะแนน และข้อที่ควรฝึกต่อ ประวัติเก็บในเบราว์เซอร์ที่ใช้อยู่"
  }
];

export function mountTutorial(host, startPlaying) {
  host.innerHTML = `<section class="tutorial" aria-labelledby="tutorial-title">
    <h3 id="tutorial-title">คลิปสาธิตการใช้เว็บ</h3>
    <p>2 นาที 11 วินาที · เสียงและซับไทย เลือกหัวข้อด้านล่างเพื่อข้ามไปดูได้</p>
    <p>ใต้คลิปมีคู่มืออธิบายวิธีใช้ทีละขั้น <button type="button" class="text-button" data-read-guide>ข้ามไปอ่านคู่มือ</button></p>
    <video controls playsinline preload="metadata" poster="./assets/tutorial/int161-guide-poster.jpg" aria-label="วิธีใช้ INT161 Backend Lab พร้อมเสียงบรรยายและคำบรรยายไทย">
      <source src="./assets/tutorial/int161-guide-th.mp4" type="video/mp4">
    </video>
    <div class="tutorial-controls"><label>ข้ามไปดูหัวข้อ<select id="tutorial-chapter"></select></label>
    <a href="./assets/tutorial/int161-guide-th.mp4">เปิดคลิปโดยตรง</a></div>
    <details><summary>อ่านคำบรรยายทั้งหมด</summary><ol></ol></details>
  </section>`;
  const video = host.querySelector('video');
  host.querySelector('[data-read-guide]').onclick = () => {
    video.pause();
    const heading = document.getElementById('written-guide-start');
    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: 'start'});
  };
  const selector = host.querySelector('select');
  const transcript = host.querySelector('ol');
  for (const chapter of chapters) {
    const seconds = Math.floor(chapter.start);
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    selector.add(new Option(time + ' · ' + chapter.title, String(chapter.start)));
    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = chapter.title;
    item.append(name, ' — ' + chapter.caption);
    transcript.append(item);
  }
  const play = () => video.play().catch(() => {});
  selector.onchange = () => {
    const target = Number(selector.value);
    const jump = () => { video.currentTime = target; };
    if (video.readyState >= 1) jump();
    else video.addEventListener('loadedmetadata', jump, {once: true});
    play();
  };
  video.ontimeupdate = () => {
    selector.selectedIndex = chapters.findLastIndex(chapter => chapter.start <= video.currentTime);
  };
  if (startPlaying) play();
  return video;
}
