# Final Exam — Topics ล่าสุดจากอาจารย์

## ข้อมูลที่อาจารย์ยืนยัน

MCQ 55 Questions: Single Choose เวลา 1 ชั่วโมง Close Book

1. Prisma: Pagination, Data Filtering, Relations
2. Authentication and Authorization
3. Input Validations

ภาคปฏิบัติ:

1. Prisma: Pagination, Data Filtering, Relations
2. Input Validations และ Exception Handler
3. มี Project Template แจกในห้องสอบ ระบุ Express, MySQL2 with Adapter, Prisma และ ZOD ใน package.json

ประกาศนี้ยังไม่ระบุเวลา/คะแนนย่อยของปฏิบัติ, Domain, Endpoint, JSON contract, version และชื่อ adapter จริง ชุดฝึกจึงไม่กำหนดสิ่งเหล่านี้แทนอาจารย์

## สิ่งที่เว็บปรับให้ตรงประกาศ

- ข้อสอบฝึกเปลี่ยนจาก 60 เป็น 55 ข้อ TH/ENG โฟกัสสามหัวข้อเท่านั้น
- ชุดฝึกจัดสัดส่วน Prisma 22 / Authentication-Authorization 18 / Validation 15 ไม่ใช่สัดส่วนที่อาจารย์ประกาศ
- มีฝึกทีละข้อพร้อมเฉลย/ตอบผิดซ้ำ และจำลองสอบ 55 ข้อ 60 นาที Close Book แยกคะแนนกัน
- จำลองสอบซ่อนเฉลย บทอ่าน และผลรายบทระหว่างทำ ข้ามข้อได้ รีเฟรชแล้วเวลาต่อเนื่อง ส่งอัตโนมัติเมื่อหมดเวลา ข้อไม่ตอบได้ 0 ส่งแล้วเปิดเฉลยและสรุปได้ การเริ่มรอบใหม่ไม่ล้างผลฝึกทีละข้อ
- เนื้อหาหลักเรียง Prisma → Filtering/Pagination → Auth → Zod → Exception Handler ส่วน HTTP/MySQL/DTO และมิดเทอมเดิมเป็นพื้นฐานเสริม
- เพิ่มเรื่อง relation filters some/every/none, empty relations, parent filter กับ nested filter, nested select/include, _count และ stable pagination
- ชุดปฏิบัติ Products & Brands ใช้แพทเทิร์นมิดเทอม: ใบงาน .md พร้อมสถานการณ์/Schema/Response แยกโจทย์ 6 ข้อ มี Request/Response, editor, รันโค้ด, ตรวจรายข้อ/ทั้งชุด 31 เคส รวม 100 คะแนนฝึก, คำใบ้ 3 ระดับ และเฉลยพร้อมแนวคิดรายข้อ มี API client/Console/ข้อมูลฝึก และ ZIP สำหรับ Prisma/MySQL จริง PUT/DELETE ตรวจได้ก่อนทำ POST คะแนนเป็นเกณฑ์ฝึกที่ออกแบบขึ้น
- Authentication อยู่ในทฤษฎี ไม่เพิ่มเป็นข้อบังคับในปฏิบัติใหม่ตามประกาศนี้
- เวลา 120 นาทีและ Countries & Cities เป็นของชุดทบทวนมิดเทอมเดิมเท่านั้น

## วิธีอ่านและฝึก

อ่านหัวข้อหลัก → ทำ MCQ ทีละข้อ → ทบทวนข้อผิด/เรื่องที่ไม่แม่น → จำลองสอบ 60 นาที → ฝึก Prisma + Zod + Exception Handler ตามใบงาน

เฉลี่ย 3600/55 ≈ 65 วินาทีต่อข้อ แผนฝึกแนะนำ รอบแรก 45 นาที / กลับมาทบทวน 12 นาที / ตรวจส่ง 3 นาที เป็นคำแนะนำการจัดเวลา ไม่ใช่กติกาเพิ่มเติมของอาจารย์

## ขอบเขตปฏิบัติในเว็บและ ZIP

โหมดเว็บรันโค้ดผู้ฝึกและ Zod จริง พร้อม Prisma/Express simulator เฉพาะขอบเขตฝึก ไม่ใช่ Prisma Engine/MySQL จริง ไม่รองรับทุก Prisma API หรือ transaction isolation/rollback เต็มรูปแบบ

ZIP ใช้ Express, Prisma 7, adapter-mariadb เชื่อม MySQL และ MySQL2 สำหรับ seed ตามตัวอย่างเรียนเดิม CI ทดสอบด้วยแพ็กเกจจริงและฐานข้อมูล MySQL แยก ชื่อ adapter/version/import ในวันสอบต้องยึด Template จริงที่แจก ชุดนี้ไม่อ้างว่าเป็น Template ข้อสอบ

ใบงานระบุกฎ Query, Body, Response และ Error ของชุดฝึกชัดเจน เกณฑ์และจำนวนเทสเป็นสิ่งที่เราออกแบบเพื่อฝึก ไม่ใช่คะแนน/น้ำหนักจริงของอาจารย์ ดู FINAL_EXAM.md และ RUN-LOCALLY.md ใน ZIP

## ข้อมูลการฝึก

เก็บคำตอบเดิมเฉพาะข้อที่ข้อความ ตัวเลือก และเฉลยไม่เปลี่ยน ผลของคำถามที่ถูกถอดจากขอบเขตไม่นำมารวมคะแนนใหม่ โค้ดมิดเทอมเดิมและความคืบหน้าการอ่านยังเก็บแยกตามเดิม ผล/โค้ด/ธีมอยู่ในเบราว์เซอร์ ไม่ sync ข้ามอุปกรณ์ ZIP สำรองเฉพาะโค้ดปฏิบัติ

อ้างอิงประกาศที่ผู้ใช้ส่งมาและไฟล์เรียนเดิม ตรวจทาน Prisma 7 / Zod จาก:

- https://www.prisma.io/docs/orm/v7/prisma-client/queries/pagination
- https://www.prisma.io/docs/orm/v7/prisma-client/queries/filtering-and-sorting
- https://www.prisma.io/docs/orm/v7/prisma-client/queries/relation-queries
- https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/mysql
- https://zod.dev/basics


## อ่านโจทย์พร้อมเฉลยทั้งหมด

กด “อ่านโจทย์พร้อมเฉลยครบ 55 ข้อ” จากหน้าหลัก หรือเลือก “อ่านเฉลยครบ 55 ข้อ” ในหน้าทฤษฎี ทุกข้อแสดงโจทย์ คำตอบที่ถูกทั้งตัวอักษร A–D และข้อความ พร้อมคำอธิบายทันที ไม่ต้องตอบหรือกดตรวจ เลือก TH/ENG กรองหมวด ค้นหา และกระโดดไปหมายเลขข้อได้ ตัวเลือกทั้งสี่เปิดดูเพิ่มได้

การอ่านเฉลยไม่เพิ่มคะแนน ไม่ทำเครื่องหมายว่าตอบแล้ว และไม่เปลี่ยนคำตอบฝึก/ผลจำลองสอบ หากเปิดเรื่องที่เกี่ยวข้องแล้วกลับมา จะกลับมาที่ข้อเดิมในรายการเฉลย โหมดนี้ปิดไว้ระหว่างจำลองสอบ Close Book และเปิดได้หลังส่งข้อสอบหรือหมดเวลา

## การจำลองอ่านโจทย์สอบปฏิบัติ

กลุ่มเมนูปฏิบัติไฟนอลแยกอ่านโจทย์ / เขียนโค้ดและตรวจเทส / ดูเฉลยเหมือนมิดเทอม พร้อมเลือกข้อจากเมนูซ้าย ใบโจทย์ใช้สำนวนและโครงใบข้อสอบจำลอง มี Schema, Template, Response, ข้อกำหนดแต่ละ Endpoint และ Checklist ระหว่างทำเปิดใบโจทย์บนเว็บได้ใน dialog ส่วนไฟล์ดาวน์โหลดทั้ง 3 รายการแยกไว้ด้านล่างและระบุว่ากดแล้วดาวน์โหลดทันที
