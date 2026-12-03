import fs from 'node:fs/promises';
import {finalTasks,finalSeed} from '../src/content/final-project.mjs';
const json=value=>JSON.stringify(value,null,2);
const worksheet=`# ใบงานฝึกปฏิบัติ INT161 — Final Exam Practice

## ระบบจัดการสินค้าและแบรนด์ (Products & Brands Service)

ใบงานนี้สร้างเพื่อฝึกตามหัวข้อไฟนอลล่าสุด โดยใช้แพทเทิร์นมิดเทอม: สถานการณ์ → ตารางข้อมูล → Template → มาตรฐาน Response → โจทย์แยกข้อ → ตรวจเทส → Checklist มีเฉลยในเว็บและ ZIP แยก

**ไม่ใช่ข้อสอบจริงหรือ Project Template ที่อาจารย์จะแจก** ชื่อระบบ, endpoint, กฎข้อมูล และคะแนน 100 คะแนนเป็นเกณฑ์ของชุดฝึกนี้ อาจารย์ยังไม่ประกาศเวลา/คะแนนย่อย/Domain/Endpoint ของปฏิบัติ จึงไม่ยกเวลา 120 นาทีของมิดเทอมมากำหนดให้ไฟนอล

หัวข้อปฏิบัติที่ยืนยัน: Prisma Pagination, Data Filtering, Relations, Input Validation และ Exception Handler มี Template พร้อม Express, MySQL2/Adapter, Prisma และ Zod ส่วน Authentication/Authorization อยู่ใน MCQ จึงไม่เพิ่มเป็นข้อบังคับของปฏิบัติชุดนี้

## 1. สถานการณ์และสิ่งที่ต้องส่ง

คุณได้รับ Template API สำหรับร้านขายอุปกรณ์อิเล็กทรอนิกส์ ให้พัฒนาบริการค้นหาสินค้า อ่านข้อมูลพร้อมแบรนด์ เพิ่ม แก้ไข และลบข้อมูล โดยตรวจ input ก่อนเข้าฐานข้อมูลและตอบข้อผิดพลาดอย่างสม่ำเสมอ

แก้เพียง 3 ไฟล์ ไม่ต้องเขียน Router หรือเชื่อมฐานข้อมูลใหม่:

| ไฟล์ | สิ่งที่ต้องพัฒนา |
| --- | --- |
| src/schemas.js | paramsSchema, querySchema, createSchema, updateSchema |
| src/service.js | listProducts, getProduct, createProduct, updateProduct, deleteProduct |
| src/errors.js | AppError และ errorHandler(err, req, res, next) |

Template ให้ src/app.js, src/db.js, Prisma schema/config, seed, package.json และ Docker Compose แล้ว โครงทำงานคือ Route → Zod validation → Service → Prisma → MySQL และ Exception Handler ท้ายสุด

GET /api/final/brands เป็น endpoint ตัวอย่างที่ทำให้แล้ว ใช้ตรวจว่ารันได้ ไม่คิดคะแนน ไม่ต้องเพิ่มรหัสนักศึกษาหรือระบบ Login ชุดฝึกใช้ Prisma 7 + adapter-mariadb เชื่อม MySQL และ MySQL2 สำหรับ seed **วันสอบยึด adapter/version/import ของ Template ที่แจกจริง**

## 2. โครงสร้างฐานข้อมูลและข้อมูลเริ่มต้น

| ตาราง | ฟิลด์ |
| --- | --- |
| brands | id Int PK auto increment, name String, country String |
| products | id Int PK auto increment, sku String unique, name String, brandId Int FK, price Decimal(10,2), stock Int default 0, color String |

ความสัมพันธ์ Brand 1:N Product; ชื่อ Prisma Model คือ brands และ products ใช้ prisma.brands / prisma.products

แบรนด์: 1 = Alpha (TH), 2 = Beta (JP), 3 = No Products (TH) โดยแบรนด์ 3 ไม่มีสินค้า

| id | sku | name | brandId | price | stock | color |
| --- | --- | --- | --- | --- | --- | --- |
${finalSeed.products.map(p=>`| ${p.id} | ${p.sku} | ${p.name} | ${p.brandId} | ${p.price} | ${p.stock} | ${p.color} |`).join('\n')}

## 3. มาตรฐาน API และ Response Envelope

Base path: /api/final ใช้ JSON โดยไม่มี timestamp

- รายตัว / POST / PUT: {success:true,data:productDTO}
- รายการ: {success:true,data:productDTO[],pagination:{page,limit,total,totalPages,hasNextPage,hasPrevPage}}
- productDTO มี id, sku, name, price, stock, color และ brand:{id,name} เท่านั้นสำหรับข้อมูลแบรนด์ ไม่ส่ง country; price ต้องเป็น JSON number
- DELETE สำเร็จ: HTTP 204 และไม่มี response body
- Error ทุกกรณี: {success:false,error:{code,message,details:[]}}; details เป็น array เสมอ ข้อความ Zod ต่างเวอร์ชันได้ แต่ต้องบอก field และ message

ตัวอย่าง Error:

\`\`\`json
${json({success:false,error:{code:'VALIDATION_ERROR',message:'Invalid input',details:[{field:'page',message:'ค่าต้องเป็นจำนวนเต็มตั้งแต่ 1'}]}})}
\`\`\`

## 4. รายการโจทย์ที่ต้องพัฒนา — รวม 100 คะแนนฝึก

${finalTasks.map(t=>`### ข้อ ${t.title} — ${t.points} คะแนนฝึก

${t.method} ${t.endpoint}

${t.text}

ไฟล์ที่เกี่ยวข้อง: ${t.files.join(', ')}

${t.requirements.map((r,i)=>`${i+1}. ${r}`).join('\n')}

ตัวอย่าง Request:

\`\`\`http
${t.example.method} ${t.example.url}${t.example.body?'\nContent-Type: application/json\n\n'+json(t.example.body):''}
\`\`\`

ผลลัพธ์ที่ต้องได้${t.id==='create'?' (ID สร้างโดยฐานข้อมูล ไม่กำหนดเลขตายตัว)':''}:

\`\`\`${typeof t.expected==='string'?'text':'json'}
${typeof t.expected==='string'?t.expected:json(t.expected)}
\`\`\`
`).join('\n')}

## 5. กฎรับข้อมูลโดยละเอียด

| ส่วน | กฎ |
| --- | --- |
| Path id | coerce เป็นจำนวนเต็มบวก |
| Query page / limit | จำนวนเต็มบวก; default 1 / 5; limit ไม่เกิน 100 |
| Query brandId | จำนวนเต็มบวก optional |
| Query name / color | trim แล้ว 1–100 / 1–30 ตัวอักษร optional; contains ตาม collation ฐานข้อมูล |
| Query minPrice / maxPrice | coerce เป็นตัวเลขไม่ติดลบ ต้องส่งคู่กันหรือไม่ส่งทั้งคู่; ส่งกลับด้านให้สลับ |
| POST sku / name / color | string หลัง trim: 3–50 / 1–100 / 1–30 ตัวอักษร |
| POST brandId / price / stock | JSON integer >0 / JSON number 0–99999999.99 / JSON integer >=0; stock ละได้ default 0 |
| PUT | ฟิลด์เหมือน POST แต่ทุกฟิลด์ optional; ห้าม {}; ไม่เติม default ทับฟิลด์เดิม |
| Unknown keys | ปฏิเสธ query/body ที่มี key นอก schema |

Body ไม่ coerce string เป็น number: {"price":"999"} ต้องถูกปฏิเสธ ห้ามใช้ if(!value) จนปฏิเสธราคา/stock ที่เป็น 0 ให้ service ใช้ parsed output

skip=(page−1)×limit, take=limit, orderBy id ASC; findMany และ count ต้องใช้ where เดียวกัน; totalPages=Math.ceil(total/limit), hasNextPage=page×limit<total, hasPrevPage=page>1 หน้าเกินช่วงคืน [] แต่ยังเก็บ total เดิม แบรนด์ไม่มีสินค้าคืน total=0 และ totalPages=0

## 6. ตาราง Exception Handler

| กรณี | Status | code |
| --- | --- | --- |
| Zod ไม่ผ่าน | 400 | VALIDATION_ERROR |
| JSON malformed | 400 | INVALID_JSON |
| Product ไม่พบ / P2025 | 404 | PRODUCT_NOT_FOUND |
| Brand ไม่พบ | 404 | BRAND_NOT_FOUND |
| SKU ซ้ำ / P2002 | 409 | DUPLICATE_SKU |
| Foreign key / P2003 | 400 | INVALID_RELATION |
| ปัญหาภายในอื่น | 500 | INTERNAL_ERROR |

errorHandler ต้องมี 4 arguments ใช้ AppError สำหรับ 4xx; error ที่ไม่รู้จักตอบ message=Internal server error โดยไม่ส่ง stack/SQL/secret ถ้า res.headersSent ให้ next(err)

## 7. วิธีทำและรันเทสเหมือนมิดเทอม

1. อ่านใบงานก่อน แล้วกด “เริ่มทำข้อ 1” เลือกข้อจากแถบ 6 ข้อด้านบน
2. อ่านสิ่งที่ต้องทำและ Request/Response ด้านซ้าย กดชื่อไฟล์เพื่อไปยังโค้ดที่ต้องแก้
3. เริ่มทำ Schema กับ Exception Handler ที่ใช้ร่วมกัน แล้วทำ service ทีละ endpoint ถ้าติดให้เปิดคำใบ้ได้ 3 ระดับ
4. กด “รันโค้ด” เพื่อตรวจ syntax/import และดู Console; ใช้ “ลองเรียก API” เพื่อยิง request เอง หรือ “ข้อมูลฝึก” เพื่อดูฐานข้อมูลใน runtime
5. กด “ตรวจข้อนี้” เพื่อดูเฉพาะเคสของข้อที่เลือก เปิดเคสที่ไม่ผ่านเพื่ออ่าน Expected / Actual / Request และกลับไปยังโจทย์ที่เกี่ยวข้อง
6. PUT/DELETE มีข้อมูลทดสอบเตรียมให้แยกจาก POST จึงทำก่อน POST ได้; แต่ละรอบตรวจในเว็บเริ่มจาก seed ใหม่ การแก้โค้ดทำให้ผลเดิมเป็นผลของเวอร์ชันก่อน ต้องตรวจใหม่
7. กด “ตรวจทั้งชุด” เมื่อพร้อม: 31 เคส รวม 100 คะแนนฝึก แท็บเฉลยมีแนวคิดรายข้อและโค้ดเต็ม 3 ไฟล์ ดาวน์โหลด ZIP งาน/เฉลยได้

เทสตรวจผลการรันจริง ไม่ค้นคำในโค้ด: request ผ่าน Router/Validation/Service แล้วตรวจ status, JSON และข้อมูลที่บันทึก นอกจากนี้มีการเรียก errorHandler โดยตรงเพื่อตรวจ P2025/P2003/500 โดยไม่สร้าง endpoint ลับ

เว็บใช้ JavaScript และ Zod จริงใน Worker แต่ Express/Prisma เป็น simulator เฉพาะชุดนี้ ไม่ใช่ MySQL/Prisma Engine จริง ไม่รองรับ Prisma API ทุกตัวหรือ transaction isolation/rollback เต็มรูปแบบ การตรวจ malformed JSON streaming ใช้ Express จริงในชุด Node

## 8. รัน Template กับ Node / Prisma / MySQL จริง

ดาวน์โหลด ZIP แล้วแตกไฟล์ ต้องมี Node 24 และ Docker Desktop เปิด Terminal ในโฟลเดอร์ที่มี package.json:

\`\`\`sh
npm run ready
\`\`\`

คำสั่งเดียวติดตั้งแพ็กเกจ Generate Prisma เปิด MySQL ด้วย Compose เตรียม schema/seed และเริ่ม API บน port 3001 จากนั้นเปิด Terminal ที่สองในโฟลเดอร์เดิม:

\`\`\`sh
npm test
\`\`\`

ตรวจรายข้อด้วย npm test -- --group=list (ชื่อกลุ่ม: list, detail, create, update, delete, validation) ก่อนตรวจซ้ำหลังลอง API เองให้คืน seed ด้วย npm run seed ตารางในฐานข้อมูล int161_final_lab จะถูกแทนที่ ห้ามใช้ฐานข้อมูลฝึกนี้เก็บงานอื่น ตัวตรวจเรียกฐานข้อมูลเดียวกับ API เพื่อเตรียมและล้าง fixture

ZIP มี FINAL_EXAM.md, RUN-LOCALLY.md, schema/seed, Docker Compose และ test runner เฉลยเป็นอีก ZIP แยก อ่าน RUN-LOCALLY.md สำหรับค่าการเชื่อมต่อ

## 9. Checklist ก่อนจบการฝึก

- [ ] อ่านกฎ Query/Body/Response ครบและเข้าใจความต่าง 400 / 404 / 409 / 500
- [ ] ไม่แก้ชื่อ export หรือ Router ของ Template
- [ ] ใช้ parsed data, รับค่า 0 ได้, ปฏิเสธ unknown keys และข้อมูลผิดชนิด
- [ ] Filter และ count ใช้ where เดียวกัน; skip/take/orderBy ถูกต้อง
- [ ] DTO มี nested brand ตาม contract และ price เป็น number
- [ ] เพิ่ม/แก้/ลบเปลี่ยนข้อมูลจริง; ข้อมูลผิดไม่ถูกบันทึก
- [ ] DELETE ไม่มี body; error มีรูปแบบเดียวกันและไม่เผยข้อมูลภายใน
- [ ] รันตรวจทั้งชุดกับโค้ดล่าสุด แล้วสำรอง ZIP งาน

คะแนนและเคสทดสอบเป็นเครื่องมือฝึก ไม่รับประกันรูปแบบหรือความครอบคลุมของข้อสอบจริง
`;
await fs.writeFile(new URL('../docs/FINAL_EXAM.md',import.meta.url),worksheet);
console.log('Updated FINAL_EXAM.md from the six practice tasks');
