# ใบงานฝึกไฟนอล INT161 — Products & Brands

ชุดฝึกนี้เรียบเรียงตาม Topics ล่าสุดของอาจารย์ ไม่ใช่ข้อสอบจริงหรือ Template ที่จะแจกในห้องสอบ ข้อมูลที่ยืนยันคือ MCQ 55 ข้อ Single Choose เวลา 60 นาที Close Book และปฏิบัติใช้ Prisma Pagination/Filtering/Relations, Input Validation และ Exception Handler พร้อม Project Template

อาจารย์ยังไม่ได้ระบุเวลา คะแนนย่อย Domain/Endpoint ชนิด ID หรือ JSON contract ของปฏิบัติ จึงใช้กฎด้านล่างเป็น **สัญญาของชุดฝึกนี้เท่านั้น** ไม่กำหนดเวลา 120 นาทีแบบมิดเทอมให้ไฟนอล

## 1. Template และสิ่งที่ต้องทำ

Template ฝึกมี Express 5, Prisma 7, MySQL/Driver Adapter, MySQL2 และ Zod 4 พร้อม schema/seed และ Routing ให้แล้ว แก้ 3 ไฟล์:

- src/schemas.js — Zod สำหรับ params/query/create/update
- src/service.js — Prisma Queries, Relations, CRUD และข้อมูลสำหรับ Response
- src/errors.js — AppError และ Global Exception Handler

ใช้โครง Route → Validation → Service → Prisma → MySQL และ Error Handler ท้ายสุด ตามแนวแบ่งส่วนของมิดเทอม ชุดฝึกใช้ adapter-mariadb เชื่อม MySQL ตามไฟล์ Prisma ตัวอย่างเดิม ส่วน MySQL2 ใช้ seed **วันสอบใช้ adapter/version/import ของ Template ที่แจกจริง** ไม่คาดเดาว่าชื่อเหมือนชุดฝึก

## 2. ฐานข้อมูล

brands: id Int PK, name String, country String

products: id Int PK auto increment, sku String unique, name String, brandId Int FK, price Decimal(10,2), stock Int, color String

Brand 1:N Product มี 3 แบรนด์และ 8 สินค้าใน seed แบรนด์ ID 3 ไม่มีสินค้า ราคาเริ่ม 100 ถึง 800 และมี stock=0 สำหรับทดสอบค่าขอบเขต ใช้ prisma.brands และ prisma.products ตามชื่อ Model ใน Template นี้

## 3. Endpoints

| Method / Path | งาน | สำเร็จ |
| --- | --- | --- |
| GET /api/final/brands | รายการแบรนด์ id ASC | 200 |
| GET /api/final/products | Filter, Pagination, nested brand | 200 |
| GET /api/final/products/:id | รายตัวพร้อม brand | 200 / 404 |
| POST /api/final/products | สร้างด้วย parsed body | 201 / 400 / 404 / 409 |
| PUT /api/final/products/:id | แก้เฉพาะ field ที่ส่ง (partial ตามชุดฝึกนี้) | 200 / 400 / 404 / 409 |
| DELETE /api/final/products/:id | ลบข้อมูลจริง | 204 Body ว่าง / 404 |

## 4. Zod และกฎรับข้อมูล

Path id ต้องแปลงเป็นจำนวนเต็มบวก page เริ่ม 1 default=1; limit อยู่ 1–100 default=5 query ที่รองรับเท่านั้น: page, limit, brandId, name, color, minPrice, maxPrice

brandId เป็นจำนวนเต็มบวก name และ color ต้อง trim แล้วไม่ว่าง Filter name/color ใช้ contains ตาม collation ของฐานข้อมูล minPrice/maxPrice ต้องเป็นตัวเลขไม่ติดลบ ส่งคู่กันหรือไม่ส่งทั้งคู่ ถ้าสลับขอบเขตให้ transform สลับค่าก่อนใช้ สอดคล้องแนวตัวอย่าง Prisma ในไฟล์เรียน

POST รับ sku String trim 3–50, name String trim 1–100, brandId JSON integer >0, price JSON number 0–99999999.99, stock JSON integer >=0 (ละได้แล้วใช้ 0), color String trim 1–30 ไม่รับ unknown keys ไม่แปลง price ใน Body ที่เป็น String ให้ผ่าน

PUT ละ writable field ได้ แต่ห้าม object ว่าง ห้าม reset stock เป็น default เมื่อไม่ได้ส่ง stock มา ต้องใช้ parsed output และไม่เขียนข้อมูลเมื่อ validation ไม่ผ่าน

## 5. Prisma Pagination / Filtering / Relations

- สร้าง where จาก Query ที่ผ่าน Zod แล้ว: brandId, name contains, color contains และ price gte/lte
- skip=(page−1)×limit; take=limit; orderBy id ASC
- findMany และ count ต้องใช้ where เดียวกัน จะใช้ $transaction แบบ array ตามตัวอย่างเรียนได้
- คืน nested brand เฉพาะ id/name ด้วย select หรือ include พร้อม nested select
- DTO สินค้ามี id, sku, name, price, stock, color, brand:{id,name}; price ต้องเป็น JSON number
- จัด data และ pagination เป็นคนละ field ไม่แปะ metadata ลง Array แล้วหวังว่า stringify จะส่งไปด้วย

ตัวอย่าง GET /api/final/products?page=2&limit=5:

```json
{"success":true,"data":[{"id":6,"sku":"LAB-006","name":"Beta Tablet","price":600,"stock":10,"color":"White","brand":{"id":2,"name":"Beta"}}],"pagination":{"page":2,"limit":5,"total":8,"totalPages":2,"hasNextPage":false,"hasPrevPage":true}}
```

ตัวอย่างย่อ data แสดงหนึ่งรายการ แต่หน้าจริงนี้ต้องคืน IDs 6,7,8 เมื่อใช้ seed จำนวน total มาจากผลหลังกรองทุกหน้า

## 6. Exception Handler

ใช้ (err, req, res, next) หลัง Router ส่ง JSON:

```json
{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid input","details":[{"field":"price","message":"..."}]}}
```

| กรณี | Status / code |
| --- | --- |
| Zod ไม่ผ่าน | 400 VALIDATION_ERROR พร้อม details array |
| JSON malformed ใน Express จริง | 400 INVALID_JSON |
| Product ไม่พบ | 404 PRODUCT_NOT_FOUND |
| Brand ไม่พบ | 404 BRAND_NOT_FOUND |
| Prisma P2002 / SKU ซ้ำ | 409 DUPLICATE_SKU |
| Prisma P2025 | 404 PRODUCT_NOT_FOUND |
| Prisma P2003 | 400 INVALID_RELATION |
| ปัญหาภายในไม่คาดคิด | 500 INTERNAL_ERROR และข้อความทั่วไป |

ห้ามส่ง stack, SQL หรือ secret ใน Response ตรวจ res.headersSent ก่อนตอบซ้ำ

## 7. วิธีฝึกและตรวจ

อ่านใบงาน → ทำ Schema → Query list/filter/page → Relations/detail → Mutation → Exception Handler แล้วกดตรวจเทสชุดฝึกในเว็บ เปิดชื่อเคสที่ไม่ผ่านเพื่ออ่านข้อคาดหวัง

โหมดเว็บใช้ JavaScript ของคุณจริง, Zod จริงที่เตรียมใน build และ Prisma/Express simulator เฉพาะขอบเขตชุดนี้ ไม่ใช่ MySQL Server หรือ Prisma Engine จริง ไม่รองรับ Prisma API ทุกตัวหรือ transaction isolation/rollback เต็มรูปแบบ การตรวจ malformed JSON streaming ใช้ชุด Node/Express จริง

ดาวน์โหลด ZIP โค้ดหรือ ZIP เฉลย มี FINAL_EXAM.md, RUN-LOCALLY.md, schema/seed, Docker Compose และตัวตรวจ HTTP เปิด Terminal ในโฟลเดอร์ ZIP ที่แตกแล้ว รัน npm run ready (ต้องมี Node 24 และ Docker Desktop) จากนั้นเปิดอีก Terminal รัน npm test

เกณฑ์ในเว็บเป็นเทสฝึกที่เราออกแบบ ไม่ใช่น้ำหนักคะแนนจริงของอาจารย์ ภาคปฏิบัตินี้ไม่เพิ่ม Authentication เป็นข้อบังคับ เพราะประกาศล่าสุดระบุหัวข้อนี้เฉพาะ MCQ
