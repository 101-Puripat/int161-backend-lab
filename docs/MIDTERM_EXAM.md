> ฉบับฝึกอิงใบงานมิดเทอมที่แนบมา ใช้รหัสฝึก `68130500000` และชื่อ `INT161 Learner`
> หัวข้อ โจทย์ รูปแบบ API ตัวอย่าง JSON และคะแนนคงตามต้นฉบับ เอกสารส่วนท้ายอธิบายวิธีใช้ในเว็บ

# 🌍 ใบงานข้อสอบปฏิบัติการ: INT161 Basic Backend Development
## ระบบบริการข้อมูลประเทศและเมืองทั่วโลก (World Countries & Cities Service)
### รายวิชา: INT161 Basic Backend Development

---

## 📌 1. รายละเอียดทั่วไปและการจัดสรรเวลา (Exam Overview)

* **ระดับผู้เข้าสอบ:** Beginner (ระดับเริ่มต้น)
* **ระยะเวลาสอบ:** 2 ชั่วโมง (120 นาที)
* **Framework / Modules:**
  * Node.js (v18+) (ES Module: `"type": "module"`)
  * Express.js (v5.x)
  * MySQL2 Driver (`mysql2/promise`)
  * HTTP-Status (`http-status`)

* **คะแนนรวม:** 110 คะแนน (คิดคะแนนเต็ม 100 คะแนน)
* **การส่งงาน:** บีบอัดโฟลเดอร์โครงงาน (ตัดโฟลเดอร์ `node_modules` ออก) ตั้งชื่อตามรหัสนักศึกษา เช่น `68130500000_exam.zip` และส่งเข้าระบบ

---

## ⏱️ แนะนำการจัดสรรเวลาทำข้อสอบ (Time Allocation - 120 นาที)

| ช่วงเวลา | กิจกรรม | เป้าหมาย |
| :--- | :--- | :--- |
| **00:00 - 00:15 (15 นาที)** | เตรียมความพร้อม | นำเข้าฐานข้อมูล `init-database.sql`, ตั้งค่า `db-config.js`, รัน Server และทำ Endpoint `/student-info` (รับ query `ip` และ `time`) |
| **00:15 - 00:45 (30 นาที)** | ข้อ 1: GET Countries (List) | พัฒนา Query รองรับ Pagination (`page`/`limit`) และแปลง Summary DTO |
| **00:45 - 01:05 (20 นาที)** | ข้อ 2: GET Country (Detail) | พัฒนา Detail DTO พร้อมดึงรายการเมืองในประเทศ และดักจับ 404 Not Found |
| **01:05 - 01:30 (25 นาที)** | ข้อ 3: POST Country (Create & Duplicate) | สร้างข้อมูลประเทศใหม่ และ **เขียนโค้ด Query เช็ค duplicate country_code/name คืน 409 Conflict** |
| **01:30 - 01:45 (15 นาที)** | ข้อ 4 & 5: PUT & DELETE | พัฒนาการแก้ไขข้อมูล (PUT) และการลบข้อมูล (DELETE คืน 204 No Content) |
| **01:45 - 02:00 (15 นาที)** | ตรวจสอบด้วย Test Runner | รันคำสั่ง `node tests/test-runner.mjs` แบบ Offline ตรวจผลคะแนน และบีบอัดไฟล์ส่ง |

---

## 🗄️ 2. โครงสร้างฐานข้อมูล (Database Schema)

ฐานข้อมูลชื่อ: `world_db` ประกอบด้วย 2 ตารางที่มีความสัมพันธ์แบบ 1:N (`countries` 1 : N `cities`)

```
+-------------------+           +-----------------------+
|     countries     | 1       N |        cities         |
+-------------------+-----------+-----------------------+
| PK id             |<----+     | PK id                 |
|    country_code   |     +-----| FK country_id         |
|    name           |           |    name               |
|    continent      |           |    district           |
|    region         |           |    population         |
|    surface_area   |           |    is_capital         |
|    population     |           |    created_at         |
|    head_of_state  |           +-----------------------+
|    created_at     |
+-------------------+
```

### 2.1 ตาราง `countries` (ข้อมูลประเทศ)
> [!IMPORTANT]
> **ข้อกำหนดพิเศษ:** ในตาราง `countries` ฟิลด์ `country_code` และ `name` **จะไม่มีการสร้าง UNIQUE Constraint ในระดับ Database Schema** ทั้งนี้เพื่อให้นักศึกษาเขียนโค้ดตรวจสอบข้อมูลซ้ำ (Duplicate Check) ในระดับ Application Logic เอง เมื่อตรวจพบข้อมูลซ้ำให้ส่ง HTTP Status `409 Conflict`

| คอลัมน์ | ชนิดข้อมูล | Constraint | คำอธิบาย |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | PK, AUTO_INCREMENT | รหัสอ้างอิงประเทศ |
| `country_code` | `VARCHAR(3)` | NOT NULL | รหัสประเทศ 3 ตัวอักษร เช่น 'THA', 'JPN', 'USA' *(ไม่มี UNIQUE ใน DB)* |
| `name` | `VARCHAR(100)` | NOT NULL | ชื่อประเทศ เช่น 'Thailand', 'Japan' *(ไม่มี UNIQUE ใน DB)* |
| `continent` | `VARCHAR(50)` | NOT NULL | ทวีป เช่น 'Asia', 'Europe', 'North America' |
| `region` | `VARCHAR(100)` | NOT NULL | ภูมิภาคย่อย เช่น 'Southeast Asia', 'Eastern Asia' |
| `surface_area` | `DECIMAL(12, 2)` | NOT NULL | พื้นที่ประเทศ (ตารางกิโลเมตร) |
| `population` | `BIGINT` | NOT NULL | จำนวนประชากรของประเทศ |
| `head_of_state` | `VARCHAR(100)` | NULL | ประมุขแห่งรัฐ (เช่น 'King Rama X', 'President ...') |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP | วันเวลาที่บันทึกข้อมูล |

### 2.2 ตาราง `cities` (ข้อมูลเมือง)
| คอลัมน์ | ชนิดข้อมูล | Constraint | คำอธิบาย |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | PK, AUTO_INCREMENT | รหัสเมือง |
| `name` | `VARCHAR(100)` | NOT NULL | ชื่อเมือง เช่น 'Bangkok', 'Tokyo' |
| `country_id` | `INT` | NOT NULL, FK -> countries(id) | รหัสประเทศที่เมืองนี้ตั้งอยู่ |
| `district` | `VARCHAR(100)` | NOT NULL | เขต/จังหวัด/มณฑล |
| `population` | `INT` | NOT NULL | ประชากรในเมือง |
| `is_capital` | `BOOLEAN` | NOT NULL, DEFAULT FALSE | เป็นเมืองหลวงหรือไม่ (`TRUE`/`FALSE`) |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP | วันเวลาที่บันทึกข้อมูล |

---

## 🔒 3. โครงสร้างโฟลเดอร์และการป้องกันการคัดลอก (Anti-Plagiarism)

1. **โครงสร้างโฟลเดอร์เฉพาะตัว:**
   * โฟลเดอร์ใน `src/` จะลงท้ายด้วยรหัสนักศึกษา เช่น `routes-68130500000`, `services-68130500000`, `repositories-68130500000` ฯลฯ
   ```
   exam-68130500000/
   ├── student.json
   ├── package.json
   └── src/
       ├── app.js
       ├── configs-68130500000/
       │   └── db-config.js
       ├── mappers-68130500000/
       │   ├── api-response.js
       │   └── entity-dto-mapper.js
       ├── middlewares-68130500000/
       │   └── pagination-middleware.js
       ├── repositories-68130500000/
       │   └── repository.js
       ├── routes-68130500000/
       │   └── route.js
       └── services-68130500000/
           └── service.js
   ```
2. **คอมเมนต์บรรทัดแรกในไฟล์ `.js` ทุกไฟล์:**
   ```javascript
   // 68130500000 - INT161 Learner
   ```
3. **Endpoint Prefix เฉพาะบุคคล:**
   * ทุก Endpoint ของนักศึกษาจะต้องขึ้นต้นด้วย `/api/68130500000/...` เสมอ

---

## 🌐 4. มาตรฐาน API และ Response Envelope (ไม่มี timestamp)

> [!NOTE]
> Response Body ทุก Endpoint **จะต้องไม่มีฟิลด์ timestamp**

### 4.1 ข้อมูลเดี่ยว (Single Item) หรือ Success ทั่วไป
```json
{
  "success": true,
  "data": { ... }
}
```

### 4.2 ข้อมูลแบบแบ่งหน้า (Paginated List)
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### 4.3 กรณีเกิดข้อผิดพลาด (Error Envelope)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Country with id '99999' was not found"
  }
}
```

---

## 📋 5. รายการ Endpoints ที่ต้องพัฒนา (Required Endpoints)

### 2.1 ระบบระบุตัวตน (Identity Verification) - 10 คะแนน
* **Method:** `GET`
* **Path:** `/api/68130500000/student-info`
* **Query Parameters (ส่งโดยโปรแกรมตรวจข้อสอบ):**
  * `ip`: IP Address ของเครื่องที่ใช้สอบ เช่น `?ip=192.168.1.100` (หรือ `127.0.0.1`)
  * `time`: วันเวลาที่ทำการทดสอบ เช่น `?time=2026-10-20T15:30:00`
* **Status:** `200 OK`
* **Response Body (นำค่า `ip` และ `time` จาก `req.query` มาแสดงใน `data`):**
```json
{
  "success": true,
  "data": {
    "studentId": "68130500000",
    "name": "INT161 Learner",
    "secretKey": "68SK00000",
    "ip": "192.168.1.100",
    "time": "2026-10-20T15:30:00"
  }
}
```

---

### 2.2 บริการข้อมูลประเทศ (Countries API) - 100 คะแนน

#### 1) [GET] รายการประเทศแบบแบ่งหน้า (Pagination & Summary DTO) (20 คะแนน)
* **Endpoint:** `/api/68130500000/countries`
* **Query Parameters:**
  * `page`: หมายเลขหน้า (default: 1)
  * `limit`: จำนวนข้อมูลต่อหน้า (default: 10)
* **การแปลง Summary DTO:**
  ข้อมูลใน `data` แสดงเฉพาะฟิลด์สรุป:
  `id`, `countryCode`, `name`, `continent`, `population`
* **Response Body (ไม่มี timestamp):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "countryCode": "THA",
      "name": "Thailand",
      "continent": "Asia",
      "population": 71600000
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

#### 2) [GET] ดูรายละเอียดประเทศตาม ID (Detail DTO) (20 คะแนน)
* **Endpoint:** `/api/68130500000/countries/:id`
* **Status:** `200 OK` เมื่อพบข้อมูล หรือ `404 Not Found` หากไม่พบ ID
* **Response Body (Detail DTO - ไม่มี timestamp):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "countryCode": "THA",
    "name": "Thailand",
    "continent": "Asia",
    "region": "Southeast Asia",
    "surfaceArea": 513120.00,
    "population": 71600000,
    "headOfState": "King Maha Vajiralongkorn",
    "cities": [
      {
        "id": 1,
        "name": "Bangkok",
        "district": "Bangkok",
        "population": 10539000,
        "isCapital": true
      }
    ]
  }
}
```

---

#### 3) [POST] เพิ่มประเทศใหม่ & ตรวจสอบข้อมูลซ้ำในระดับโค้ด (25 คะแนน)
> [!CAUTION]
> ตาราง `countries` ในฐานข้อมูล **ไม่มี UNIQUE Constraint** ที่ `country_code` และ `name`
> นักศึกษาจะต้องเขียนโค้ดใน Service/Repository เพื่อ Query ตรวจสอบก่อนว่า `country_code` หรือ `name` นี้มีอยู่ในระบบแล้วหรือไม่
> - หากมีข้อมูลซ้ำ: ให้ส่งคืน HTTP Status `409 Conflict`
> - หากไม่ซ้ำ: ให้ทำการ INSERT และส่งคืน `201 Created`

* **Endpoint:** `/api/68130500000/countries`
* **Request Body:**
```json
{
  "country_code": "ISL",
  "name": "Iceland",
  "continent": "Europe",
  "region": "Nordic Countries",
  "surface_area": 103000.00,
  "population": 372000,
  "head_of_state": "President Halla Tomasdottir"
}
```
* **Success Status:** `201 Created` พร้อมคืน Object ที่สร้าง
* **Duplicate Status:** `409 Conflict` หากรหัสประเทศหรือชื่อประเทศซ้ำ:
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_RESOURCE",
    "message": "Country with code 'ISL' or name 'Iceland' already exists"
  }
}
```

---

#### 4) [PUT] แก้ไขข้อมูลประเทศ (20 คะแนน)
* **Endpoint:** `/api/68130500000/countries/:id`
* **Status:** `200 OK` เมื่อแก้ไขสำเร็จ หรือ `404 Not Found` หากไม่พบ ID
* **Response Body:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "countryCode": "THA",
    "name": "Thailand",
    "continent": "Asia",
    "region": "Southeast Asia",
    "surfaceArea": 513120.00,
    "population": 72000000,
    "headOfState": "King Maha Vajiralongkorn"
  }
}
```

---

#### 5) [DELETE] ลบประเทศ (15 คะแนน)
* **Endpoint:** `/api/68130500000/countries/:id`
* **Status:** `204 No Content` เมื่อลบสำเร็จ (ไม่มี Response Body) หรือ `404 Not Found` หากไม่พบ ID

---

## 🧪 6. การทดสอบแบบ Offline ด้วย Test Runner

นักศึกษาสามารถรันคำสั่งทดสอบในเครื่องตนเองได้ตลอดเวลาโดยไม่ต้องใช้อินเทอร์เน็ต:
```bash
node tests/test-runner.mjs 68130500000
```
ระบบจะส่งค่า query parameter `ip` และ `time` เข้ามาทดสอบที่ endpoint `/student-info` และทดสอบทุกข้อโดยอัตโนมัติ

---

## 📊 7. เกณฑ์การให้คะแนน (Scoring Rubric - 110 คะแนน)

| ส่วนที่ | ข้อที่ | รายการประเมิน | คะแนน |
| :---: | :---: | :--- | :---: |
| **2.1** | - | **ระบบระบุตัวตน (Identity Verification)** ผ่าน `/student-info` รับ query parameter `ip` และ `time` นำมาแสดงใน response body ถูกต้องตรงตาม Secret Key | **10** |
| **2.2** | 1 | **[GET] Countries List** Pagination (`page`/`limit`) และแปลง Summary DTO | **20** |
| **2.2** | 2 | **[GET] Country Detail** คืน Detail DTO ครบถ้วนพร้อมรายการเมือง และดักจับ 404 เมื่อไม่พบ ID | **20** |
| **2.2** | 3 | **[POST] Country Create & Duplicate Check** สร้างข้อมูลสำเร็จ (201 Created) และ **เขียนโค้ดดักจับ Duplicate country_code/name (409 Conflict)** | **25** |
| **2.2** | 4 | **[PUT] Country Update** แก้ไขข้อมูลสำเร็จ คืน 200 OK และดักจับ 404 เมื่อไม่พบ ID | **20** |
| **2.2** | 5 | **[DELETE] Country Remove** ลบข้อมูลสำเร็จ คืน 204 No Content และดักจับ 404 เมื่อไม่พบ ID | **15** |
| | | **คะแนนรวมทั้งหมด** | **110** |


## 8. วิธีใช้กับเว็บฝึกนี้

1. เลือกโหมด **จำลองสอบ** เพื่อใช้โครงไฟล์ตั้งต้นที่มาจากชุดข้อสอบเดิม พร้อมจุด `YOUR CODE HERE` และโค้ดที่ต้องแก้ให้ตรงโดเมน
2. เปิด **โจทย์ .md** อ่านใบงานฉบับนี้ แล้วแก้ไฟล์ใน Explorer หรือช่องเปลี่ยนไฟล์
3. ในเว็บไม่ต้องเตรียม MySQL เอง กดรันโค้ดแล้วลองเรียก API ได้จากแท็บลองเรียก API
4. เลือกตรวจเกณฑ์ตัวตรวจเดิม หรือชุดตรวจตามข้อกำหนด แล้วดู Request, Status และ JSON ที่ได้จริง
5. เปิด **เฉลย** เพื่ออ่านโค้ดครบทุกไฟล์ หรือดาวน์โหลด ZIP เฉลยแยกจากผลงานที่กำลังเขียน
6. ส่งออกโปรเจกต์เมื่ออยากทดสอบกับ Express/MySQL จริงในเครื่อง โดยทำตาม `RUN-LOCALLY.md`

มีไฟล์เปล่า error-handler.js เพิ่มให้สำหรับเขียน Error Handler และปรับ DB config ให้รับ environment variables สำหรับรันจริง

### สิ่งที่ต้องแก้จากไฟล์ตั้งต้น

- `src/app.js` เชื่อม Router, Middleware, Identity และ Error Handler
- `configs-68130500000/db-config.js` ตั้งค่าฐานข้อมูลเมื่อรันจริง
- `routes-68130500000/route.js` รับค่าจาก Request และส่ง Status/Response ให้ตรงโจทย์
- `services-68130500000/service.js` ส่ง pagination/view ต่อให้ Repository และ Mapper
- `repositories-68130500000/repository.js` เปลี่ยนชื่อตาราง คีย์ SQL และตรวจข้อมูลซ้ำ
- `mappers-68130500000/entity-dto-mapper.js` เปลี่ยนฟิลด์สินค้าในโค้ดตั้งต้นให้เป็นฟิลด์ประเทศ
- `middlewares-68130500000/pagination-middleware.js` กำหนดค่าเริ่มต้นตามโจทย์
- เพิ่ม Error Handler สำหรับ 404 และ 409 พร้อม Error Envelope ที่ไม่มี timestamp

### ข้อแตกต่างของสภาพแวดล้อมฝึก

- เว็บรัน JavaScript ผ่าน adapter ของ Express/MySQL2 และฐานข้อมูลจำลอง รองรับคำสั่งพื้นฐานของชุดนี้
- ZIP ส่งออกใช้ Express และ MySQL2 จริง พร้อมฐานข้อมูล Docker สำหรับฝึกโดยเฉพาะ
- โครงเริ่มต้นในโหมดจำลองสอบอิงไฟล์ที่แจกตอนสอบ โหมดฝึกทีละข้อมี TODO และ Error Handler ช่วยเริ่มต้นเพิ่มเติม
- ตัวตรวจเดิมยอมรับบางเงื่อนไขกว้างกว่าใบงาน เช่น duplicate 400/409 และ DELETE 200/204 ชุดตรวจตามข้อกำหนดตรวจ 409 และ 204
- ตัวตรวจ Node ใน ZIP รัน `npm test` หรือ `node tests/test-runner.mjs 68130500000` จากโฟลเดอร์โปรเจกต์ หลังเปิด Server แล้ว
- ข้อมูลประเทศเป็นข้อมูลตัวอย่างตามโจทย์ ใช้เพื่อฝึกและตรวจเทส


## เนื้อหาเชื่อมโยงสำหรับเตรียมสอบ (เพิ่มเติมจากใบงาน)

- HTTP/REST และ Express: ตาม Request → Route → Service → Repository แล้วกลับเป็น Response; ใช้ params/query/body ให้ถูก
- MySQL2: await Query, อ่าน [rows, fields], ใช้ SQL parameters และใช้ insertId หลังสร้าง
- Error Handling: AppError → Global handler ที่วางท้าย; เลือก Status และ Error Envelope ตามใบงานนี้
- DTO: แยก Entity ออกจาก Summary/Detail; ชื่อ Field และชนิด Boolean/Number ต้องตรง
- Pagination: ใช้ limit ที่ตรวจแล้วคำนวณ offset, ORDER BY ให้แน่นอน และ COUNT เงื่อนไขเดียวกับรายการ

Week 8–9 ใช้ฝึกหลักร่วมเหล่านี้ได้ แต่ชุดนี้ยังคง Countries & Cities และเกณฑ์มิดเทอมเดิม โดยเฉพาะไม่มี timestamp, PUT ที่ตัวตรวจส่งเฉพาะ field ที่เปลี่ยน, country_code/name ไม่มี UNIQUE และต้องตรวจซ้ำเองด้วย OR ไม่เพิ่ม Spring Boot หรือเปลี่ยน JSON ตามอีกชุด

อ่านคำอธิบายเต็มในเว็บที่หมวดอ่านเนื้อหา: MySQL, Error Handling, DTO และ Filtering/Pagination หรือเลือก “แพทเทิร์นข้อสอบมิดเทอม” ท้ายสุด แล้วเปิดเรื่อง “เชื่อม Week 8–9 กับมิดเทอมโดยไม่ปนข้อกำหนด”
