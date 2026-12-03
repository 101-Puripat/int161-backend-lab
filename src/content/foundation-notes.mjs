// Connected concepts from lessons 1–9; course administration and Java-specific APIs are excluded.
const section = (heading, paragraphs, table) => ({heading, paragraphs, ...(table ? {table} : {})});
const note = (id,title,summary,sections,remember,code='',output='',check) =>
  ({id,title,summary,points:[],sections,remember,code,output,...(check ? {check} : {})});

export const foundationNotes = {
  http: [
    note('runtime','Node.js, Event Loop และงานที่ทำให้ Server ค้าง',
      'Node.js คือ runtime สำหรับรัน JavaScript นอกเบราว์เซอร์ ส่วน Express เป็น framework ที่ทำงานบน Node.js ทั้งสองอย่างมีหน้าที่ต่างกัน',[
        section('มองภาพรวมของเว็บก่อน',['Browser หรือ Mobile App ส่ง HTTP request ไป Backend แล้ว Backend ติดต่อฐานข้อมูลและตอบกลับ ใน SPA หน้าเว็บใช้ JavaScript ขอข้อมูล JSON มาปรับหน้าจอ ส่วน MPA มักโหลดเอกสารหน้าใหม่จาก Server เมื่อเปลี่ยนหน้า','JSON เป็นรูปแบบข้อความแลกเปลี่ยนข้อมูล ไม่ใช่ JavaScript object ในหน่วยความจำ ใช้ JSON.parse อ่านข้อความเป็นค่า และ JSON.stringify แปลงค่าที่รองรับเป็นข้อความ']),
        section('เหตุใดจึงรองรับหลาย Request ได้',['Event Loop จัดลำดับ callback และการกลับมาทำงานของ JavaScript งาน I/O แบบ asynchronous เช่นรอฐานข้อมูลเปิดโอกาสให้ประมวลผล Request อื่นระหว่างรอ','await หยุดเฉพาะการทำงานต่อของ async function นั้น ไม่ได้หยุด Server ทั้งเครื่อง แต่การคำนวณหนักหรือ readFileSync ในเส้นทางรับ Request ยังบล็อก Event Loop ได้','คำว่า single-threaded ใช้อธิบายการรัน JavaScript ตามปกติ ไม่ได้หมายความว่า Node.js ไม่มี thread อื่นเลย และ async ไม่ได้รับประกันว่าเร็วกว่าโปรแกรมหลาย thread ทุกงาน'])
      ],'รอ I/O แบบ async ช่วยให้รับงานอื่นได้ แต่ใส่ async หน้า loop หนักไม่ได้ทำให้ loop นั้นเลิกบล็อก',
      "async function getCountry(id) {\n  const [rows] = await pool.query('SELECT * FROM countries WHERE id = ?', [id]);\n  return rows[0] ?? null;\n}",
      'ฟังก์ชันคืน Promise; rows พร้อมใช้หลัง await และต้องมีผู้รับผิดชอบกรณี Query ล้มเหลว',
      {question:'เปลี่ยนฟังก์ชันคำนวณหนักให้เป็น async จะรับ Request อื่นระหว่าง loop ได้ทันทีไหม?',answer:'ไม่ได้ ตัว loop ยังรัน JavaScript ต่อเนื่อง ต้องแบ่งงานหรือย้ายงานหนักไป worker ตามความเหมาะสม'}),
    note('modules','ES Modules, CommonJS และโมดูลใน Node.js',
      'ต้องแยกภาษาที่เขียน รูปแบบโมดูล และแพ็กเกจให้ออกก่อนอ่านโค้ดข้อสอบ',[
        section('เปรียบเทียบที่ควรจำ',[],{headers:['ประเด็น','ES Modules (ESM)','CommonJS (CJS)'],rows:[['นำเข้า / ส่งออก','import / export','require / module.exports'],['ไฟล์ในโปรเจกต์นี้','.js เมื่อ package.json มี type: module; หรือ .mjs','.cjs ใช้ CommonJS'],['ตำแหน่งไฟล์','import.meta.url','__filename / __dirname'],['await ระดับบนสุด','ใช้ได้ใน ESM','ใช้ตรงระดับบนสุดของ CJS ไม่ได้']]}),
        section('Built-in กับแพ็กเกจที่ติดตั้ง',['node:http สร้าง HTTP server, node:fs ทำงานกับไฟล์, node:path จัดการ path และ node:url ช่วยจัดการ URL เป็นโมดูลที่มากับ Node.js','express, mysql2, Prisma และ Zod เป็นแพ็กเกจภายนอก ต้องติดตั้งและใช้ตามเวอร์ชันของ starter โค้ดที่รันบน Node ไม่ได้มี DOM อย่าง document ให้ใช้โดยอัตโนมัติ'])
      ],'โปรเจกต์มิดเทอมใช้ ESM: ดู type: module, import/export และ path ไฟล์ให้ตรงก่อนหาบั๊กใน API',
      "// package.json: { \"type\": \"module\" }\nimport * as http from 'node:http';\nimport express from 'express';\nexport const app = express();"),
    note('native-http','อ่าน Native HTTP แล้วเทียบกับ Express',
      'ก่อนใช้ Express ควรเข้าใจว่า Request ถูกอ่านและ Response ถูกส่งด้วยอะไร เพื่อไม่สับสน req กับ res',[
        section('สี่ object ที่ปรากฏในบทเรียน',[],{headers:['ชื่อ','หน้าที่'],rows:[['http.Server','สร้างด้วย createServer แล้ว listen รอคำขอ'],['IncomingMessage','อ่าน method, url, headers และ stream ของข้อมูลเข้า'],['ServerResponse','กำหนด status/header แล้ว write/end คำตอบออก'],['ClientRequest','object ฝั่งส่งคำขอจาก http.request; จบคำขอด้วย end']]}),
        section('URL และ Body',['new URL(req.url, base) แยก pathname กับ searchParams ได้: get อ่านค่าแรกและ getAll อ่านค่าที่ใช้ชื่อซ้ำ เช่น ?tag=api&tag=node','Native HTTP รับ Body เป็น stream ต้องเก็บ chunk จนจบและจัดการ JSON parse error เอง ส่วน Express ใช้ express.json() ก่อน Router เพื่อช่วยอ่าน JSON','res.status(201) ของ Express ตั้งสถานะเท่านั้น ยังไม่ส่งคำตอบ ต้องต่อ json/send/end; Native HTTP ใช้ writeHead/setHeader และ end เพื่อจบ'])
      ],'Request ใช้อ่านสิ่งที่เข้ามา; Response ใช้ส่งสิ่งที่ออกไป การตั้ง status อย่างเดียวไม่จบ Request',
      "import * as http from 'node:http';\nhttp.createServer((req, res) => {\n  const url = new URL(req.url, 'http://localhost:3000');\n  res.writeHead(200, { 'Content-Type': 'application/json' });\n  res.end(JSON.stringify({ path: url.pathname, tags: url.searchParams.getAll('tag') }));\n}).listen(3000);",
      '/countries?tag=api&tag=node ให้ path=/countries และ tags=["api","node"]; ตัวอย่างนี้ใช้รันด้วย Node.js'),
    note('rest-constraints','REST constraints และ Uniform Interface',
      'REST เป็นแนวทางออกแบบสถาปัตยกรรม ไม่ใช่ชื่อ protocol และไม่ได้บังคับให้ใช้ JSON เพียงรูปแบบเดียว',[
        section('หกข้อที่ควรแยกให้ออก',[],{headers:['Constraint','ใจความ / ตัวอย่าง'],rows:[['Client–Server','แยกส่วนหน้าจอจากส่วนบริการข้อมูล'],['Stateless','แต่ละ Request มีบริบทพอให้เข้าใจได้ เช่นส่ง Access Token มาทุกครั้งที่ต้องใช้'],['Cacheable','ระบุว่าคำตอบนำไปใช้ซ้ำได้หรือไม่ ภายใต้เงื่อนไขใด'],['Uniform Interface','ใช้ resource, representation, method และข้อความที่สื่อความหมายสม่ำเสมอ'],['Layered System','Client ไม่จำเป็นต้องรู้ว่ามี proxy/cache/gateway คั่นอยู่หรือไม่'],['Code on Demand','Server ส่งโค้ดให้ Client รันเพิ่มเติมได้ เป็นข้อเลือกใช้']]}),
        section('สี่ส่วนของ Uniform Interface',['ระบุ Resource ด้วย URI เช่น /countries/7; แลกเปลี่ยน representation เช่น JSON; ข้อความอธิบายตัวเองด้วย method/header/status; และ HATEOAS ใช้ลิงก์ใน representation ชี้การทำงานถัดไป','Stateless ไม่ได้แปลว่าห้ามมีฐานข้อมูล ข้อมูลประเทศหรือสินค้าเก็บถาวรได้ สิ่งที่หลีกเลี่ยงคือใช้บริบท session จากคำขอก่อนหน้าเป็นสิ่งจำเป็นในการเข้าใจคำขอนี้','Layered System ใน REST เน้นตัวกลางในการสื่อสาร ส่วน Controller → Service → Repository คือการจัดชั้นโค้ดภายใน แนวคิดสัมพันธ์กันแต่ไม่ใช่คำจำกัดความเดียวกัน'])
      ],'จำ Client–Server, Stateless, Cacheable, Uniform Interface, Layered System และ Code on Demand ซึ่งเป็น optional'),
    note('method-semantics','ออกแบบ Endpoint, Safe และ Idempotent',
      'ชื่อ Resource ควรเป็นคำนาม และใช้ HTTP method บอกการกระทำ เช่น GET /products/7 แทนการใช้ชื่อ /getProduct',[
        section('Method ที่มักออกสอบ',[],{headers:['Method','เจตนา','Safe / Idempotent'],rows:[['GET','อ่าน Resource โดยไม่ขอเปลี่ยนสถานะธุรกิจ','Safe และ Idempotent'],['POST','สร้างหรือประมวลผลตามสัญญา','โดยทั่วไปไม่ Safe และไม่รับประกัน Idempotent'],['PUT','แทน representation ณ URI ที่ระบุ','ไม่ Safe; Idempotent ตามความหมาย HTTP'],['DELETE','ลบความสัมพันธ์ของ Resource กับ URI','ไม่ Safe; Idempotent'],['PATCH','แก้บางส่วนตามรูปแบบ patch ที่ API กำหนด','ไม่ Safe; ไม่รับประกัน Idempotent ทุกกรณี']]}),
        section('คิดจากผลต่อข้อมูล ไม่ใช่จำ Status',['Idempotent หมายถึงส่งคำขอเดิมซ้ำแล้วผลที่ตั้งใจต่อสถานะระบบเท่าเดิม เช่น DELETE ครั้งแรกได้ 204 ครั้งถัดไปได้ 404 ก็ยังเป็น Idempotent ได้','Content-Type บอกชนิด Body ที่ส่งมา ส่วน Accept บอก representation ที่ผู้เรียกรับได้ 415 คือชนิดเนื้อหาที่ส่งมาไม่รองรับ; 406 คือไม่มี representation ที่ยอมรับได้','ข้อสอบสัปดาห์ 9 กำหนด PUT แบบแทนทุก writable field แต่มิดเทอม Countries มีตัวตรวจส่งเฉพาะ field ที่แก้: เวลาทำชุดฝึกนี้ต้องยึดใบงานมิดเทอมของชุดนี้ ห้ามนำข้อกำหนดต่างชุดมาปะปน'])
      ],'GET อ่าน; POST สร้าง; PUT/DELETE ทำซ้ำแล้วผลสถานะควรคงเดิม ส่วนรูปแบบ JSON และกฎแต่ละข้อให้ดูสัญญาที่แจก')
  ],
  database: [
    note('pool','MySQL2: Connection, Pool และ Promise API',
      'Repository เป็นส่วนที่ส่ง SQL ไป MySQL ส่วน pool ช่วยจัดการ connection ที่นำกลับมาใช้ได้',[
        section('ลำดับการเชื่อมต่อ',['ติดตั้ง mysql2 แล้วนำเข้า mysql2/promise เพื่อใช้ async/await สร้าง pool ครั้งเดียวใน config และให้ Repository ใช้ร่วมกัน','SELECT ผ่าน query/execute คืนคู่ [rows, fields] จึง destructure const [rows] เพื่อเอาแถวข้อมูล ถ้าต้องการรายการเดียวใช้ rows[0] และจัดการกรณี []','pool.query จัดการยืมและคืน connection ให้ หากขอ getConnection เองต้อง release ใน finally และการทำ transaction ต้องใช้ connection เดียวกัน','pool.end ใช้ปิดระบบหรือจบ script ทดสอบ ไม่ควรปิดหลังทุก Request เพราะคำขอต่อไปยังต้องใช้ pool'])
      ],'await pool.query คืน [rows, fields] ไม่ใช่ตัว record โดยตรง และอย่าส่งรหัสผ่านฐานข้อมูลกลับ Client',
      "import mysql from 'mysql2/promise';\nexport const pool = mysql.createPool({\n  host: process.env.DB_HOST, user: process.env.DB_USER,\n  password: process.env.DB_PASSWORD, database: process.env.DB_NAME\n});\nconst [rows] = await pool.query('SELECT * FROM countries WHERE id = ?', [id]);"),
    note('parameters','Placeholder, Prepared Statement และ SQL Injection',
      'แยกข้อความ SQL ออกจากค่าที่ผู้ใช้ส่งมา เพื่อไม่ให้ input กลายเป็นส่วนหนึ่งของไวยากรณ์ SQL',[
        section('อ่านคำสั่งให้ถูก',['ห้ามต่อ req.params.id หรือข้อความค้นหาเข้า SQL โดยตรง ใช้ ? และ array ของค่าที่เรียงตรงตำแหน่ง','mysql2 query(sql, values) จัดรูปแบบ/escape ค่าทางฝั่ง Client ส่วน execute(sql, values) ใช้ server-side prepared statement คำว่าใช้ ? จึงไม่ได้หมายความว่าทุกคำสั่งเป็น prepared statement บน Server','Placeholder สำหรับค่าไม่สามารถแทนชื่อคอลัมน์หรือทิศทาง ORDER BY ได้ ต้องเลือกชื่อและ ASC/DESC จาก allowlist ที่โค้ดกำหนดเอง','การ bind ค่าช่วยเรื่อง Injection แต่ยังต้องตรวจชนิด ช่วงค่า และสิทธิ์ของ Request แยกต่างหาก'])
      ],'SQL คงรูปเดิม; ค่าผู้ใช้ส่งใน values และชื่อ field สำหรับ sort ต้องอยู่ใน allowlist',
      "// ค่าผู้ใช้เป็นข้อมูล ไม่ใช่ SQL\nconst [rows] = await pool.execute(\n  'SELECT * FROM countries WHERE name = ?', [name]\n);\n// ORDER BY ? จะไม่เลือกชื่อคอลัมน์ให้ตามที่ต้องการ",
      'ข้อความที่มีเครื่องหมายคำพูดถูกใช้เป็นค่าที่ค้นหา ไม่ใช่เงื่อนไข SQL เพิ่มเติม'),
    note('crud-results','อ่านผล SELECT / INSERT / UPDATE / DELETE',
      'แต่ละ SQL คืนผลคนละแบบ จึงต้องดูว่ากำลังอ่านแถวข้อมูลหรือ metadata ของการเขียน',[
        section('ตารางผลลัพธ์',[],{headers:['SQL','ค่าที่ใช้','สิ่งที่ต้องตรวจ'],rows:[['SELECT','rows และ rows[0]','[] หมายถึงไม่มีแถวที่ตรงเงื่อนไข'],['INSERT','result.insertId','ใช้ ID ที่ DB สร้างไปอ่านข้อมูลใหม่ อย่าเดา ID'],['UPDATE','result.affectedRows','อย่าใช้เลขนี้เพียงอย่างเดียวตัดสินว่ามี Resource อยู่หรือไม่เมื่อส่งค่าเดิม'],['DELETE','result.affectedRows','ไม่มีแถวถูกลบต้องจัดการตามสัญญา เช่น 404']]}),
        section('จุดเชื่อมกับข้อสอบ',['มิดเทอมไม่มี UNIQUE บน country_code/name ต้อง Query ตรวจซ้ำด้วย OR แล้วคืน 409; สัปดาห์ 8–9 มี SKU unique จึงมีทั้งการตรวจธุรกิจและการรับมือ unique constraint violation','FK ของ Cities อ้างถึง Countries การลบ parent ต้องทำตาม RESTRICT/CASCADE ที่ schema กำหนด ห้ามเดาว่าฐานข้อมูลลบ child ให้ทุกครั้ง','ถ้าจำเป็นต้องเขียนหลายแถวเป็นหน่วยเดียวให้ใช้ transaction: commit เมื่อครบ และ rollback เมื่อมีปัญหา ไม่ปล่อยข้อมูลแก้เพียงบางส่วน'])
      ],'อ่านก่อนแก้เพื่อแยก 404 จากกรณีส่งค่าเดิม และทดสอบด้วย GET หลัง POST/PUT/DELETE เสมอ',
      "const [result] = await pool.query(\n  'INSERT INTO countries (country_code, name) VALUES (?, ?)',\n  [countryCode, name]\n);\nreturn findOne(result.insertId);"),
    note('await-errors','ส่งข้อมูลและ Error ผ่านแต่ละ Layer',
      'Route รับ HTTP; Service ใช้กฎธุรกิจและ Mapper; Repository ติดต่อฐานข้อมูล ทุกชั้นต้องส่ง argument และรอ Promise ให้ครบ',[
        section('ตามค่าไปและกลับ',['Route อ่าน req.params.id แล้วส่งให้ Service; Service ส่งต่อ id ให้ Repository ผลลัพธ์ต้อง return กลับครบชั้น ถ้าลืม return ผู้เรียกจะได้ undefined','ลืม await ตอนเช็กผลของ async function จะได้ Promise ที่เป็น truthy แม้ผลจริงเป็น null การเช็ก if (!promise) จึงไม่ตรวจ not found','Repository ไม่ควรเรียก res.json เพราะผูก DB กับ HTTP; ให้ส่งค่าหรือ throw error แล้วให้ Route/Global handler แปลงเป็น HTTP','Validation และ business rules ต่างกัน: Schema ตรวจรูปแบบ ส่วน Service ตรวจว่ารายการนั้นมีจริงหรือผู้ใช้มีสิทธิ์ตามงาน'])
      ],'เห็น Promise แทนข้อมูลให้ตรวจ await; เห็น undefined ให้ตรวจ return และพารามิเตอร์ข้าม Layer',
      "// ถูก: รอผลก่อนตรวจ\nconst country = await repo.findOne(id);\nif (!country) throw new AppError('Country not found', 404);\nreturn mapper.toSummaryDTO(country);",
      'ตัวอย่างใช้ AppError ของโปรเจกต์ การไม่พบต้องส่งให้ error handler จัดรูปแบบตามใบงาน')
  ],
  errors: [
    note('propagation','Error Object, throw และการส่งต่อข้อผิดพลาด',
      'Error ทำให้เส้นทางปกติหยุดและส่งต่อไปยังผู้ที่รับผิดชอบ ไม่ใช่ข้อมูลสำเร็จที่ควร return ด้วย 200',[
        section('เข้าใจการไหล',['throw new Error ส่งต่อข้อผิดพลาด ส่วน return new Error คืน object ปกติให้ผู้เรียก ทั้งสองอย่างไม่เหมือนกัน','Error มี message, name และมักมี stack ส่วน status/statusCode/code ของ AppError เป็น field ที่แอปกำหนดเพิ่ม ต้องใช้ชื่อให้ตรงกัน','try/catch จับ synchronous throw และ rejection ของ Promise ที่ await ภายใน try ได้ การเรียก async function โดยไม่ await อาจทำให้ rejection หลุดออกจาก catch นี้','แยก expected operational error เช่น not found/DB unavailable ออกจาก programming bug เพื่อเลือกคำตอบที่ปลอดภัยและเก็บ log ช่วยแก้ปัญหา'])
      ],'throw/Promise rejection ส่ง Error ต่อ; catch ต้องจัดการหรือ throw ต่อ อย่ากลืน Error แล้วคืน success',
      "try {\n  const country = await service.getObject(id);\n  return res.json({ success: true, data: country });\n} catch (err) {\n  return next(err);\n}"),
    note('global-handler','Global Error Handler และ async ใน Express',
      'รวมรูปแบบ Error ไว้ที่เดียว ลดการตอบ JSON ไม่ตรงกันระหว่าง Endpoint',[
        section('ลำดับและ signature',['Error middleware ต้องมี 4 parameter (err, req, res, next) และวางหลัง Router; next(err) ข้าม middleware ปกติไปหา error middleware','Express 5 ส่ง rejection ของ Promise ที่ Route คืนให้อัตโนมัติ ส่วน Express 4 ต้องส่งด้วย next(err) หรือ wrapper ที่จับ Promise โค้ด try/await/catch(next) ใช้ได้กับทั้งสองแบบ','Error ใน callback ที่ไม่ได้เป็นส่วนของ Promise ที่คืน เช่น setTimeout ต้องจัดการใน callback แล้วส่ง next(err) เอง ไม่ควรสรุปว่า async error ทุกแบบถูกจับอัตโนมัติ','ถ้าส่ง header ไปแล้ว ให้ส่งต่อด้วย next(err) ตามกลไก Express แทนการตอบ JSON ซ้ำ ซึ่งอาจเกิด Headers already sent'])
      ],'สี่ parameter + วางท้าย + ส่ง Error ถูกเส้นทาง ไม่ return 200 เมื่อจริง ๆ เกิดข้อผิดพลาด',
      "app.use((err, req, res, next) => {\n  if (res.headersSent) return next(err);\n  const status = err.statusCode || 500;\n  res.status(status).json({\n    success: false, error: {\n      code: err.code || 'INTERNAL_ERROR',\n      message: status === 500 ? 'Internal server error' : err.message\n    }\n  });\n});",
      'แสดงรูปแบบ Global handler เพื่อเข้าใจแนวคิด; เมื่อทำมิดเทอมให้ใช้ field และ code ทั้งหมดตามใบงานของชุดนั้น'),
    note('status-policy','เลือก 400 / 401 / 403 / 404 / 409 / 500 / 503',
      'เลือกสถานะจากสาเหตุ แล้วส่ง Error Envelope ที่ตรงกับ API contract ไม่ใช่คืนสถานะเดียวทุกกรณี',[
        section('สถานการณ์ที่ควรจำ',[],{headers:['Status','สถานการณ์'],rows:[['400 Bad Request','Request ผิด เช่น JSON malformed หรือ input ผิดนโยบายที่กำหนด'],['401 Unauthorized','ไม่มี/ใช้หลักฐานยืนยันตัวตนที่ยอมรับไม่ได้ เช่น token หมดอายุ'],['403 Forbidden','รู้ตัวตนแล้วแต่ไม่มีสิทธิ์ทำงานนั้น'],['404 Not Found','Resource ที่ขอไม่มี'],['409 Conflict','ขัดกับข้อมูลปัจจุบัน เช่นรหัสซ้ำ'],['412 Precondition Failed','เงื่อนไขใน header เช่น If-Match ไม่ผ่าน'],['500 Internal Server Error','ปัญหาภายในที่ไม่คาดคิด'],['503 Service Unavailable','บริการไม่พร้อมชั่วคราวตามนโยบาย เช่นดึง key ยืนยัน token ไม่ได้']]}),
        section('คำตอบของ API กับข้อมูลสำหรับผู้พัฒนา',['response ต้องไม่เปิดเผย stack trace, SQL, password หรือข้อมูลภายใน เก็บรายละเอียดที่เหมาะสมใน log ฝั่ง Server','Error code และ schema เป็นสัญญาเฉพาะ API: INVALID_REQUEST/VALIDATION_ERROR ของสัปดาห์ 9 ไม่ใช่ชุดเดียวกับ DUPLICATE_RESOURCE ในมิดเทอม','422 ใช้ได้ในบางนโยบาย validation แต่ต้องดูสัญญา ข้อสอบและเทสที่ให้มาต่างหากเป็นตัวกำหนดว่าชุดนั้นคาด 400 หรือ 422'])
      ],'401 ตัวตน; 403 สิทธิ์; 404 ไม่พบ; 409 ชนข้อมูลเดิม; 500 ภายใน อย่าตีทุกปัญหาเป็น 404')
  ],
  dto: [
    note('entity-contract','Entity, Request DTO และ Response DTO',
      'Entity อธิบายข้อมูลที่เก็บ ส่วน DTO อธิบายข้อมูลที่ยอมรับหรือส่งผ่าน API จึงไม่จำเป็นต้องมี field เหมือนกัน',[
        section('แยกสามหน้าที่',[],{headers:['ชนิด','ตัวอย่าง','เหตุผล'],rows:[['Entity','id, name, email, password_hash, created_at','รูปแบบข้อมูลภายใน/ฐานข้อมูล'],['Request DTO','name, email และ field ที่อนุญาตให้แก้','ไม่ยอมให้ client กำหนด id/role เองหากสัญญาไม่อนุญาต'],['Response DTO','id, name, email ตามสัญญา','ไม่ส่ง password_hash หรือ field ภายในออกไป']]}),
        section('DTO ช่วยอะไร และไม่ทำอะไร',['ช่วยแยกสัญญาภายนอกจากชื่อคอลัมน์ ป้องกันข้อมูลเกินจำเป็น และทำให้เปลี่ยนฐานข้อมูลโดยคงรูปแบบ API ได้ง่ายขึ้น','DTO ไม่ได้ validate หรือ hash password ให้อัตโนมัติ ต้องมี Schema/validation/mapping ที่ทำงานจริง','รับ Body ควรเลือกเฉพาะ writable fields อย่านำ req.body ไปเขียนทุก key โดยไม่ตรวจ เพราะ field ภายในอาจถูกแก้โดยผู้เรียก'])
      ],'Request DTO = ยอมรับอะไร; Response DTO = เปิดเผยอะไร; Entity = เก็บอะไร'),
    note('mapper-shape','Mapper: Summary, Detail, ชื่อ Field และชนิดข้อมูล',
      'Mapper แปลง Entity เป็น DTO โดยเลือกและจัดรูป field ให้ตรงกับโจทย์ เช่น snake_case ไป camelCase',[
        section('จากบทเรียนสู่ข้อสอบ',['สัปดาห์ 7 ใช้ summary/detail สำหรับ Products และสัปดาห์ 8 มีแบรนด์ ส่วนชุดมิดเทอมใช้ Countries/Cities หลักเดียวกันคือรายการใช้ข้อมูลสรุป รายตัวใช้รายละเอียดตามสัญญา','ถ้าข้อสอบระบุ nested brand={id,name} ต้องส่งแบบนั้น ไม่แทนด้วย brandId เอง; ใน Countries ให้ cities เป็น array ของ DTO เมือง ไม่ส่ง DB row ตรง ๆ','ฟิลด์ boolean เช่น isCapital ต้องแปลงจากค่าฐานข้อมูลอย่างชัดเจน Number/Decimal/BigInt ก็ต้องจัดตามสัญญา ไม่ส่งทุกอย่างเป็น String เพื่อให้ JSON ไม่ error','เลือก field อย่างชัดเจนปลอดภัยกว่ากระจาย ...entity แล้วลบ field ลับ เพราะคอลัมน์ใหม่อาจรั่วออกไปในอนาคต'])
      ],'เทสอาจตรวจทั้งชื่อ key, nesting, ชนิดค่า, field ที่ไม่ควรมี และ null ไม่ใช่แค่ค่าที่เห็นบนหน้าจอ',
      "function toCityDTO(city) {\n  return { id: city.id, name: city.name,\n    population: Number(city.population),\n    isCapital: city.is_capital === 1 || city.is_capital === true };\n}",
      'เลือกเฉพาะ 4 field ของเมืองตามสัญญา ไม่ส่ง country_id หรือ is_capital ออกไป'),
    note('envelope','Response Envelope และ Metadata ที่ไม่หายตอน stringify',
      'ข้อมูลรายการและข้อมูลเกี่ยวกับรายการมีคนละหน้าที่: data เก็บ DTO ส่วน pagination เก็บผลนับและสถานะหน้า',[
        section('สิ่งที่ต้องแยก',['total คือจำนวนผลทั้งหมดหลังกรอง ไม่ใช่ data.length ของหน้าปัจจุบัน page/limit/totalPages เป็น metadata ที่ช่วยให้ Client สร้างปุ่มเปลี่ยนหน้า','อย่าเพิ่ม array.totalItems แล้วหวังว่า JSON.stringify(array) จะส่ง property นั้นออกไปด้วย JSON ของ array เก็บสมาชิกตาม index ควรแยก metadata ไว้ใน object envelope','ตัวอย่างสัปดาห์ 7–8 มี timestamp แต่มิดเทอม Countries ห้าม timestamp ต้องอ่าน contract รายชุด HTTP ไม่ได้บังคับชื่อ success/data หรือบังคับทุก API ให้มี envelope','เมื่อ total=0 ต้องส่ง [] และจำนวนผลที่เป็น 0 อย่างถูกต้อง อย่าใช้ if(total) จนทำให้ field ที่มีค่า 0 หาย'])
      ],'แยก data กับ metadata ใน object และอย่าเติม timestamp หรือ field จากข้อสอบคนละชุด',
      "const data = [{ id: 1, name: 'Thailand' }];\nconst response = { success: true, data,\n  pagination: { total: 25, page: 2, limit: 10, totalPages: 3,\n    hasNextPage: true, hasPrevPage: true } };\nJSON.stringify(response);",
      'หน้า 2 มีหน้าก่อนหน้า จึง hasPrevPage=true; ตัวอย่างนี้ไม่มี timestamp ตามสัญญามิดเทอม')
  ],
  filtering: [
    note('sql-pagination','SQL LIMIT/OFFSET และการตรวจ page/limit',
      'สูตรเหมือน Prisma แต่ MySQL ใช้ LIMIT ระบุจำนวนที่เอา และ OFFSET ระบุจำนวนที่ข้าม',[
        section('ลำดับที่ถูกต้อง',['อ่าน query → แปลงและตรวจจำนวนเต็ม → จำกัด limit ตามนโยบาย → คำนวณ offset ด้วย limit ที่ใช้จริง → Query แบบมี ORDER BY → นับจำนวนที่ตรง filter เดียวกัน','ตัวอย่าง limit ดิบ 1000 แต่จำกัดเหลือ 100 ถ้า page=2 ต้อง offset=100 ไม่ใช่ 1000 มิฉะนั้นข้ามข้อมูลผิดหน้า','parseInt("2abc") ได้ 2 จึงไม่ใช่การตรวจ input ที่เข้มงวด; Number("") ได้ 0 ต้องพิจารณาค่าว่างก่อนและตรวจ Number.isInteger ด้วย','นโยบาย invalid query อาจปฏิเสธหรือใช้ค่าทดแทนตามสัญญา ห้ามเปลี่ยน default/clamp ของชุดมิดเทอมเพราะเห็นตัวอย่างอีกชุดใช้ต่างกัน'])
      ],'Normalize ก่อน แล้วใช้ limit ตัวเดียวกันทั้งสูตร, SQL และ pagination response',
      "// ตัวอย่างนโยบาย strict แยกจาก default/clamp ของแต่ละข้อสอบ\nconst rawPage = query.page ?? '1';\nconst rawLimit = query.limit ?? '10';\nconst page = Number(rawPage), requested = Number(rawLimit);\nif (!Number.isInteger(page) || page < 1 ||\n    !Number.isInteger(requested) || requested < 1) {\n  throw new Error('Invalid pagination');\n}\nconst limit = Math.min(requested, 100);\nconst offset = (page - 1) * limit;\nconst [rows] = await pool.query(\n  'SELECT * FROM countries ORDER BY id ASC LIMIT ? OFFSET ?',\n  [limit, offset]\n);",
      'page=2, limit=1000 ถูกจำกัดเป็น limit=100 จึงส่ง [100,100] ไป Query'),
    note('pagination-boundaries','โจทย์คำนวณหน้าและ Boundary Cases',
      'ข้อสอบมักเปลี่ยนตัวเลขเพื่อดูว่าเข้าใจ total, page, limit และความหมายของหน้าว่างจริงหรือไม่',[
        section('ลองแทนค่าด้วยตาราง',[],{headers:['total / page / limit','offset','totalPages','hasNext / hasPrev'],rows:[['25 / 1 / 10','0','3','true / false'],['25 / 2 / 10','10','3','true / true'],['25 / 3 / 10','20','3','false / true'],['0 / 1 / 10','0','0','false / false']]}),
        section('ความผิดพลาดที่ต้องจับให้ได้',['Math.floor ทำหน้าสุดท้ายหายถ้าจำนวนไม่หารลงตัว ต้องใช้ Math.ceil(total/limit)','ข้อมูลว่างในหน้าที่เกินช่วงไม่ได้แปลว่า total=0 เพราะยังมีผลในหน้าอื่น ต้องใช้ COUNT กับ filter เดิม','hasNextPage = page*limit < total และ hasPrevPage = page>1 ตามสัญญาชุดนี้ สไลด์ตัวอย่างหน้า 2 ที่เขียน hasPreviousPage=false เป็นค่าที่ไม่สอดคล้องกับสูตร','Offset เหมาะกับการข้ามหน้า แต่หน้าลึกมีต้นทุนมากและข้อมูลเพิ่ม/ลบระหว่าง Request ทำให้ตำแหน่งเลื่อนได้ Cursor pagination อ้างตำแหน่งคีย์แทน แต่ต้องเลือก sort/cursor ที่สอดคล้องกัน'])
      ],'จำนวนแถวหน้าเดียวไม่ใช่ total; หน้าสุดท้ายอาจไม่เต็ม; page=2 มีหน้าก่อนหน้า')
  ],
  midterm: [
    note('cross-exam','เชื่อม Week 8–9 กับมิดเทอมโดยไม่ปนข้อกำหนด',
      'ใช้ข้อสอบตัวอย่างเพื่อฝึกวิธีอ่าน contract แต่เวลาตรวจชุด Countries & Cities ต้องยึดใบงานของชุดนี้ทุกครั้ง',[
        section('แนวร่วมที่นำมาฝึกได้',['ทุกชุดให้แยก Route/Controller → Service → Repository และ Mapper มี CRUD, DTO และ Error Handling พร้อมตรวจพฤติกรรมจริงผ่าน HTTP','วางแผนตามลำดับ: Identity/Prefix → รายการ → รายตัวและ 404 → POST/ซ้ำ → PUT → DELETE → ตรวจ JSON/metadata ทุกกรณี','อย่าเปลี่ยนชื่อ domain หรือเทคโนโลยีเพียงเพื่อให้ตรงตัวอย่างอื่น โจทย์มิดเทอมนี้ยังเป็น Express + MySQL2, Countries 25 และ Cities 83 รายการ']),
        section('จุดต่างที่ต้องดูในใบงาน',[],{headers:['ประเด็น','Week 8 / Week 9','ชุดมิดเทอมบนเว็บ'],rows:[['Domain / Runtime','Products+Brands; Week 9 เป็น Spring Boot','Countries+Cities; Express/MySQL2'],['Timestamp','Week 8 แสดง timestamp','ห้าม timestamp ตามใบงาน'],['PUT','Week 9 แทน writable fields ทั้งหมด','ตัวตรวจมิดเทอมส่ง field ที่แก้บางส่วน'],['Duplicate','SKU มี unique constraint','country_code/name ไม่มี UNIQUE ต้องตรวจ OR'],['DTO / Error','ใช้ชื่อ field และ error code ของแต่ละชุด','ใช้ Summary/Detail และ Error Envelope ของ Countries']]}),
        section('Checklist ก่อนกดตรวจทุกข้อ',['เปลี่ยน input แล้ว output เปลี่ยนจริงหรือไม่; GET หลัง mutation เห็นข้อมูลใหม่หรือไม่; ลบแล้ว GET ต้องได้ 404; ซ้ำต้องไม่เพิ่มจำนวนข้อมูล','ตรวจชื่อและชนิดของ field, empty Body สำหรับ 204, pagination count และไม่มี timestamp ไม่ใช่ตรวจแค่ Status หรือจำนวนเทสผ่าน'])
      ],'หลักคิดใช้ร่วมกันได้ แต่ Prefix, Field, Status, Error code และกฎ PUT ต้องยึด contract ของชุดที่กำลังทำ')
  ]
};

export const foundationChapters = [
  {id:'database',title:'MySQL และการเชื่อมต่อฐานข้อมูล',description:'Pool, SQL parameters, CRUD และข้อมูลที่เดินผ่านแต่ละ Layer',topics:[]},
  {id:'errors',title:'Error Handling',description:'ตาม Error จาก Service ไป Global Handler และเลือก HTTP Status ให้ถูก',topics:[]},
  {id:'dto',title:'DTO และสัญญาข้อมูล API',description:'แยก Entity, Request/Response DTO และจัด JSON ให้ตรงข้อกำหนด',topics:[]}
];
