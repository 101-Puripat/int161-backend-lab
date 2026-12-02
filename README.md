# INT161 Backend Lab

เว็บฝึก Backend ภาษาไทย อ้างอิงรูปแบบข้อสอบมิดเทอม Countries & Cities และบทเรียน Module 3 ที่ผู้ใช้ให้มา

## เปิดใช้งานในเครื่อง

ต้องมี Node.js 22+ ไม่ต้องติดตั้ง dependencies สำหรับตัวเว็บ

```sh
npm start
```

เปิด http://127.0.0.1:4173 อย่าเปิด index.html ด้วย file:// เพราะ ES Modules และ Worker ต้องใช้ HTTP/HTTPS

## สิ่งที่ทำได้

- ฝึกทีละข้อ, จำลองสอบ 120 นาที, ฝึกแก้บั๊ก (บันทึกโค้ดแยกแต่ละโหมด)
- แก้ JavaScript หลายไฟล์ มีคำอธิบายหน้าที่ไฟล์และคำใบ้ภาษาไทย
- รันโค้ดที่เขียนจริงใน Web Worker พร้อม Console, API client และตารางข้อมูลฝึก
- ตรวจ 11 เคสตามพฤติกรรมตัวตรวจมิดเทอมเดิม รวม 110 คะแนน คิดเต็ม 100
- ตรวจเสริมอีก 13 เคสตามข้อกำหนด แยกจากคะแนนเดิม
- แสดง Status/JSON ที่ได้จริง พร้อม Expected/Actual และคำใบ้
- Autosave ใน localStorage, ประวัติ 30 ครั้ง, ส่งออก/นำเข้า ZIP
- ZIP มีไฟล์ Node.js + Express + MySQL2 จริง, SQL, Docker Compose และตัวตรวจ HTTP
- ทบทวน DTO, Pagination, Prisma, Validation และ JWT จากเนื้อหาที่ให้มา

ไม่มีการอัปโหลดโค้ดที่พิมพ์หรือเก็บ Token GitHub บนเว็บ โค้ดและประวัติอยู่ในเบราว์เซอร์ของผู้ฝึก ฟอนต์ Google Fonts มี system-font fallback

## ขอบเขต runtime ที่ต้องแยกให้ชัด

GitHub Pages ให้บริการ static files โหมดฝึกจึงใช้ JavaScript ของผู้ฝึกจริงผ่าน **Express/MySQL2 compatibility adapters และฐานข้อมูลจำลอง** ไม่ใช่ Node.js, MySQL Server หรือ SQLite จริง ไม่ได้ตรวจโดยค้นหาคำในโค้ด แต่เรียก Handler แล้วตรวจ Response และสถานะข้อมูล

รองรับ ESM แบบ static, Express Router/Middleware พื้นฐาน และ SQL SELECT/COUNT/WHERE/AND/OR/LIKE/ORDER BY/LIMIT/OFFSET/INSERT/UPDATE/DELETE ที่จำเป็นกับชุด Countries เท่านั้น SQL ที่ไม่รองรับจะแจ้ง Error ไม่สร้างผลลัพธ์ปลอม ไม่รองรับ JOIN, transactions, circular imports, arbitrary npm modules หรือความแตกต่างทั้งหมดของ MySQL collation/type coercion

Prisma, JWT และ Zod ในหน้าทบทวนเป็นเนื้อหาอ่าน ยังไม่มีชุดข้อสอบไฟนอลที่รันเทสเทคโนโลยีเหล่านั้นในเว็บนี้ ชุดฝึกที่รันได้เป็น Countries & Cities ตามขอบเขตเวอร์ชันแรก

หากต้องตรวจสภาพแวดล้อมจริง ให้ส่งออก ZIP แล้วทำตาม README ใน ZIP หรือรัน:

```sh
node scripts/materialize-practice.mjs
```

คำสั่งนี้สร้าง starter ที่ `practice-project/` ใช้ `--solution` เฉพาะเมื่อต้องการ reference solution

## ตรวจและ build

```sh
npm test
npm run build
```

Unit/regression tests ตรวจว่าเฉลยผ่าน, starter ไม่ผ่านเพียงเพราะมีคำในคอมเมนต์, บั๊กถูกพบ, SQL เปลี่ยนข้อมูลจริงใน adapter, async errors และ ZIP round-trip

GitHub Actions `mysql.yml` ตรวจเฉลยกับ Express และ MySQL 8.4 จริงใน service container แยก ผล workflow นี้ต้องตรวจบน GitHub หลัง push จึงจะยืนยันการรัน MySQL จริงได้

## สร้าง repo ใหม่และ deploy ผ่าน GitHub

เปิด PowerShell ปกติของเครื่องในโฟลเดอร์นี้ แล้วรัน:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\publish.ps1
```

สคริปต์ตรวจบัญชีที่ล็อกอิน, รันเทส/build, commit, สร้าง **public repo ใหม่** ชื่อ `int161-backend-lab`, push, เปิด Pages แบบ GitHub Actions และเรียก workflow ไม่มีการเปลี่ยน repo อื่นหรือเผยแพร่ไฟล์ต้นฉบับที่มีข้อมูลส่วนตัว

หาก repo ชื่อนี้มีอยู่ก่อนและ checkout ยังไม่มี origin สคริปต์จะหยุดเพื่อไม่เขียนทับ ใช้ `-RepositoryName int161-backend-lab-2` เมื่อต้องการชื่อใหม่

ต้องมีสิทธิ์สร้าง repo, push workflow และจัดการ Pages บัญชี GitHub บางประเภทมีนโยบายจำกัดการเผยแพร่ หลัง workflow Pages สำเร็จ ให้ใช้ URL ที่ GitHub คืนมา เว็บไซต์ยังไม่ถือว่าออนไลน์ก่อนขั้นตอนนั้นสำเร็จ

## ที่มาของชุดฝึก

โจทย์, เกณฑ์คะแนนและ fixtures อ้างอิงเอกสารเรียน/ข้อสอบที่ผู้ใช้แนบมา ไม่ได้รวม PDF, PPTX, archive ต้นฉบับ หรือไฟล์งานของนักศึกษาใน repo นี้ ชุดแก้บั๊กจำลองความผิดพลาดที่พบโดยใช้โค้ดเขียนใหม่และรหัสสมมุติ ข้อมูลประเทศเป็น fixtures ประวัติศาสตร์จากโจทย์ ไม่ใช้เป็นแหล่งข้อมูลประเทศปัจจุบัน

## ใบงานและเฉลยมิดเทอม

เปิดเมนู **โจทย์ .md** เพื่ออ่านใบงานฉบับเต็ม และเมนู **เฉลยครบทุกไฟล์** เพื่ออ่านหรือดาวน์โหลดเฉลย ZIP โหมดจำลองสอบใช้โครงตั้งต้นจากชุดข้อสอบที่แนบมา ใช้รหัสฝึก 68130500000 ตามชื่อโฟลเดอร์และ API prefix

ไฟล์ docs/MIDTERM_EXAM.md คงหัวข้อ Schema ตัวอย่าง JSON และ Rubric จากใบงานเดิม พร้อมคำแนะนำสำหรับเว็บ ไฟล์ docs/SOLUTION.md สร้างจาก solutionFiles ระหว่าง build จึงตรงกับเฉลยที่รันเทส

ZIP ส่งออกใช้ README.md เป็นโจทย์เต็ม และ RUN-LOCALLY.md เป็นวิธีเปิด Node/MySQL จริง มีตัวตรวจต้นฉบับเพิ่มให้รันด้วย npm run test:midterm โค้ดที่เคยบันทึกถูกแปลงชื่อโฟลเดอร์พร้อม import อัตโนมัติ

## ข้อสอบทฤษฎี TH/ENG

เมนูทฤษฎีมี 60 ข้อ แบ่ง HTTP/Express, Prisma, JWT, Input Validation และ Filtering/Pagination หัวข้อละ 12 ข้อ ชุดคำถามสร้างจากเนื้อหาในบทเรียนและข้อกำหนด API ของมิดเทอม

สลับ TH/ENG ในหน้าข้อสอบได้โดยใช้คำตอบและคะแนนชุดเดียวกัน บันทึกคำตอบและตำแหน่งอัตโนมัติในเบราว์เซอร์ เลือกคำตอบแล้วกดตรวจข้อนี้เพื่อเห็นเฉลยและเหตุผลทันที คะแนนนับเฉพาะข้อที่ตรวจแล้ว กดหมายเลขเพื่อกลับมาทบทวนแต่ละข้อได้

เปิดหน้าโดยตรงผ่าน #theory, #exam-doc หรือ #solutions ได้หลัง deploy

## เนื้อหาแยกบทและการตรวจทีละข้อ

เมนูอ่านเนื้อหาแยกบทมี 6 บท 24 เรื่องย่อย ครอบคลุม HTTP/Express, แพทเทิร์นมิดเทอม, Prisma, JWT, Zod และ Filtering/Pagination ทุกเรื่องมีคำอธิบาย ตัวอย่าง ผลการทำงาน และจุดที่ควรจำ พร้อมจำเรื่องที่อ่านล่าสุด เปิดตรงได้ผ่าน #lessons

ทฤษฎีตรวจคำตอบเป็นรายข้อ ข้อที่ตรวจแล้วอ่านเฉลยได้ทันทีโดยไม่ต้องทำครบ 60 ข้อ สลับภาษาและกลับมาดูผลเดิมได้ งานเวอร์ชันเก่าที่ส่งทั้งชุดถูกแปลงเป็นผลตรวจรายข้อ ส่วนคำตอบร่างยังเก็บไว้ให้กดตรวจต่อ
