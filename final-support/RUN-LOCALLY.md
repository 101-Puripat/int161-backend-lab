# เปิดชุดฝึกไฟนอลด้วย Node + Prisma + MySQL จริง

ชุดนี้สร้างเพื่อฝึกตาม Topics ล่าสุด ไม่ใช่ Template หรือข้อสอบจริงของอาจารย์

ต้องมี Node.js 24 และ Docker Desktop เปิดใช้งานอยู่ แตก ZIP แล้วเปิด Terminal ในโฟลเดอร์ที่มี package.json รันครั้งเดียว:

```sh
npm run ready
```

คำสั่งจะติดตั้ง dependencies ของชุดฝึก, generate Prisma Client, เปิด MySQL ที่ port 3308 และรอจนเชื่อมต่อพร้อม query ได้จริง จากนั้นสร้าง schema, คืน seed เฉพาะฐานข้อมูล int161_final_lab แล้วเปิด API port 3001

เมื่อ Server ทำงานแล้ว เปิด Terminal อีกอัน:

```sh
npm test
```

ตัวตรวจมี 31 เคส รวม 100 คะแนนฝึก แยก 6 กลุ่ม: list 25 / detail 15 / create 20 / update 15 / delete 10 / validation 15 ไม่ใช่คะแนนของข้อสอบจริง ตรวจทั้ง HTTP, ข้อมูลที่บันทึกในฐานข้อมูล และเรียก errorHandler โดยตรงสำหรับ P2025/P2003/500 มี fixture เตรียมให้ PUT/DELETE โดยไม่ต้องทำ POST ผ่านก่อนและล้าง fixture หลังเคส ก่อนตรวจซ้ำหลังลอง API เองให้คืน seed ด้วย npm run seed ข้อมูลใน int161_final_lab จะถูกแทนด้วย seed ฝึกเท่านั้น อย่าใช้ฐานข้อมูลนี้เก็บงานอื่น

ตรวจเฉพาะข้อ เช่น npm test -- --group=update ใช้ชื่อกลุ่ม list, detail, create, update, delete หรือ validation

ในเว็บเริ่มจากอ่านใบงาน → เริ่มทำข้อ 1 → เลือกข้อ → รันโค้ด → ตรวจข้อนี้/ตรวจทั้งชุด เปิดผลที่ไม่ผ่านเพื่อดู Expected/Actual/Request มีคำใบ้ 3 ระดับและเฉลยพร้อมแนวคิดรายข้อ ชุด ZIP ใช้โจทย์เดียวกันใน FINAL_EXAM.md

เติม 8 ไฟล์ตาม FINAL_EXAM.md: src/app.js, src/routes/route.js, src/schemas/product-schema.js, src/middlewares/validation-middleware.js, src/services/service.js, src/repositories/repository.js, src/mappers/entity-dto-mapper.js และ src/middlewares/error-handler.js เริ่มจาก mount Router และติดตั้ง Error Handler ใน app.js ก่อน ส่วน src/configs/db-config.js และ Prisma Schema/Config เตรียมให้แล้ว

แพ็กเกจชุดนี้ตรึงตามไฟล์ตัวอย่างที่ได้รับ: Express, Prisma 7, adapter-mariadb ที่เชื่อม MySQL, MySQL2 สำหรับ seed และ Zod 4 ในวันสอบให้ใช้ version, adapter และโครง import จาก Template ที่อาจารย์แจกจริง การระบุ MySQL2/Adapter ในประกาศยังไม่ยืนยันชื่อ adapter ของข้อสอบจริง

ภาคปฏิบัติอาจารย์ยังไม่ได้ระบุเวลาในประกาศนี้ ชุดฝึกไม่กำหนดเวลาแทน ส่วน MCQ เป็น 55 ข้อ 60 นาที Close Book

ในเว็บใช้เมนูปฏิบัติไฟนอลเหมือนมิดเทอม: อ่านโจทย์และข้อกำหนด / เขียนโค้ดและตรวจเทส / ดูเฉลยปฏิบัติ เลือกข้อจากเมนูซ้าย ระหว่างเขียนโค้ดเปิดใบโจทย์ในหน้าต่างอ่านได้โดยไม่ดาวน์โหลด ปุ่มดาวน์โหลดไฟล์ทั้ง 3 รายการแยกอยู่ส่วนดาวน์โหลดบนสุดเฉพาะหน้าอ่านโจทย์ กดแล้วจะดาวน์โหลดทันที

สำรองและทำต่อ: ในหน้าอ่านโจทย์ส่วนดาวน์โหลดด้านบน กดดาวน์โหลดโค้ด ZIP เพื่อเก็บงาน ครั้งต่อไปเลือกนำเข้าโค้ดไฟนอลจาก ZIP เพื่อคืน 8 ไฟล์แก้ไข รองรับ ZIP เก่า 3 ไฟล์และเก็บสำรองต้นฉบับใน previous-work ผลตรวจจะเริ่มใหม่ให้ตรวจโค้ดเวอร์ชันที่นำเข้า คะแนน/ประวัติไม่รวมใน ZIP

อ่านเฉลยรายข้อ: กด “ดูเฉลยข้อนี้” ในหน้าฝึกบนเว็บ เลือกไฟล์เฉพาะข้อหรือครบทั้งโปรเจกต์ แล้วกลับไปเขียนต่อได้ ส่วนใบโจทย์ไม่แทรกคำใบ้และเฉลย เพื่อใช้จำลองอ่านข้อสอบ
