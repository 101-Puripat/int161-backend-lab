# คู่มือเนื้อหา INT161 — ขอบเขตไฟนอลล่าสุด

อ้างอิงประกาศล่าสุดจากอาจารย์ที่ผู้ใช้ส่งมา: MCQ **55 ข้อ / 60 นาที / Close Book / Single Choose** และปฏิบัติใช้ Prisma Pagination/Filtering/Relations, Input Validation, Exception Handler พร้อม Template

ดูประกาศและขอบเขตชุดฝึกใน [FINAL_TOPICS.md](FINAL_TOPICS.md) และใบงานใหม่ใน [FINAL_EXAM.md](FINAL_EXAM.md)

## หัวข้อหลักบนเว็บ

| บท | ใช้สอบส่วนไหน | เนื้อหาสำคัญ |
| --- | --- | --- |
| Prisma | ทฤษฎี + ปฏิบัติ | Model/Client เป็นพื้นฐาน; เน้น findMany, select/include, Relations, some/every/none, _count |
| Filtering/Pagination | ทฤษฎี + ปฏิบัติ | where, AND/OR/NOT, sort, skip/take, count ด้วยเงื่อนไขเดียวกัน, Offset/Cursor, Boundary Cases |
| Authentication/Authorization | ทฤษฎี | JWT/Claims/Verify, Keycloak/JWKS, Token lifecycle, Role/Permission/Ownership |
| Zod/Input Validation | ทฤษฎี + ปฏิบัติ | parse/safeParse, parsed output, Params/Query/Body, Coercion, optional/null/default, strict Object, refine/transform/async |
| Exception Handler | ปฏิบัติ | Global middleware, ZodError, Prisma error codes, 400/404/409/500, ไม่ส่งข้อมูลภายใน |

บท HTTP, MySQL และ DTO เป็นพื้นฐานประกอบ เก็บให้อ่านได้ในกลุ่มเสริม ส่วนแพทเทิร์นมิดเทอมอยู่ท้ายสุด ไม่รวมเนื้อหาเหล่านี้เป็นหมวด MCQ แยกอีก

บทอ่านรวมพื้นฐานเสริมมี 54 เรื่อง และแพทเทิร์นมิดเทอม 5 เรื่อง เดิมมีบางเรื่องซ้ำจึงรวมให้อ่านต่อเนื่องโดยเก็บตาราง ตัวอย่างและคำอธิบายเดิม

## ไฟล์อ้างอิงเดิมที่ใช้เชื่อม

- เรื่อง 1–7: เฉพาะ HTTP/Express/Layers, Database, Error Handler, DTO/Pagination ที่ช่วยเข้าใจหัวข้อไฟนอล
- Week 8–9: ใช้แนวอ่าน API contract, DTO, validation/error โดยไม่ย้าย Spring Boot/JPA มาเป็นงานของชุดฝึกนี้
- Prisma ORM และ prisma-example: Model, Service, Query schema และ Driver Adapter
- Auth และ Express-Keycloak-Simple: JWT และการบังคับสิทธิ์
- Validation, คู่มือ Zod และ prisma-example schemas: Input validation ขณะรันจริง
- Filtering/Pagination: การสร้าง Query, Count และ Metadata

## ใช้งาน

อ่าน Topics หลัก → ฝึก 55 ข้อทีละข้อพร้อมเหตุผล → อ่านเรื่องที่เกี่ยวข้องแล้วกลับข้อเดิม → จำลองสอบ Close Book 60 นาที → ฝึก Prisma + Zod + Exception Handler

คะแนนฝึกครั้งแรกแยกจากผลที่ตอบซ้ำ และแยกจากคะแนนจำลองสอบ ไม่ได้ทับกัน หมวด ภาษา ตัวกรอง คำตอบและเส้นตายสอบจำลองจำไว้เมื่อรีเฟรช

ปฏิบัติใหม่มีใบงาน/โค้ด/เทส/เฉลยในเมนูเดียวกัน ส่วนมิดเทอมเดิมแยกในเมนูทบทวน ปุ่มส่งออก ZIP ของแต่ละชุดเก็บเฉพาะโค้ดปฏิบัติ โหมดเว็บใช้ Zod จริงและ Prisma/Express simulator; ZIP ใช้ Node/Prisma/MySQL จริง ดูขอบเขตในใบงานและวิธีใช้

ปุ่ม Dark/Light และวิธีใช้อยู่ด้านบนทุกหน้า ข้อมูลเก็บในเบราว์เซอร์ ผู้ใช้โปรไฟล์เดียวกันเห็นผลร่วมกัน ไม่มีการ sync ข้ามเครื่อง


## อ่านโจทย์พร้อมเฉลยทั้งหมด

กด “อ่านโจทย์พร้อมเฉลยครบ 55 ข้อ” จากหน้าหลัก หรือเลือก “อ่านเฉลยครบ 55 ข้อ” ในหน้าทฤษฎี ทุกข้อแสดงโจทย์ คำตอบที่ถูกทั้งตัวอักษร A–D และข้อความ พร้อมคำอธิบายทันที ไม่ต้องตอบหรือกดตรวจ เลือก TH/ENG กรองหมวด ค้นหา และกระโดดไปหมายเลขข้อได้ ตัวเลือกทั้งสี่เปิดดูเพิ่มได้

การอ่านเฉลยไม่เพิ่มคะแนน ไม่ทำเครื่องหมายว่าตอบแล้ว และไม่เปลี่ยนคำตอบฝึก/ผลจำลองสอบ หากเปิดเรื่องที่เกี่ยวข้องแล้วกลับมา จะกลับมาที่ข้อเดิมในรายการเฉลย โหมดนี้ปิดไว้ระหว่างจำลองสอบ Close Book และเปิดได้หลังส่งข้อสอบหรือหมดเวลา
