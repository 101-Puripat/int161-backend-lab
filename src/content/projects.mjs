export const STUDENT_ID='68130500000';
export function normalizeProjectFiles(files) {
  const folders = ['configs', 'routes', 'services', 'repositories', 'mappers', 'middlewares'];
  function rename(path) {
    for (const folder of folders) {
      path = path.replaceAll('/' + folder + '/', '/' + folder + '-' + STUDENT_ID + '/');
    }
    return path;
  }
  return Object.fromEntries(Object.entries(files).map(([path, source]) => {
    const target = rename(path);
    const content = path.endsWith('.js') ? rename(source) : source;
    return [target, content];
  }));
}
export const starterFiles={
 'src/app.js':`// INT161 Practice — ใช้รหัสฝึก ไม่ใช่ข้อมูลส่วนตัว
import express from 'express';
import countryRouter from './routes/route.js';
import { errorHandler } from './middlewares/error-handler.js';
const app = express();
app.use(express.json());

app.get('/api/68130500000/student-info', (req, res) => {
  // TODO: รับ ip และ time จาก query แล้วส่ง { success, data }
  res.status(501).json({ success: false, error: { message: 'ยังไม่ได้ทำ' } });
});

app.use('/api/68130500000/countries', countryRouter);
app.use(errorHandler);
app.listen(3000, () => console.log('INT161 Practice พร้อมทำงาน'));
`,
 'src/configs/db-config.js':`import mysql from 'mysql2/promise';
// เว็บฝึกใช้ adapter จำลอง เมื่อ Export จะใช้ MySQL2 จริง
const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'practice',
  password: process.env.DB_PASSWORD || 'practice',
  database: process.env.DB_NAME || 'world_db'
});
export default db;
`,
 'src/routes/route.js':`import express from 'express';
import * as service from '../services/service.js';
import { paginationMiddleware } from '../middlewares/pagination-middleware.js';
import { apiResponse } from '../mappers/api-response.js';
const router = express.Router();

router.get('/', paginationMiddleware, async (req, res) => {
  // TODO: ส่ง req.pagination ไป Service แล้วส่ง apiResponse
  res.status(501).json({ success: false });
});
router.get('/:id', async (req, res) => {
  // TODO: อ่าน req.params.id → Service → Response
  res.status(501).json({ success: false });
});
router.post('/', async (req, res) => {
  // TODO: สร้างประเทศจาก req.body และคืน 201
  res.status(501).json({ success: false });
});
router.put('/:id', async (req, res) => {
  // TODO: ส่ง id และ req.body ไปแก้ไข
  res.status(501).json({ success: false });
});
router.delete('/:id', async (req, res) => {
  // TODO: ลบประเทศ แล้วคืน 204 โดยไม่มี Body
  res.status(501).json({ success: false });
});
export default router;
`,
 'src/services/service.js':`import * as repo from '../repositories/repository.js';
import { toSummaryDTO, toDetailDTO } from '../mappers/entity-dto-mapper.js';

export async function getAllObjects(pagination) {
  // TODO: รับ { rows, total } จาก Repository แล้ว map Summary DTO
  return { rows: [], total: 0 };
}
export async function getObject(id) {
  // TODO: ดึงประเทศและเมือง แล้วแปลง Detail DTO
  return null;
}
export async function createObject(data) {
  // TODO: สร้างแล้วคืน DTO
  return null;
}
export async function updateObject(id, data) {
  // TODO: แก้แล้วคืน DTO
  return null;
}
export async function removeObject(id) {
  // TODO: ลบผ่าน Repository
}
`,
 'src/repositories/repository.js':`import db from '../configs/db-config.js';
import { AppError } from '../middlewares/error-handler.js';

export async function findAll({ limit, offset }) {
  // TODO: SELECT ... LIMIT ? OFFSET ? และ SELECT COUNT(*)
  return { rows: [], total: 0 };
}
export async function findOne(id) {
  // TODO: WHERE id = ? ถ้าไม่พบ throw AppError 404
  return null;
}
export async function findCities(countryId) {
  // TODO: SELECT cities WHERE country_id = ?
  return [];
}
export async function create(data) {
  // TODO: เช็ก country_code หรือ name ซ้ำ → 409, ถ้าไม่ซ้ำ INSERT
  return null;
}
export async function update(id, data) {
  // TODO: findOne → UPDATE → findOne
  return null;
}
export async function remove(id) {
  // TODO: findOne → DELETE
}
`,
 'src/mappers/entity-dto-mapper.js':`export function toSummaryDTO(country) {
  // TODO: id, countryCode, name, continent, population
  return {};
}
export function toDetailDTO(country, cities) {
  // TODO: เพิ่ม region, surfaceArea, headOfState และ cities
  return {};
}
`,
 'src/mappers/api-response.js':`export function apiResponse(res, data, pagination = null, status = 200) {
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
`,
 'src/middlewares/pagination-middleware.js':`export function paginationMiddleware(req, res, next) {
  // TODO: page default 1, limit default 10 และ offset = (page - 1) * limit
  req.pagination = { page: 1, limit: 10, offset: 0 };
  next();
}
`,
 'src/middlewares/error-handler.js':`export class AppError extends Error {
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
`
};

export const solutionFiles={...starterFiles,
 'src/app.js':starterFiles['src/app.js'].replace(/  \/\/ TODO: รับ ip[\s\S]*?\n\}\);/,`  res.json({ success: true, data: {
    studentId: '68130500000', name: 'INT161 Learner', secretKey: '68SK00000',
    ip: req.query.ip, time: req.query.time
  }});
});`),
 'src/routes/route.js':`import express from 'express';
import * as service from '../services/service.js';
import { paginationMiddleware } from '../middlewares/pagination-middleware.js';
import { apiResponse } from '../mappers/api-response.js';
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
`,
 'src/services/service.js':`import * as repo from '../repositories/repository.js';
import { toSummaryDTO, toDetailDTO } from '../mappers/entity-dto-mapper.js';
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
`,
 'src/repositories/repository.js':`import db from '../configs/db-config.js';
import { AppError } from '../middlewares/error-handler.js';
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
`,
 'src/mappers/entity-dto-mapper.js':`export function toSummaryDTO(c) {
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
`,
 'src/middlewares/pagination-middleware.js':`export function paginationMiddleware(req, res, next) {
  const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10) || 10));
  req.pagination = { page, limit, offset: (page - 1) * limit };
  next();
}
`
};

// Reproduces the observed mistakes without publishing a student's identity or files.
export const debugFiles={...solutionFiles,
 'src/services/service.js':solutionFiles['src/services/service.js'].replace('repo.findAll(pagination)', 'repo.findAll({ limit: 100, offset: 0 })').replace('rows.map(toSummaryDTO)','rows').replace('const cities = await repo.findCities(id);','const cities = [];'),
 'src/repositories/repository.js':solutionFiles['src/repositories/repository.js'].replace('country_code = ? OR name = ?', 'country_code = ?').replace('[data.country_code, data.name]','[data.country_code]'),
 'src/routes/route.js':solutionFiles['src/routes/route.js'].replace('apiResponse(res, await service.createObject(req.body), null, 201);','res.status(201).json({ result: await service.createObject(req.body) });').replace('apiResponse(res, await service.updateObject(req.params.id, req.body));','res.json(await service.updateObject(req.params.id, req.body));'),
 'src/middlewares/error-handler.js':starterFiles['src/middlewares/error-handler.js'].replace('success: false,','success: false, timestamp: new Date().toISOString(),')
};

export const taskContent={
 identity:{title:'เริ่มจากระบุตัวตน',time:'15 นาที',method:'GET',endpoint:'/student-info?ip=127.0.0.1&time=practice',intro:'สร้าง Endpoint ระบุตัวตน รับค่าจาก Query และส่งกลับใน Response Envelope',requirements:['HTTP 200 และ success: true','data มี studentId, name, secretKey, ip, time','ใช้รหัสฝึก 68130500000 และ secretKey 68SK00000','ip และ time ต้องมาจาก req.query ห้ามใส่ค่าคงที่','ทุก Response ไม่มี timestamp'],files:['src/app.js'],hints:['Express ส่ง query มาใน req.query เช่น req.query.ip','ใช้ res.json({ success: true, data: { ... } })','นำ studentId, name และ secretKey ใส่ใน data พร้อม ip และ time']},
 list:{title:'รายการประเทศแบบแบ่งหน้า',time:'30 นาที',method:'GET',endpoint:'/countries?page=1&limit=5',intro:'ดึงรายการประเทศเฉพาะหน้าที่ขอ พร้อม Summary DTO และข้อมูล Pagination',requirements:['ค่าเริ่มต้น page=1 และ limit=10','ใช้ offset = (page - 1) × limit','data เป็น array มีเฉพาะ id, countryCode, name, continent, population','pagination มี total, page, limit, totalPages, hasNextPage, hasPrevPage','total คือจำนวนข้อมูลทั้งหมด ไม่ใช่จำนวนในหน้านี้'],files:['src/middlewares/pagination-middleware.js','src/routes/route.js','src/services/service.js','src/repositories/repository.js','src/mappers/entity-dto-mapper.js'],hints:['ลองไล่ req.pagination จาก Middleware → Route → Service → Repository','ใช้ LIMIT ? OFFSET ? และ SELECT COUNT(*) AS total แยกกัน','ตัวอย่าง page=2, limit=5: offset=(2−1)×5=5 ข้าม 5 แถวแรก แล้วดึง 5 แถว']},
 detail:{title:'รายละเอียดประเทศและเมือง',time:'20 นาที',method:'GET',endpoint:'/countries/1',intro:'ค้นหาประเทศหนึ่งรายการ พร้อมเมืองที่อยู่ในประเทศนั้น และจัดการ ID ที่ไม่มี',requirements:['พบประเทศคืน 200; ไม่พบคืน 404 JSON','Detail มี Summary + region, surfaceArea, headOfState, cities','cities ต้องเป็นเมืองของ country_id นั้นเท่านั้น','เมืองแต่ละรายการมี id, name, district, population, isCapital','isCapital เป็น boolean และชื่อฟิลด์ Response เป็น camelCase'],files:['src/routes/route.js','src/services/service.js','src/repositories/repository.js','src/mappers/entity-dto-mapper.js','src/middlewares/error-handler.js'],hints:['ค้นหาประเทศด้วย id และค้นหา cities ด้วย country_id เป็นคนละ Query','หาก rows.length === 0 ให้ throw AppError(...,404,"NOT_FOUND")','ส่ง toDetailDTO(country, cities) และแปลง Boolean(city.is_capital)']},
 create:{title:'เพิ่มประเทศและตรวจข้อมูลซ้ำ',time:'25 นาที',method:'POST',endpoint:'/countries',intro:'รับข้อมูลใหม่ ตรวจรหัสหรือชื่อซ้ำในโค้ดก่อน INSERT เพราะสองคอลัมน์นี้ไม่มี UNIQUE ในฐานข้อมูล',requirements:['เพิ่มสำเร็จคืน 201 พร้อม { success: true, data: ประเทศใหม่ }','Request ใช้ country_code, surface_area, head_of_state','รหัสซ้ำหรือชื่อซ้ำอย่างใดอย่างหนึ่งคืน 409','ใช้ error.code = DUPLICATE_RESOURCE','ห้ามเพิ่มแถวลงฐานข้อมูลเมื่อพบข้อมูลซ้ำ'],files:['src/routes/route.js','src/services/service.js','src/repositories/repository.js'],hints:['ใช้ WHERE country_code = ? OR name = ? ก่อน INSERT','ถ้า duplicates.length > 0 ให้ throw AppError(...,409,"DUPLICATE_RESOURCE")','หลัง INSERT ใช้ result.insertId เพื่อค้นหาประเทศที่เพิ่มแล้วคืน DTO']},
 update:{title:'แก้ไขข้อมูลประเทศ',time:'15 นาทีร่วมกับ DELETE',method:'PUT',endpoint:'/countries/26',intro:'แก้ไขประเทศตาม ID โดยตัวตรวจเดิมส่งเฉพาะ population และ head_of_state มาให้',requirements:['สำเร็จคืน 200 พร้อม success และ data','บันทึกค่าใหม่ลงฐานข้อมูลจริงในรอบฝึก','ถ้า ID ไม่มีคืน 404 JSON','Response ใช้ population และ headOfState ตาม DTO','รักษาฟิลด์อื่นที่ไม่ได้ส่งมาให้เหมือนเดิม'],files:['src/routes/route.js','src/services/service.js','src/repositories/repository.js'],hints:['ส่ง req.params.id และ req.body ต่อไปให้ Service','findOne(id) ก่อน UPDATE เพื่อแยกกรณี 404','UPDATE countries SET ? WHERE id = ? แล้ว findOne(id) อีกครั้ง']},
 delete:{title:'ลบประเทศ',time:'15 นาทีร่วมกับ PUT',method:'DELETE',endpoint:'/countries/26',intro:'ลบประเทศที่สร้างขึ้นระหว่างฝึก แล้วตรวจว่าเรียกดูข้อมูลนั้นไม่ได้อีก',requirements:['ลบสำเร็จคืน 204 No Content','Response ของ 204 ไม่มี Body','GET ID ที่ลบแล้วต้องคืน 404','ลบ ID ที่ไม่มีต้องคืน 404 JSON','ฐานข้อมูลมี Foreign Key: ประเทศที่มีเมืองอ้างอิงจะลบไม่ได้; เทสลบประเทศใหม่ที่ไม่มีเมือง'],files:['src/routes/route.js','src/services/service.js','src/repositories/repository.js'],hints:['ใช้ findOne(id) ตรวจว่าประเทศมีอยู่ก่อน DELETE','หลังลบให้ res.status(204).end()','ถ้าเทสแจ้งเตรียมข้อมูลไม่ได้ ให้แก้ POST ให้คืน id ก่อน']}
};

export const fileDescriptions={
 'src/app.js':'ประกอบ Express, Middleware และ Router เข้าด้วยกัน พร้อมเปิด Server',
 'src/configs/db-config.js':'เชื่อมต่อฐานข้อมูลผ่าน MySQL2 pool',
 'src/routes/route.js':'รับ Request ส่งต่อให้ Service และกำหนด HTTP Response',
 'src/services/service.js':'ประสานการทำงาน ดึงข้อมูล และแปลง DTO',
 'src/repositories/repository.js':'ติดต่อฐานข้อมูลด้วย SQL และตรวจว่าพบข้อมูลหรือไม่',
 'src/mappers/entity-dto-mapper.js':'เลือกและเปลี่ยนชื่อฟิลด์ก่อนส่งให้ผู้เรียก API',
 'src/mappers/api-response.js':'ห่อ Response เป็น success/data และ Pagination',
 'src/middlewares/pagination-middleware.js':'อ่าน page/limit แล้วคำนวณ offset',
 'src/middlewares/error-handler.js':'แปลง Error เป็น HTTP Status และ JSON'
};

// Preserve the numbered-folder convention of the original exam in every mode.
for (const files of [starterFiles, solutionFiles, debugFiles]) {
  const normalized = normalizeProjectFiles(files);
  for (const key of Object.keys(files)) delete files[key];
  for (const [path, source] of Object.entries(normalized)) {
    files[path] = path.endsWith('.js') ? '// 68130500000 - INT161 Learner\n' + source : source;
  }
  files['student.json'] = JSON.stringify({ studentId: STUDENT_ID, name: 'INT161 Learner', secretKey: '68SK00000' }, null, 2);
}
for (const task of Object.values(taskContent)) {
  task.files = task.files.map(path => Object.keys(normalizeProjectFiles({ [path]: '' }))[0]);
}
const descriptions = normalizeProjectFiles(fileDescriptions);
for (const key of Object.keys(fileDescriptions)) delete fileDescriptions[key];
Object.assign(fileDescriptions, descriptions);
