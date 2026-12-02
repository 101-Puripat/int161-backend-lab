# เฉลยอ้างอิง INT161 มิดเทอม

อ่านคู่กับ MIDTERM_EXAM.md ใช้รหัสฝึก 68130500000

## src/app.js

ประกอบ Express, Middleware และ Router เข้าด้วยกัน พร้อมเปิด Server

```javascript
// 68130500000 - INT161 Learner
// INT161 Practice — ใช้รหัสฝึก ไม่ใช่ข้อมูลส่วนตัว
import express from 'express';
import countryRouter from './routes-68130500000/route.js';
import { errorHandler } from './middlewares-68130500000/error-handler.js';
const app = express();
app.use(express.json());

app.get('/api/68130500000/student-info', (req, res) => {
  res.json({ success: true, data: {
    studentId: '68130500000', name: 'INT161 Learner', secretKey: '68SK00000',
    ip: req.query.ip, time: req.query.time
  }});
});

app.use('/api/68130500000/countries', countryRouter);
app.use(errorHandler);
app.listen(3000, () => console.log('INT161 Practice พร้อมทำงาน'));

```

## src/configs-68130500000/db-config.js

เชื่อมต่อฐานข้อมูลผ่าน MySQL2 pool

```javascript
// 68130500000 - INT161 Learner
import mysql from 'mysql2/promise';
// เว็บฝึกใช้ adapter จำลอง เมื่อ Export จะใช้ MySQL2 จริง
const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'practice',
  password: process.env.DB_PASSWORD || 'practice',
  database: process.env.DB_NAME || 'world_db'
});
export default db;

```

## src/routes-68130500000/route.js

รับ Request ส่งต่อให้ Service และกำหนด HTTP Response

```javascript
// 68130500000 - INT161 Learner
import express from 'express';
import * as service from '../services-68130500000/service.js';
import { paginationMiddleware } from '../middlewares-68130500000/pagination-middleware.js';
import { apiResponse } from '../mappers-68130500000/api-response.js';
const router = express.Router();
router.get('/', paginationMiddleware, async (req, res) => {
  const data = await service.getAllObjects(req.pagination);
  apiResponse(res, data, req.pagination);
});
router.get('/:id', async (req, res) => {
  apiResponse(res, await service.getObject(req.params.id));
});
router.post('/', async (req, res) => {
  apiResponse(res, await service.createObject(req.body), null, 201);
});
router.put('/:id', async (req, res) => {
  apiResponse(res, await service.updateObject(req.params.id, req.body));
});
router.delete('/:id', async (req, res) => {
  await service.removeObject(req.params.id);
  res.status(204).end();
});
export default router;

```

## src/services-68130500000/service.js

ประสานการทำงาน ดึงข้อมูล และแปลง DTO

```javascript
// 68130500000 - INT161 Learner
import * as repo from '../repositories-68130500000/repository.js';
import { toSummaryDTO, toDetailDTO } from '../mappers-68130500000/entity-dto-mapper.js';
export async function getAllObjects(pagination) {
  const { rows, total } = await repo.findAll(pagination);
  return { rows: rows.map(toSummaryDTO), total };
}
export async function getObject(id) {
  const country = await repo.findOne(id);
  const cities = await repo.findCities(id);
  return toDetailDTO(country, cities);
}
export async function createObject(data) {
  return toDetailDTO(await repo.create(data));
}
export async function updateObject(id, data) {
  return toDetailDTO(await repo.update(id, data));
}
export async function removeObject(id) { return repo.remove(id); }

```

## src/repositories-68130500000/repository.js

ติดต่อฐานข้อมูลด้วย SQL และตรวจว่าพบข้อมูลหรือไม่

```javascript
// 68130500000 - INT161 Learner
import db from '../configs-68130500000/db-config.js';
import { AppError } from '../middlewares-68130500000/error-handler.js';
export async function findAll({ limit, offset }) {
  const [rows] = await db.query('SELECT * FROM countries ORDER BY id ASC LIMIT ? OFFSET ?', [limit, offset]);
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM countries');
  return { rows, total };
}
export async function findOne(id) {
  const [rows] = await db.query('SELECT * FROM countries WHERE id = ?', [id]);
  if (!rows.length) throw new AppError("Country with id '" + id + "' was not found", 404, 'NOT_FOUND');
  return rows[0];
}
export async function findCities(countryId) {
  const [rows] = await db.query('SELECT * FROM cities WHERE country_id = ? ORDER BY id ASC', [countryId]);
  return rows;
}
export async function create(data) {
  const [duplicates] = await db.query('SELECT * FROM countries WHERE country_code = ? OR name = ?', [data.country_code, data.name]);
  if (duplicates.length) throw new AppError("Country with code '" + data.country_code + "' or name '" + data.name + "' already exists", 409, 'DUPLICATE_RESOURCE');
  const [result] = await db.query('INSERT INTO countries SET ?', [data]);
  return findOne(result.insertId);
}
export async function update(id, data) {
  await findOne(id);
  await db.query('UPDATE countries SET ? WHERE id = ?', [data, id]);
  return findOne(id);
}
export async function remove(id) {
  await findOne(id);
  return db.query('DELETE FROM countries WHERE id = ?', [id]);
}

```

## src/mappers-68130500000/entity-dto-mapper.js

เลือกและเปลี่ยนชื่อฟิลด์ก่อนส่งให้ผู้เรียก API

```javascript
// 68130500000 - INT161 Learner
export function toSummaryDTO(c) {
  return { id: c.id, countryCode: c.country_code, name: c.name,
    continent: c.continent, population: Number(c.population) };
}
export function toDetailDTO(c, cities) {
  const result = { ...toSummaryDTO(c), region: c.region,
    surfaceArea: Number(c.surface_area), headOfState: c.head_of_state };
  if (cities !== undefined) result.cities = cities.map(city => ({
    id: city.id, name: city.name, district: city.district,
    population: city.population, isCapital: Boolean(city.is_capital)
  }));
  return result;
}

```

## src/mappers-68130500000/api-response.js

ห่อ Response เป็น success/data และ Pagination

```javascript
// 68130500000 - INT161 Learner
export function apiResponse(res, data, pagination = null, status = 200) {
  // ฟังก์ชันช่วยที่ให้มา: data ของรายการเป็น { rows, total }
  if (!pagination) return res.status(status).json({ success: true, data });
  const { page, limit } = pagination;
  return res.status(status).json({
    success: true,
    data: data.rows,
    pagination: {
      total: data.total, page, limit,
      totalPages: Math.ceil(data.total / limit),
      hasNextPage: page * limit < data.total,
      hasPrevPage: page > 1
    }
  });
}

```

## src/middlewares-68130500000/pagination-middleware.js

อ่าน page/limit แล้วคำนวณ offset

```javascript
// 68130500000 - INT161 Learner
export function paginationMiddleware(req, res, next) {
  const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10) || 10));
  req.pagination = { page, limit, offset: (page - 1) * limit };
  next();
}

```

## src/middlewares-68130500000/error-handler.js

แปลง Error เป็น HTTP Status และ JSON

```javascript
// 68130500000 - INT161 Learner
export class AppError extends Error {
  constructor(message, statusCode = 500, errorCode = 'INTERNAL_SERVER_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}
export function errorHandler(err, req, res, next) {
  res.status(err.statusCode || 500).json({
    success: false,
    error: { code: err.errorCode || 'INTERNAL_SERVER_ERROR', message: err.message }
  });
}

```

## student.json

ข้อมูลผู้ฝึก

```json
{
  "studentId": "68130500000",
  "name": "INT161 Learner",
  "secretKey": "68SK00000"
}
```
