# เปิดชุดฝึกไฟนอลด้วย Node + Prisma + MySQL จริง

ชุดนี้สร้างเพื่อฝึกตาม Topics ล่าสุด ไม่ใช่ Template หรือข้อสอบจริงของอาจารย์

ต้องมี Node.js 24 และ Docker Desktop เปิดใช้งานอยู่ แตก ZIP แล้วเปิด Terminal ในโฟลเดอร์ที่มี package.json รันครั้งเดียว:

```sh
npm run ready
```

คำสั่งจะติดตั้ง dependencies ของชุดฝึก, generate Prisma Client, เปิด MySQL ที่ port 3308, สร้าง schema, คืน seed เฉพาะฐานข้อมูล int161_final_lab แล้วเปิด API port 3001

เมื่อ Server ทำงานแล้ว เปิด Terminal อีกอัน:

```sh
npm test
```

ตัวตรวจคืนคะแนนตามเทสฝึก ไม่ใช่คะแนนของข้อสอบจริง ตรวจ GET หลัง mutation และ error paths ด้วย ก่อนตรวจซ้ำให้คืน seed ด้วย npm run seed ข้อมูลใน int161_final_lab จะถูกแทนด้วย seed ฝึกเท่านั้น อย่าใช้ฐานข้อมูลนี้เก็บงานอื่น

แก้ไฟล์ src/schemas.js, src/service.js และ src/errors.js ตาม FINAL_EXAM.md ส่วน src/app.js, src/db.js และ prisma/schema.prisma เป็น Template ฝึกที่เตรียมให้

แพ็กเกจชุดนี้ตรึงตามไฟล์ตัวอย่างที่ได้รับ: Express, Prisma 7, adapter-mariadb ที่เชื่อม MySQL, MySQL2 สำหรับ seed และ Zod 4 ในวันสอบให้ใช้ version, adapter และโครง import จาก Template ที่อาจารย์แจกจริง การระบุ MySQL2/Adapter ในประกาศยังไม่ยืนยันชื่อ adapter ของข้อสอบจริง

ภาคปฏิบัติอาจารย์ยังไม่ได้ระบุเวลาในประกาศนี้ ชุดฝึกไม่กำหนดเวลาแทน ส่วน MCQ เป็น 55 ข้อ 60 นาที Close Book
