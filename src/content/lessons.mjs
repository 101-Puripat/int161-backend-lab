import {readingFocus} from './exam-config.mjs';
import {theoryNotes} from './theory-notes.mjs';
import {foundationNotes,foundationChapters} from './foundation-notes.mjs';
import {organizeReading} from './reading-organization.mjs';
// Reading notes based on the supplied midterm and Module 3 course material.
function topic(id, title, summary, points, code, output, remember) {
  return {id, title, summary, points, code, output, remember};
}
export const chapters = [
  {
    id:'http', title:'พื้นฐาน HTTP และ Express',
    description:'อ่าน Request ให้เป็น แล้วตามการทำงานจาก Route ไปฐานข้อมูล',
    topics:[
      topic('request','Request และค่าที่รับเข้ามา','Request คือสิ่งที่ผู้เรียกส่งมาให้ API ประกอบด้วย Method, URL, Headers และอาจมี Body',
        ['params เป็นค่าจากตำแหน่งใน Route เช่น /countries/:id','query เป็นค่าหลัง ? เช่น ?page=2&limit=5','body เป็นข้อมูลที่ส่งมา เช่น JSON ของประเทศใหม่'],
        "router.put('/:id', async (req, res) => {\n  const id = req.params.id;\n  const changes = req.body;\n  const result = await service.updateObject(id, changes);\n  res.json({ success: true, data: result });\n});",
        'PUT /countries/7 พร้อม Body จะใช้ id ของประเทศ 7 และนำค่าที่อยู่ใน Body ไปแก้ข้อมูล',
        'params บอกว่ารายการไหน · query บอกตัวเลือกการค้นหา · body บอกข้อมูลที่จะส่งไป'),
      topic('response','Response และ Status Code','Response คือคำตอบของ API ต้องตรวจทั้ง HTTP Status และข้อมูลที่ส่งกลับ',
        ['200 สำหรับอ่านหรือแก้ไขสำเร็จ','201 สำหรับสร้างสำเร็จ และ 204 สำหรับลบสำเร็จตามใบงาน','404 เมื่อไม่พบ ID และ 409 เมื่อข้อมูลซ้ำ','ใบงานใช้ success/data สำหรับข้อมูลสำเร็จ และ success/error เมื่อเกิดข้อผิดพลาด'],
        "res.status(201).json({ success: true, data: country });\n// เมื่อลบสำเร็จ\nres.status(204).end();",
        '201 มีข้อมูลประเทศใหม่ใน Body ส่วน 204 มี Body ว่าง',
        'Status ถูกอย่างเดียวอาจยังไม่ผ่าน ถ้า JSON ขาดฟิลด์หรือชื่อไม่ตรงโจทย์'),
      topic('middleware','Middleware และลำดับการทำงาน','Middleware ทำงานระหว่างที่ Request เดินทางไป Handler เช่น อ่าน JSON ตรวจ Token หรือตรวจ Input',
        ['วาง express.json() ก่อน Route ที่ต้องใช้ req.body','เรียก next() เมื่อจะให้ Request ไปต่อ','ถ้าส่ง Response แล้ว ให้จบการทำงานของ Handler','Error Handler ของ Express มีพารามิเตอร์ err, req, res, next'],
        "app.use(express.json());\napp.use('/api/68130500000/countries', router);\napp.use((err, req, res, next) => {\n  res.status(err.statusCode || 500).json({\n    success: false, error: { message: err.statusCode && err.statusCode < 500 ? err.message : 'Internal server error' }\n  });\n});",
        'Express อ่าน JSON ก่อนเรียก Router และส่ง Error ที่เกิดขึ้นไปให้ Error Handler ด้านท้าย',
        'ลำดับ Middleware มีผลต่อข้อมูลที่ Route จะใช้ได้'),
      topic('layers','Route, Service, Repository และ async/await','แยกหน้าที่ช่วยให้ตามข้อมูลและหาจุดผิดได้ง่าย',
        ['Route อ่าน Request และกำหนด Response','Service ประสานงานและเตรียม DTO','Repository ส่ง Query ไปฐานข้อมูล','async ทำให้ฟังก์ชันคืน Promise และ await ใช้รอผลภายใน async function'],
        "// Route\nconst result = await service.getObject(req.params.id);\n// Service\nconst country = await repo.findOne(id);\n// Repository\nconst [rows] = await db.query(\n  'SELECT * FROM countries WHERE id = ?', [id]\n);",
        'ถ้า Route ส่ง id มาแล้วแต่ Repository ไม่ได้รับ ให้ตรวจพารามิเตอร์ใน Service ด้วย',
        'ค่า page, limit, id ต้องถูกส่งต่อครบทุกชั้นที่ใช้มัน')
    ]
  },
  {
    id:'midterm', title:'แพทเทิร์นข้อสอบมิดเทอม',
    description:'CRUD, DTO, ข้อมูลซ้ำ และ Error Envelope ตามชุด Countries & Cities',
    topics:[
      topic('identity','Identity และ API Prefix','ทุก Endpoint ในชุดฝึกเริ่มด้วย /api/68130500000 ตามรูปแบบที่ใช้รหัสผู้สอบในใบงาน',
        ['Identity รับ ip และ time จาก Query','ส่ง studentId, name, secretKey, ip และ time ใน data','ห้ามใส่ timestamp ใน Response ตามใบงาน','ใช้รหัสฝึกในโค้ด ตัวตรวจ และ URL ให้ตรงกัน'],
        "app.get('/api/68130500000/student-info', (req, res) => {\n  res.json({ success: true, data: {\n    studentId: '68130500000', name: 'INT161 Learner',\n    secretKey: '68SK00000',\n    ip: req.query.ip, time: req.query.time\n  }});\n});",
        'เปลี่ยน Query ip หรือ time แล้วค่าที่ส่งกลับต้องเปลี่ยนตาม',
        'อย่าเขียน ip และ time เป็นค่าตายตัว'),
      topic('dto','Summary DTO และ Detail DTO','DTO เป็นรูปแบบข้อมูลที่เตรียมส่งออกผ่าน API จึงเลือกฟิลด์และตั้งชื่อให้ตรงข้อกำหนด',
        ['Summary มี id, countryCode, name, continent, population','Detail เพิ่ม region, surfaceArea, headOfState และ cities','ฐานข้อมูลใช้ country_code แต่ Response ใช้ countryCode','is_capital จากฐานข้อมูลต้องแปลงเป็น boolean ใน isCapital ของเมือง'],
        "function toSummaryDTO(c) {\n  return { id: c.id, countryCode: c.country_code,\n    name: c.name, continent: c.continent,\n    population: Number(c.population) };\n}",
        'Response ใช้ countryCode และไม่ส่งฟิลด์รายละเอียดที่ไม่ได้กำหนดให้ Summary',
        'SELECT * ใช้ดึงข้อมูลได้ แต่ควรผ่าน Mapper ก่อนส่งกลับ'),
      topic('duplicate','POST และการตรวจข้อมูลซ้ำ','ชุดข้อสอบจงใจไม่ตั้ง UNIQUE ให้ country_code และ name เพื่อให้เขียนเงื่อนไขตรวจเอง',
        ['Query ตรวจรหัสหรือชื่อก่อน INSERT','ใช้ OR เพราะซ้ำอย่างใดอย่างหนึ่งก็ต้องปฏิเสธ','พบซ้ำคืน 409 พร้อม DUPLICATE_RESOURCE','ถ้าไม่ซ้ำ INSERT แล้วใช้ insertId เพื่อค้นหาข้อมูลที่สร้าง'],
        "const [duplicates] = await db.query(\n  'SELECT * FROM countries WHERE country_code = ? OR name = ?',\n  [data.country_code, data.name]\n);\nif (duplicates.length) {\n  throw new AppError('Country already exists', 409, 'DUPLICATE_RESOURCE');\n}",
        'รหัสใหม่แต่ชื่อ Thailand ซ้ำ ต้องถูกปฏิเสธเช่นเดียวกับรหัส THA ซ้ำ',
        'ดัก ER_DUP_ENTRY อย่างเดียวไม่พอสำหรับ Schema ในโจทย์นี้'),
      topic('update-delete','PUT, DELETE และ 404','ก่อนแก้หรือลบต้องตรวจว่ามีประเทศตาม ID อยู่จริง',
        ['PUT ในตัวตรวจมิดเทอมส่งเฉพาะฟิลด์ที่เปลี่ยนมาให้','ค้นหาก่อน UPDATE เพื่อแยกกรณีไม่พบประเทศ','หลังแก้สำเร็จคืนข้อมูลใหม่พร้อม 200','DELETE สำเร็จคืน 204 และ GET ข้อมูลนั้นซ้ำต้องได้ 404'],
        "await findOne(id);\nawait db.query('UPDATE countries SET ? WHERE id = ?', [changes, id]);\nreturn findOne(id);",
        'ถ้าแก้ population แล้ว ค่าจาก GET ครั้งต่อไปต้องเป็นค่าใหม่ด้วย',
        'เทส PUT/DELETE ต้องมีข้อมูลให้ทดสอบ ถ้า POST ยังสร้างไม่ได้ ให้แก้ POST ก่อน')
    ]
  },
  {
    id:'prisma', title:'Prisma ORM',
    description:'จาก Schema ไป Client และการอ่านเขียนข้อมูลด้วย model',
    topics:[
      topic('schema','Model และ Prisma Schema','Schema อธิบายโครงสร้างข้อมูลและเป็นพื้นฐานให้สร้าง Prisma Client',
        ['@id ระบุ Primary Key','@default(autoincrement()) กำหนดเลขเพิ่มอัตโนมัติ','String? อนุญาต null ใน Data Model','@map เชื่อมชื่อฟิลด์ใน Client กับชื่อคอลัมน์ในฐานข้อมูล'],
        'model brands {\n  id BigInt @id @default(autoincrement())\n  name String @unique\n  countryOfOrigin String @map("country_of_origin")\n  website String?\n}',
        'โค้ดเรียก countryOfOrigin ขณะที่คอลัมน์ฐานข้อมูลชื่อ country_of_origin',
        'ข้อจำกัดใน Schema กับกฎตรวจ Input ของ Request ต้องพิจารณาร่วมกัน'),
      topic('workflow','ขั้นตอนใช้งาน Prisma','บทเรียนใช้ Schema, Client ที่สร้างอัตโนมัติ และการตั้งค่าเชื่อมต่อฐานข้อมูล',
        ['กำหนด Model หรืออ่านโครงสร้างเดิมด้วย db pull','generate สร้าง Client หลังแก้ Schema','สร้าง PrismaClient ตาม config/adapter ของโปรเจกต์','Studio ใช้เปิดดูและแก้ข้อมูล'],
        'npx prisma db pull\nnpx prisma generate\nnpx prisma studio',
        'db pull อ่านโครงสร้างจากฐานข้อมูล ส่วน generate สร้าง API สำหรับใช้งานในโปรแกรม',
        'เมื่อตั้งค่า Prisma ให้ยึด version และ adapter ของไฟล์เรียนที่ใช้'),
      topic('crud','CRUD ด้วย Prisma Client','ใช้เมธอดของ Model เพื่อสร้าง อ่าน แก้ และลบ record',
        ['findUnique ใช้ค้นด้วย unique selector และคืน record หรือ null','findMany คืน array ซึ่งอาจว่างได้','create ใส่ค่าที่จะบันทึกไว้ใน data','update และ delete ใช้ where เพื่อระบุเป้าหมาย'],
        "const brand = await prisma.brands.findUnique({ where: { id: 1n } });\nif (brand === null) throw new Error('Brand not found');\nconst created = await prisma.brands.create({\n  data: { name: 'ExamBrand', countryOfOrigin: 'Thailand' }\n});",
        'ถ้า ID ใน Model เป็น BigInt ใช้ค่าที่แปลงเป็น BigInt แล้ว โค้ดต้องจัดการกรณี null เอง',
        'API ของ Prisma ยังต้องถูกนำมาห่อเป็น HTTP Response ใน Route'),
      topic('relations','Relations, select/include และ JSON','การดึงข้อมูลต้องคิดทั้งความสัมพันธ์และชนิดค่าที่จะส่งเป็น JSON',
        ['include ใช้ดึงข้อมูลที่สัมพันธ์กัน','select ใช้เลือกฟิลด์ที่ต้องการส่ง','BigInt ต้องแปลงก่อน JSON serialization เช่นเป็น String','ราคา Decimal และ ID ควรแปลงตามสัญญา API โดยระวังความแม่นยำของตัวเลข'],
        "const product = await prisma.products.findUnique({\n  where: { id: 1n },\n  include: { brand: { select: { name: true } } }\n});\napp.set('json replacer', (key, value) =>\n  typeof value === 'bigint' ? value.toString() : value\n);",
        'ผลมี brand.name เพิ่มจากข้อมูลสินค้า และ BigInt ถูกส่งเป็น String ผ่าน replacer',
        'อย่าส่งข้อมูลภายในหรือฟิลด์ที่โจทย์ไม่ได้ต้องการทั้งหมดกลับไป')
    ]
  },
  {
    id:'jwt', title:'JWT และสิทธิ์การเข้าถึง',
    description:'ยืนยันตัวตน ตรวจ Token และแยก 401 กับ 403',
    topics:[
      topic('jwt-parts','โครงสร้าง JWT','JWT แบบลงลายเซ็นที่เรียนมี Header, Payload และ Signature คั่นด้วยจุด',
        ['Header ระบุข้อมูลอย่างอัลกอริทึมและชนิด Token','Payload มี Claims เกี่ยวกับตัวตนและเงื่อนไข','Signature ใช้ตรวจความถูกต้องของข้อมูล','การ Decode อ่าน Payload ได้ แต่การเชื่อถือ Claims ต้องผ่าน Verify'],
        'header.payload.signature\n\nAuthorization: Bearer <access_token>',
        'ผู้เรียกส่ง Token ใน Header แล้ว Middleware ตรวจตามนโยบายก่อนใช้ข้อมูลผู้ใช้',
        'Payload ของ signed JWT อ่านได้ จึงไม่ควรใช้เก็บรหัสผ่าน'),
      topic('claims','Claims และการตรวจเวลา','Token ถูกลงลายเซ็นแล้วก็ยังต้องตรวจว่าใช้กับ API นี้และอยู่ในช่วงเวลาที่อนุญาต',
        ['iss คือผู้ออก Token','aud คือผู้รับเป้าหมาย','exp คือเวลาหมดอายุ และ nbf คือเวลาก่อนที่จะเริ่มใช้ได้','sub ระบุตัวตนหลัก ส่วน iat ระบุเวลาออก Token'],
        "const { payload } = await jwtVerify(token, publicKeys, {\n  issuer, audience, algorithms: ['RS256'],\n  requiredClaims: ['sub', 'exp', 'iat']\n});",
        'Token ที่ลายเซ็นถูกแต่ issuer หรือ audience ผิดยังถูกปฏิเสธตามนโยบายนี้',
        'ใช้ Claims หลัง Verify ผ่านแล้วเท่านั้น'),
      topic('jwks','Keycloak, JWKS และ Refresh Token','ตัวอย่างใช้ Public keys จาก Keycloak เพื่อตรวจ JWT ของผู้เรียก',
        ['RS256 ใช้ Private key ลงลายเซ็น และ Public key ตรวจ','JWKS เผยแพร่ชุด Public keys โดยเลือก key จาก kid','สร้างตัว resolver นอก Middleware เพื่อใช้ cache ร่วมกัน','Refresh Token ส่งไปผู้ออก Token เพื่อขอ Access Token ใหม่'],
        "const publicKeys = createRemoteJWKSet(\n  new URL(issuer + '/protocol/openid-connect/certs')\n);",
        'Request ถัดไปอาจใช้ key ที่ cache ไว้ได้ การออก Token ใหม่ไม่เปลี่ยน exp ของ Token เดิม',
        'ตัวอย่างแยกดึง key ไม่ได้เป็น 503 และ Token ไม่ผ่านเป็น 401'),
      topic('roles','Authentication และ Authorization','Authentication ตรวจว่าใครเรียก ส่วน Authorization ตรวจสิทธิ์ทำงานนั้น',
        ['ไม่มีหรือใช้ Token ไม่ผ่าน ส่ง 401','ยืนยันตัวตนได้แต่ไม่มีสิทธิ์ ส่ง 403','authenticate ตั้ง req.user ก่อน authorize ใช้ตรวจ Role','การมี Token ใช้งานได้ไม่ได้แปลว่าเข้าถึงข้อมูลของทุกคนได้'],
        "router.get('/admin/report',\n  authenticate,\n  authorize('admin'),\n  (req, res) => res.json({ success: true })\n);",
        'ผู้ใช้ที่มี Token ถูกต้องแต่ Role ไม่ตรง admin จะถูกปฏิเสธก่อนเข้า Handler',
        'ตรวจ Token ก่อน แล้วจึงตรวจ Role หรือ ownership ตามโจทย์')
    ]
  },
  {
    id:'validation', title:'Input Validation และ Zod',
    description:'ตรวจ Body, Params และ Query ก่อนใช้กับ Service หรือ Prisma',
    topics:[
      topic('boundary','ทำไมต้องตรวจที่ Backend','Request มาจากผู้เรียกที่ส่งตรงถึง API ได้ จึงต้องตรวจขอบเขตก่อนบันทึกข้อมูล',
        ['ตรวจฟิลด์จำเป็น ชนิดข้อมูล รูปแบบ และช่วงค่า','Frontend Validation ช่วยผู้ใช้ แต่ Backend ยังต้องตรวจ Request','กำหนดนโยบาย unknown keys ให้ชัด','แยก malformed JSON ออกจาก JSON ที่อ่านได้แต่ค่าไม่ผ่านกฎ'],
        "const schema = z.strictObject({\n  name: z.string().trim().min(1).max(100),\n  population: z.number().int().min(0)\n});",
        'ชื่อที่เป็นช่องว่างล้วนและ population ติดลบไม่ผ่าน Schema นี้',
        'TypeScript types หายไปตอน runtime จึงต้องมีกฎตรวจข้อมูลที่เข้ามาจริง'),
      topic('parse','parse, safeParse และค่าที่ผ่านการตรวจ','เมื่อผ่าน Validation ให้ใช้ผลที่ parse แล้วเพื่อรักษาการแปลงข้อมูล',
        ['parse โยน Error เมื่อ validation ไม่ผ่าน','safeParse คืนผลที่ตรวจ result.success ได้','ใช้ result.data หลังผ่าน ไม่ย้อนกลับไปใช้ raw body','ตัวอย่างเก็บค่าที่ผ่านไว้ใน res.locals.input'],
        "const result = schema.safeParse(req.body);\nif (!result.success) {\n  return res.status(400).json({ error: result.error.issues });\n}\nres.locals.input = result.data;\nnext();",
        'ถ้ามี trim หรือ transform ใน Schema ค่าใน result.data จะเป็นค่าหลังแปลงแล้ว',
        'อ่านข้อกำหนดของโจทย์ว่าจะใช้ 400 หรือ 422 สำหรับ schema failure'),
      topic('optional','optional, nullable และ unknown keys','ความหมายของการไม่ได้ส่งฟิลด์กับการส่ง null ต้องกำหนดแยกกัน',
        ['optional อนุญาต undefined หรือการไม่ส่งฟิลด์','nullable อนุญาต null','nullish อนุญาตทั้ง null และ undefined','z.object ตัด unknown keys ใน parsed output ตามตัวอย่าง ส่วน strictObject ปฏิเสธ'],
        "const schema = z.strictObject({\n  website: z.string().nullable().optional()\n});\n// {} และ { website: null } ผ่านได้",
        'Field website หายไปได้ และถ้าส่งมาก็อาจเป็น String หรือ null ตาม Schema นี้',
        'เลือก optional และ nullable ตามสัญญา Request ไม่ใช่เดาจากชื่อฟิลด์'),
      topic('query-validation','แปลง Query และเพิ่มกฎธุรกิจ','ค่า URL ที่เป็นตัวเลขต้องแปลงและตรวจช่วงก่อนนำไปคำนวณ',
        ['Query page/limit ตามตัวอย่างเข้ามาเป็นข้อความ','z.coerce.number ช่วยแปลงค่า แต่ยังต้องตรวจ int และช่วง','refine ใช้เพิ่มกฎอย่างวันสิ้นสุดหลังวันเริ่ม','update แบบบางฟิลด์ควรตรวจว่ามีค่าให้แก้อย่างน้อยหนึ่งฟิลด์'],
        "const pagination = z.object({\n  page: z.coerce.number().int().min(1).default(1),\n  limit: z.coerce.number().int().min(1).max(100).default(10)\n});\nconst input = pagination.parse({ page: '2', limit: '5' });",
        'input จะมี page เป็น Number 2 และ limit เป็น Number 5 พร้อมใช้คำนวณ skip',
        'การแปลงชนิดอย่างเดียวไม่ยืนยันว่าค่าอยู่ในช่วงที่ยอมรับ')
    ]
  },
  {
    id:'filtering', title:'Filtering, Sorting และ Pagination',
    description:'ประกอบเงื่อนไขค้นหา เรียงลำดับ และนับผลให้ตรงรายการ',
    topics:[
      topic('where','ตัวกรอง where','where ใช้บอกว่าต้องการ record ที่ตรงเงื่อนไขใด',
        ['equals ใช้เทียบทั้งค่า และ contains ใช้หาข้อความบางส่วน','startsWith/endsWith ตรวจส่วนต้นหรือท้าย','gt/gte คือมากกว่า/มากกว่าหรือเท่ากับ','lt/lte คือน้อยกว่า/น้อยกว่าหรือเท่ากับ'],
        "const where = {\n  name: { contains: 'phone' },\n  price: { gte: 100, lte: 500 }\n};",
        'ได้สินค้าที่ชื่อตรงเงื่อนไข phone และราคาอยู่ในช่วง 100–500 รวมขอบเขต',
        'เงื่อนไขหลายฟิลด์ใน where มีความหมาย AND โดยทั่วไป'),
      topic('conditions','AND, OR, NOT และขอบเขตที่ไม่ส่งมา','ประกอบตัวกรองตามสิ่งที่ผู้ใช้ส่ง และตรวจค่าที่อาจเป็น 0',
        ['OR ผ่านอย่างน้อยหนึ่งเงื่อนไข','AND ต้องผ่านทุกเงื่อนไข และ NOT ใช้ตัดออก','ตรวจ !== undefined เมื่อ 0 เป็นค่าที่อนุญาต','ช่วงราคาควรประกอบ min และ max แยกกันตามที่ส่งมา'],
        "const price = {};\nif (minPrice !== undefined) price.gte = minPrice;\nif (maxPrice !== undefined) price.lte = maxPrice;\nconst where = {};\nif (Object.keys(price).length) where.price = price;",
        'ส่งแค่ minPrice ก็กรองราคาขั้นต่ำได้ และ minPrice=0 ไม่ถูกข้ามเพราะเป็น falsy',
        'อย่าใช้ if (minPrice && maxPrice) ถ้านโยบายอนุญาต 0 หรือส่งแค่ขอบเขตเดียว'),
      topic('page-math','คำนวณแบ่งหน้าแบบแทนค่า','Offset Pagination ข้ามข้อมูลหน้าก่อน ๆ แล้วดึงตามจำนวนในหน้าปัจจุบัน',
        ['page คือหน้าที่ต้องการ limit คือจำนวนรายการต่อหน้า','offset/skip=(page−1)×limit','SQL ใช้ LIMIT/OFFSET ส่วน Prisma ใช้ take/skip','totalPages ปัดขึ้นด้วย Math.ceil(total/limit)'],
        'page = 3\nlimit = 5\nskip = (3 - 1) * 5 = 10\n// ข้าม 10 รายการ ดึงอีก 5 รายการ คือรายการที่ 11–15\ntotalPages = Math.ceil(25 / 5) = 5',
        'page=3, limit=5 จึงไม่ใช่การข้าม 3 รายการ แต่ข้ามสองหน้าก่อนหน้า รวม 10 รายการ',
        'hasNextPage ตรวจ page×limit < total และ hasPrevPage ตรวจ page > 1'),
      topic('count-order','count, orderBy และข้อมูลสัมพันธ์','แบ่งหน้าต้องนับผลหลังกรองและกำหนดลำดับให้ชัด',
        ['ใช้ where เดียวกันกับทั้ง findMany และ count','total เป็นจำนวนที่ตรงเงื่อนไขทุกหน้า ไม่ใช่จำนวนแถวหน้านี้','orderBy ด้วยคีย์ไม่ซ้ำช่วยกำหนดลำดับในการแบ่งหน้า','เลือก select/include ให้เหมาะกับ Response ที่ต้องส่ง'],
        "const [data, total] = await prisma.$transaction([\n  prisma.products.findMany({\n    where, skip, take: limit, orderBy: { id: 'asc' }\n  }),\n  prisma.products.count({ where })\n]);",
        'รายการถูกตัดตามหน้า แต่ total นับสินค้าที่ผ่านตัวกรองทั้งหมด หากมีการเปลี่ยนข้อมูลระหว่าง Request ผล Offset ยังอาจเปลี่ยนได้',
        'กรองแล้วแต่ count ไม่กรองตาม จะทำให้ totalPages และปุ่มหน้าถัดไปผิด')
    ]
  }
];


const sourceMap = {
  http: ['2569-01-INT161-Introduction · หน้า 7–16, 20–34', '02-INT161-HttpBasics · หน้า 3–15', '03-INT161-Introduction to REST API · หน้า 4–15', '05-INT161-Express-Framework · หน้า 4–17', 'ใบงานมิดเทอม · API และโครงโปรเจกต์'],
  database: ['04-INT161-db-conection · หน้า 2–3, 7–20', '05-INT161-Express-Framework · หน้า 11–13', 'ใบงานมิดเทอม · Schema และ Repository', 'MySQL2 documentation · Prepared Statements'],
  errors: ['06-INT161-Error Handling · หน้า 3–15', 'Week-09 Sample exam/exam_spec_th.md · หัวข้อ 6–7 เฉพาะหลัก API ที่ใช้ร่วมกัน', 'Express documentation · Error Handling สำหรับ Express 4/5'],
  dto: ['07-INT161-Pagination and DTO · หน้า 7, 9–12, 18–23', 'Week-08 Practice Exam Simulation · หัวข้อ 2.3', 'Week-09 Sample exam/exam_spec_th.md · หัวข้อ 4 เฉพาะ DTO contract', 'ใบงานมิดเทอม · Summary/Detail DTO'],
  prisma: ['08-INT161-prisma-orm · สไลด์ 2–12', '13-INT161-prisma-filtering-and-pagination · สไลด์ 2–5', 'ตัวอย่าง prisma-example · Schema และ Service'],
  jwt: ['10-INT161-Auth · สไลด์ 2–27 รวมภาพ Flow', 'Express-Keycloak-Simple · README และ authenticate.js'],
  validation: ['11-INT161-Validation · สไลด์ 2–21', 'zod-built-in-validation.md · หัวข้อ 1–10', 'prisma-example · schemas และ validate middleware'],
  filtering: ['07-INT161-Pagination and DTO · หน้า 2–8, 14–23', '13-INT161-prisma-filtering-and-pagination · สไลด์ 6–15', 'prisma-example · product-query และ product-service'],
  midterm: ['exam-spec · ใบงาน Countries & Cities', 'โครงไฟล์เริ่มต้นและ test-runner.mjs ของชุดสอบ', 'Week-08 Practice Exam Simulation · รูปแบบใบงาน', 'Week-09 Sample exam/exam_spec_th.md · เปรียบเทียบ contract เท่านั้น']
};
chapters.splice(1,0,...foundationChapters);
for (const chapter of chapters) {
  chapter.kind = chapter.id === 'midterm' ? 'practice' : 'theory';
  chapter.sources = sourceMap[chapter.id];
  chapter.topics.push(...(theoryNotes[chapter.id] || []));
  chapter.topics.push(...(foundationNotes[chapter.id] || []));
}
const practiceChapter = chapters.splice(chapters.findIndex(chapter => chapter.id === 'midterm'), 1)[0];
chapters.push(practiceChapter);
export const readingAliases = organizeReading(chapters);

for (const chapter of chapters) chapter.examFocus=readingFocus[chapter.id];
const priority=['prisma','filtering','jwt','validation','errors','http','database','dto','midterm'];
chapters.sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id));
const relations=chapters.find(c=>c.id==='prisma').topics.find(t=>t.id==='relations');
relations.sections=[...(relations.sections||[]),
 {heading:'Relation filters: some / every / none และ is / isNot',paragraphs:['ฝั่ง relation หลายรายการใช้ some = อย่างน้อยหนึ่งรายการตรงเงื่อนไข, every = ทุกรายการตรงเงื่อนไข, none = ไม่มีรายการที่ตรง ส่วน relation รายการเดียวใช้ is/isNot ตามชนิดความสัมพันธ์','every ไม่บังคับว่าต้องมีลูก จึงอาจผ่านเมื่อไม่มีลูกเลย หากต้องการทั้งมีลูกและลูกทุกตัวผ่าน ให้เพิ่ม some: {} ร่วมกับ every','where ของ parent เลือกว่าจะคืน parent ใด แต่ไม่กรอง array ลูกที่ include ให้อัตโนมัติ ต้องระบุ where ใน nested relation ถ้าต้องการกรองลูกด้วย']},
 {heading:'รูปทรงผลลัพธ์และจำนวน relation',paragraphs:['select และ include ใช้พร้อมกันที่ระดับเดียวกันไม่ได้ แต่ใช้ nested select ภายใน relation ได้ เลือก scalar และ relation ใน select เดียวเมื่อต้องจำกัด field ของ parent ด้วย','ใช้ _count: { select: { products: true } } เพื่อขอจำนวน relation โดยไม่โหลดลูกทั้ง array และพิจารณา null/[] ตามความสัมพันธ์เมื่อไม่พบข้อมูล','Pagination ต้องใช้ orderBy ที่กำหนดลำดับแน่นอน หาก field หลักซ้ำ ให้เพิ่ม id เป็น tie-breaker จำนวน total ต้องนับด้วย where เดียวกับรายการ']}
];
relations.examples=[...(relations.examples||[{code:relations.code,output:relations.output}]),{code:"const brands = await prisma.brands.findMany({\n  where: { products: { some: {}, every: { price: { gt: 0 } } } },\n  include: { _count: { select: { products: true } } }\n});",output:'เลือกแบรนด์ที่มีสินค้าอย่างน้อยหนึ่งรายการ และสินค้าทุกรายการราคาเกิน 0 พร้อมจำนวนสินค้า'}];
