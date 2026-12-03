# เนื้อหาและวิธีฝึก INT161 Backend Lab

อัปเดต 3 ธันวาคม 2569 จากไฟล์เรื่อง 1–9 ในชุดเรียนที่เพิ่มมา เชื่อมกับเนื้อหา Module 3 เดิม ใช้เฉพาะส่วนที่เกี่ยวข้องกับ Backend/API

## อ่านอย่างไร

เปิด “อ่านเนื้อหาแยกบท” เลือกบทและเรื่อง หรือค้นคำศัพท์ข้ามบท ตัวอย่างแสดงให้เห็นทันที กดทำเครื่องหมายว่าอ่านแล้วเพื่อเก็บความคืบหน้า เมื่ออ่านจบกด “ฝึกทำทฤษฎี” เพื่อเลือกข้อของบทนั้น แพทเทิร์นมิดเทอมอยู่ล่างสุด

| ไฟล์ | สิ่งที่นำมาเชื่อม |
| --- | --- |
| 2569-01-INT161-Introduction | หน้า 7–16, 20–34: HTTP, SPA/MPA, JSON, Node runtime และโมดูล |
| 02-INT161-HttpBasics | หน้า 3–15: Event Loop, Native HTTP, Request/Response, URL |
| 03-INT161-Introduction to REST API | หน้า 4–15: REST constraints, Uniform Interface, Resource และ Layers |
| 04-INT161-db-conection | หน้า 2–3, 7–20: MySQL2 pool, Promise, SQL parameters และ CRUD |
| 05-INT161-Express-Framework | หน้า 4–17: Routing, Middleware, Request parser, Response และการแยก Layer |
| 06-INT161-Error Handling | หน้า 3–15: Error propagation, AppError, Global handler และ Status |
| 07-INT161-Pagination and DTO | หน้า 2–12, 14–23: LIMIT/OFFSET, validation, Entity/DTO, Mapper และ metadata |
| Week-08 Practice Exam Simulation | รูปแบบใบงาน Express, CRUD, Summary/Detail DTO และ Pagination |
| Week-09 Sample exam | เฉพาะ REST semantics, DTO contract, validation/error และแนวตรวจพฤติกรรมที่ใช้ร่วมกัน |

ไม่รวมตารางเรียน/การประเมิน/ขั้นตอนขอ license และเครื่องมือเฉพาะ Java/Spring/JPA ไม่เผยแพร่ชื่อและ secret ของผู้สอบในตัวอย่าง Week 8

บทเดิม Prisma, JWT, Zod และ Prisma Filtering/Sorting/Pagination ยังคงอยู่ แต่ละบทแสดงแหล่งอ้างอิงของตัวเอง

## ทฤษฎี 60 ข้อ

แนวข้อสอบใหม่เรียบเรียงจากวัตถุประสงค์บทเรียนและตัวอย่างที่ให้มา เป็นการคาดการณ์เพื่อฝึก ไม่ใช่ข้อสอบจริงหรือการรับรองว่าจะออกตามนี้

| หมวด | ข้อ |
| --- | ---: |
| HTTP / Node.js / Express / REST | 10 |
| MySQL / Repository | 6 |
| Error Handling | 5 |
| DTO / JSON contract | 4 |
| Prisma | 9 |
| JWT / Access control | 10 |
| Input Validation / Zod | 8 |
| Filtering / Sorting / Pagination | 8 |

เลือกคำตอบทีละข้อแล้วกดตรวจเพื่ออ่านเฉลยและเหตุผล เปลี่ยน TH/ENG ได้โดยคำตอบไม่หาย กรองตามบทหรือทบทวนข้อผิด และกดอ่านบทที่เกี่ยวข้องได้ คะแนนคิดเฉพาะข้อที่กดตรวจแล้ว

เมื่อชุดคำถามเปลี่ยน ระบบเก็บคำตอบเดิมเฉพาะกรณีคำถาม ตัวเลือก คำตอบที่ถูก และคำอธิบายตรงกันทั้งชุด หากไม่ตรงจะเริ่มข้อนั้นใหม่ ค่าภาษาและงานปฏิบัติไม่ถูกล้าง

## ปฏิบัติยังคงแพทเทิร์นมิดเทอม

ใช้ Countries & Cities, รหัสฝึก 68130500000, Express + MySQL2, DTO และข้อกำหนดจากใบงานเดิม ไม่ใช้ Products API หรือ Spring Boot แทนชุดฝึก

จุดต่างที่ต้องรักษา: ไม่มี timestamp, ตรวจ country_code OR name ซ้ำเองเพราะไม่มี UNIQUE, PUT ตามพฤติกรรมตัวตรวจมิดเทอมที่ส่ง field ที่เปลี่ยน และ DELETE 204 ไม่มี Body

เลือกอ่านใบงาน .md ก่อน แล้วฝึก Identity → GET List/Pagination → GET Detail/404 → POST/409 → PUT → DELETE ตรวจได้ทั้งเกณฑ์เดิมและเกณฑ์ตามข้อกำหนด เปิดเฉลยหรือดาวน์โหลด ZIP ได้

โค้ดในบทอ่านเป็นตัวอย่างเพื่อความเข้าใจ ไม่ใช่ทุกตัวอย่างจะรันใน adapter ของเว็บได้ โหมดเว็บรองรับ SQL และ Express เฉพาะขอบเขต Countries ฝึกกับ Node/MySQL จริงได้จาก ZIP ตาม RUN-LOCALLY.md

## จุดที่อธิบายให้ถูกต้องเพิ่มเติมจากตัวอย่างในสไลด์

- ใช้ limit หลังตรวจ/จำกัดค่าแล้วคำนวณ offset ไม่ใช้ pageSize ดิบที่อาจต่างกัน
- page=2 ต้องมีหน้าก่อนหน้า ตามสูตร hasPrevPage=page>1
- Array ที่เพิ่ม property ชื่อ totalItems เองจะไม่ส่ง property นั้นผ่าน JSON.stringify(array) ต้องจัด object envelope
- await เป็นการรอผลของ async function ไม่ได้ทำให้ loop หนักเลิกบล็อก Event Loop
- mysql2 query(sql, values) ใช้การ format/escape; execute(sql, values) ใช้ server-side prepared statement
- Express 5 รับ rejection ของ Promise ที่ handler คืนให้อัตโนมัติ; Express 4 ต้องส่ง next(err) หรือ wrapper ส่วน callback ที่แยกออกจาก Promise ยังต้องจัดการเอง
- แยก Layered System ใน REST ออกจากโครงสร้าง Controller/Service/Repository แม้ทั้งสองแนวคิดเกี่ยวกับการแยกหน้าที่

แหล่งตรวจทานเพิ่มเติม:

- https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop
- https://sidorares.github.io/node-mysql2/docs/documentation/prepared-statements
- https://expressjs.com/en/guide/error-handling.html
- https://www.rfc-editor.org/rfc/rfc9110.html

## ธีมและข้อมูลส่วนตัว

กด “โหมดมืด / โหมดสว่าง” ด้านบนเพื่อสลับ Dark/Light ปุ่มบอกโหมดที่จะเปลี่ยนไป เริ่มต้นตามธีมเครื่องและจำค่าที่เลือกไว้ ทุกหน้ารวมถึงวิธีใช้ใช้ธีมเดียวกัน

ข้อมูลอ่าน คำตอบ โค้ด และผลฝึกเก็บในเบราว์เซอร์นี้ ไม่ sync ข้ามอุปกรณ์ ผู้ใช้โปรไฟล์เดียวกันเห็นข้อมูลร่วมกัน ก่อนเปลี่ยนเครื่องให้ส่งออก ZIP ของโปรเจกต์ที่ต้องการเก็บ


## ปรับการใช้งานหลังตรวจเว็บ

บทอ่านรวม 54 เรื่องทฤษฎี + 5 เรื่องแพทเทิร์นมิดเทอม หัวข้อซ้ำรวมเป็นเรื่องเดียวแต่เก็บรายละเอียดเดิม: REST/Constraints, Prisma Schema/Types, Workflow/Config, CRUD/ผลลัพธ์หลายรายการ, JWT โครงสร้าง/Signing, Claims, JWKS/Lifecycle, Validation purpose, optional/default/catch, Query/coercion และ Filtering/Pagination

- มือถือยุบรายการเลือกบทได้ ตัวอย่างยังแสดงทันที และแต่ละบทบอกจำนวนเรื่องที่อ่านแล้ว
- หัวข้อที่รวมจะนับว่าอ่านครบจากข้อมูลเก่าเมื่ออ่านครบทุกหัวข้อเดิมที่รวมกัน; เรื่องล่าสุดที่ใช้ชื่อเดิมจะพาไปหัวข้อใหม่ให้
- ทฤษฎีจำหมวด ตัวกรอง ภาษาและตำแหน่งข้อ ปุ่มอ่านเนื้อหาพาไปเรื่องของข้อนั้นโดยตรง และมีปุ่มกลับข้อเดิมแม้รีเฟรชระหว่างอ่าน
- ตอบผิดแล้วกดลองข้อนี้ใหม่ได้ คะแนนครั้งแรกแยกจากผลทบทวน; ข้อที่เคยผิดยังเปิดทบทวนได้แม้แก้ถูกแล้ว
- ผลสรุปรายบทอยู่ใต้ข้อสอบ มีคะแนนครั้งแรก ความคืบหน้า จำนวนที่แก้ถูกและเรื่องที่ควรอ่าน; เมื่อครบ 60 ข้อเปิดสรุปให้อัตโนมัติ
- คะแนนปฏิบัติแยกโหมดฝึก/สอบ/แก้บั๊กและเกณฑ์เดิม ประวัติเก็บเหมือนเดิมแต่ยุบไว้เป็นส่วนรอง
- ปุ่มส่งออกโค้ด ZIP อยู่หน้าปฏิบัติเท่านั้น สำรองโค้ดของโหมดที่เลือก ไม่รวมคำตอบทฤษฎี/ความคืบหน้าการอ่าน
- Dark/Light และวิธีใช้ยังเข้าถึงได้จากด้านบนทุกหน้า
