import {examExtensions} from './exam-extensions.mjs';
// Original practice questions based on the supplied course topics and midterm API contract.
const bank = [];
function add(topic, th, en, choices, whyTh, whyEn) {
  const offset = bank.length % 4;
  const options = choices.map(choice => {
    const [thai, english = thai] = choice.split('|');
    return {th: thai, en: english};
  });
  const rotated = [...options.slice(offset), ...options.slice(0, offset)];
  bank.push({
    id: bank.length + 1,
    topic,
    question: {th, en},
    options: rotated,
    answer: (4 - offset) % 4,
    explanation: {th: whyTh, en: whyEn}
  });
}

add('http','req.params.id มาจากส่วนใดของ Request?','Where does req.params.id come from?',
  ['ค่าที่ตรงกับ :id ใน Route|The value matched by :id in a route','JSON ใน Body|JSON in the body','ค่า Header id|An id header','ตัวแปรในฐานข้อมูล|A database variable'],
  'Route /countries/:id จับค่าใน path เช่น /countries/7 ทำให้ req.params.id เป็น "7"','The route /countries/:id captures the path segment. /countries/7 gives req.params.id equal to "7".');
add('http','GET /countries?page=2 ส่ง page ไว้ที่ไหน?','Where is page supplied in GET /countries?page=2?',
  ['req.query.page','req.body.page','req.params.page','res.locals.page โดยอัตโนมัติ|Automatically in res.locals.page'],
  'ค่าหลัง ? เป็น Query Parameter จึงอ่านผ่าน req.query ส่วน params ใช้สำหรับส่วนที่ประกาศด้วย : ใน path','Values after ? are query parameters, read through req.query. Route parameters correspond to named path segments.');
add('http','Middleware ใดใช้รับ JSON Body ใน Express?','Which Express middleware parses a JSON request body?',
  ['express.json()','express.Router()','res.json()','app.listen()'],
  'app.use(express.json()) วางก่อน Route เพื่อแปลง JSON ที่ส่งมาภายใต้ Content-Type ที่รองรับเป็น req.body','Place app.use(express.json()) before routes to parse supported JSON requests into req.body.');
add('http','ลำดับการทำงานแบบแบ่งชั้นที่ใช้ในโจทย์คือข้อใด?','Which layered flow matches the exam project?',
  ['Route → Service → Repository|Route → Service → Repository','Repository → Browser → Route|Repository → Browser → Route','Mapper → CSS → Repository|Mapper → CSS → Repository','Database → HTML → Service ทุกครั้ง|Database → HTML → Service for every request'],
  'Route รับ Request, Service ประสานงานและกฎธุรกิจ, Repository ติดต่อฐานข้อมูล ก่อนส่งข้อมูลกลับตามลำดับ','Routes receive requests, services coordinate business operations, and repositories access the database before results return.');
add('http','สร้างประเทศสำเร็จตามใบงานต้องคืน Status ใด?','Which status does the exam require after creating a country?',
  ['201 Created','200 OK เท่านั้น|200 OK only','204 No Content','409 Conflict'],
  'ใบงาน POST ระบุ 201 พร้อมข้อมูลที่สร้าง ส่วน 409 ใช้เมื่อรหัสหรือชื่อซ้ำ','The POST requirement is 201 with the created object. A duplicate code or name requires 409.');
add('http','ลบสำเร็จตามใบงานต้องส่งอะไร?','What must a successful deletion return under the exam contract?',
  ['204 พร้อม Body ว่าง|204 with an empty body','204 พร้อม JSON success|204 with success JSON','201 พร้อมประเทศ|201 with the country','404 ทุกครั้ง|404 every time'],
  '204 No Content ไม่มี Response Body จึงใช้ res.status(204).end()','204 No Content has no response body. Use res.status(204).end().');
add('http','ค้นหา ID ที่ไม่มีในระบบตามใบงานต้องคืนอะไร?','What should the exam API return for an absent country ID?',
  ['404 และ success: false|404 and success: false','200 และข้อมูลประเทศแรก|200 and the first country','201 และ data ว่าง|201 and empty data','204 พร้อม HTML|204 with HTML'],
  '404 แสดงว่าไม่พบ Resource และใบงานกำหนด Error Envelope ที่มี success: false และ error','404 indicates an absent resource. The required error envelope contains success: false and error.');
add('http','ทำไมต้องตรวจประเทศซ้ำในโค้ดก่อน INSERT?','Why must the application check country duplicates before INSERT?',
  ['country_code และ name ไม่มี UNIQUE ตามโจทย์|The exam gives country_code and name no UNIQUE constraints','MySQL ไม่มี UNIQUE ให้ใช้|MySQL has no UNIQUE feature','POST ตรวจซ้ำให้เอง|POST checks duplicates automatically','DTO ลบข้อมูลซ้ำให้เอง|DTOs remove duplicate rows automatically'],
  'ฐานข้อมูลในโจทย์จงใจไม่ตั้ง UNIQUE สองฟิลด์นี้ จึงต้อง Query ตรวจรหัสหรือชื่อซ้ำแล้วคืน 409','The schema deliberately omits these unique constraints, so application code must check either field and return 409.');
add('http','Summary DTO ของรายการประเทศควรมีอะไร?','What should the country summary DTO contain?',
  ['id, countryCode, name, continent, population','ทุกคอลัมน์รวม created_at|Every column including created_at','เฉพาะ cities|Only cities','countryCode และ JWT secret|countryCode and a JWT secret'],
  'ใบงานกำหนด 5 ฟิลด์สรุป รายการเมืองและ headOfState อยู่ในรายละเอียด','The contract specifies five summary fields. Cities and headOfState belong to the detail response.');
add('http','next() ใน Middleware ใช้ทำอะไร?','What does next() do in middleware?',
  ['ส่งต่อการประมวลผลไป Middleware หรือ Handler ถัดไป|Continues to the next middleware or handler','ส่ง HTTP 200 ทันที|Immediately sends HTTP 200','เปิดฐานข้อมูลใหม่|Opens a new database','หยุด Server|Stops the server'],
  'เมื่อ Middleware ทำงานเสร็จโดยยังไม่ส่ง Response ต้องเรียก next() เพื่อให้ Request ไปต่อ','Middleware that has not ended the response calls next() to continue the request pipeline.');
add('http','เหตุใด await จึงใช้ใน Handler ปกติแบบ synchronous ไม่ได้?','Why cannot await be used inside an ordinary synchronous handler?',
  ['ต้องประกาศฟังก์ชันนั้นเป็น async|The containing function must be declared async','ต้องเปลี่ยน Request เป็น POST|The request must be POST','await ใช้เฉพาะ React|await only works in React','ต้องเพิ่ม HTTP Header async|An async HTTP header is required'],
  'ภายในฟังก์ชันต้องประกาศ async ก่อนใช้ await เพื่อรอ Promise ส่วน top-level await ใช้ได้ใน ES Module','Within a function, await requires an async function. Top-level await is also supported in ES modules.');
add('http','ตามใบงาน Response ทุก Endpoint ต้องไม่มีฟิลด์ใด?','Which field does the exam forbid in every response body?',
  ['timestamp','success','data','error'],
  'ใบงานระบุว่าไม่มี timestamp ทั้ง Success และ Error จึงต้องตรวจ helper และ Error Handler ด้วย','The contract excludes timestamp from both success and error bodies, including shared response helpers.');

add('prisma','Prisma ORM ทำหน้าที่หลักอะไร?','What is the main role of Prisma ORM?',
  ['ช่วยเข้าถึงฐานข้อมูลผ่าน model และ Client API|Accessing a database through models and a client API','สร้าง CSS อัตโนมัติ|Generating CSS automatically','ใช้แทน HTTP Protocol|Replacing HTTP','สร้าง JWT จากทุก Query|Creating a JWT for each query'],
  'ORM เชื่อมการทำงานของโปรแกรมกับข้อมูลเชิงสัมพันธ์ โดย Prisma Client มี API สำหรับ Query','An ORM connects application data operations with relational data. Prisma Client provides a query API.');
add('prisma','model ใน schema.prisma มีบทบาทอะไร?','What is a model in schema.prisma used for?',
  ['แทนโครงสร้างข้อมูลและเป็นพื้นฐานของ Prisma Client|Representing data structure and defining the client API','ตั้งค่าฟอนต์|Choosing fonts','เก็บ Access Token ผู้ใช้ทุกคน|Storing every user access token','กำหนด URL หน้าเว็บอย่างเดียว|Only defining webpage URLs'],
  'Model ใช้อธิบายตารางหรือข้อมูลและฟิลด์ ทำให้ Prisma สร้าง Client ตามโครงสร้างนั้น','Models describe data entities and fields, which Prisma uses to generate the client interface.');
add('prisma','คำสั่งใดสร้าง Prisma Client หลังแก้ Schema?','Which command generates Prisma Client after changing the schema?',
  ['npx prisma generate','npm start เท่านั้น|npm start only','npx prisma studio','git push'],
  'prisma generate สร้าง Client จาก Schema ปัจจุบัน ส่วน Studio เป็นเครื่องมือดูและแก้ข้อมูล','prisma generate generates the client from the current schema. Studio is an interface for viewing and editing data.');
add('prisma','prisma db pull ใช้ทำอะไร?','What does prisma db pull do?',
  ['อ่านโครงสร้างฐานข้อมูลมาเป็น Prisma Schema|Introspects a database into a Prisma schema','ลบข้อมูลทั้งหมด|Deletes all records','สร้างหน้าเว็บ|Builds a webpage','ดึง Git branch|Fetches a Git branch'],
  'db pull ใช้ introspection เพื่อสร้างหรือปรับ model ตามโครงสร้างฐานข้อมูลที่มีอยู่','db pull introspects an existing database to create or update the schema models.');
add('prisma','@id ใน Prisma Model หมายถึงอะไร?','What does @id mean on a Prisma field?',
  ['ฟิลด์ Primary Key|A primary-key field','ฟิลด์ซ่อนจาก JSON เสมอ|A field always hidden from JSON','ฟิลด์ต้องเป็น String เสมอ|A field that must always be a string','ฟิลด์สำหรับ JWT เท่านั้น|A field exclusively for JWTs'],
  '@id ระบุเอกลักษณ์หลักของ record ส่วน @default(autoincrement()) กำหนดค่าเพิ่มอัตโนมัติ','@id identifies a record with a primary key. @default(autoincrement()) adds automatic incrementing values.');
add('prisma','String? ใน Schema สื่ออะไร?','What does String? mean in a Prisma schema?',
  ['ฟิลด์อนุญาต null|The field permits null','ต้องเป็นข้อความ ?|The value must be a question mark','เป็น Array ของ String|An array of strings','ต้องส่งค่าเสมอและห้าม null|It always requires a non-null value'],
  'เครื่องหมาย ? ทำให้ฟิลด์เป็น optional/nullable ใน Data Model ต้องแยกจากกฎรับ Request ของ Zod','The ? makes the field optional/nullable in the data model. Request-validation rules remain a separate concern.');
add('prisma','@map("country_of_origin") มีหน้าที่อะไร?','What does @map("country_of_origin") do?',
  ['เชื่อมชื่อฟิลด์ Prisma กับชื่อคอลัมน์ใน DB|Maps a Prisma field name to a database column','เปลี่ยนค่าข้อมูลทุกแถว|Changes every stored value','ทำ Array.map ให้ทุก Query|Runs Array.map for each query','แปลงข้อมูลเป็นภาษาอังกฤษ|Translates the data into English'],
  'ใช้ชื่อฟิลด์ฝั่ง Client เช่น countryOfOrigin โดยเชื่อมกับคอลัมน์ country_of_origin','It lets the client use a field such as countryOfOrigin while the database column remains country_of_origin.');
add('prisma','ถ้าค้นด้วย Primary Key ที่ไม่ซ้ำควรใช้เมธอดใด?','Which method suits a lookup by a unique primary key?',
  ['findUnique({ where: { id } })','findMany({ data: id })','create({ where: id })','deleteMany({ select: id })'],
  'findUnique ใช้เงื่อนไขระบุ record แบบ unique และคืน record เดียวหรือ null เมื่อไม่พบ','findUnique looks up a record using a unique selector and returns a record or null.');
add('prisma','findMany() คืนผลลัพธ์รูปแบบใด?','What result shape does findMany() return?',
  ['Array ของ records|An array of records','HTTP Response โดยตรง|An HTTP response directly','JWT เสมอ|Always a JWT','Boolean เท่านั้น|Only a boolean'],
  'findMany คืนรายการข้อมูล ซึ่งอาจเป็น array ว่างได้ Route ยังต้องนำไปสร้าง Response','findMany returns a list that can be empty. The route still builds the HTTP response.');
add('prisma','การสร้าง record ด้วย Prisma ใส่ค่าที่ใด?','Where do you put values when creating a Prisma record?',
  ['create({ data: values })','create({ orderBy: values })','findUnique({ take: values })','delete({ include: values })'],
  'create ใช้ data สำหรับค่าที่จะบันทึก ส่วน where ใช้ระบุเงื่อนไขในการค้นหา','create uses data for values to persist. where is used to select records.');
add('prisma','upsert() เหมาะกับสถานการณ์ใด?','When is upsert() appropriate?',
  ['พบ record ให้แก้ ไม่พบให้สร้าง|Update an existing record or create an absent one','ลบทุกรายการ|Delete every record','เปลี่ยนตารางเป็น HTML|Convert a table into HTML','ตรวจลายเซ็น JWT|Verify a JWT signature'],
  'upsert มี where, update และ create เพื่อเลือกแก้หรือสร้างตามการมีอยู่ของ record','upsert uses where, update and create to update a matching record or create a new one.');
add('prisma','ถ้า id เป็น BigInt ควรระวังอะไรเมื่อส่ง res.json()?','What should you consider when sending a BigInt ID with res.json()?',
  ['แปลง BigInt เช่นเป็น String ก่อน serialize|Convert BigInt, for example to a string, before serialization','JSON รองรับ BigInt ตรง ๆ ทุกกรณี|JSON always supports BigInt directly','ลบ id ทิ้งทุกครั้ง|Always delete the ID','แปลงเป็น Date|Convert it into a date'],
  'JSON.stringify ไม่รองรับค่า BigInt โดยตรง ตัวอย่างในบทเรียนใช้ JSON replacer แปลงเป็น String','JSON.stringify does not directly serialize BigInt. The course example uses a JSON replacer to convert it to a string.');

add('jwt','Authentication ตอบคำถามใด?','Which question does authentication answer?',
  ['ผู้เรียกเป็นใคร?|Who is the caller?','หน้าจอมีสีอะไร?|What color is the screen?','ควรแบ่งหน้ากี่แถว?|How many rows per page?','ข้อมูลเรียงแบบใด?|How is data sorted?'],
  'Authentication ยืนยันตัวตน ส่วน Authorization ตรวจว่าตัวตนนั้นมีสิทธิ์ทำอะไร','Authentication establishes identity. Authorization determines what that identity is allowed to do.');
add('jwt','ผู้ใช้มี Token ถูกต้องแต่ไม่มี Role ที่ Route ต้องการ ควรคืนอะไร?','A valid authenticated user lacks the required role. Which status fits?',
  ['403 Forbidden','401 ทุกกรณี|401 in every case','201 Created','204 No Content'],
  '403 ใช้เมื่อยืนยันตัวตนได้แล้วแต่ไม่มีสิทธิ์ตามนโยบาย Route','403 applies when the caller is authenticated but lacks the required permission.');
add('jwt','JWT แบบ compact ที่เรียนมีส่วนใดบ้าง?','Which parts form the compact JWT structure taught in class?',
  ['Header, Payload, Signature','Query, Body, CSS','User, SQL, Table','Cookie, Session, HTML'],
  'JWT แบบลงลายเซ็นประกอบด้วยสามส่วนคั่นด้วยจุด โดย Signature ใช้ตรวจความถูกต้องของข้อมูล','A signed compact JWT has three dot-separated parts. Its signature supports integrity verification.');
add('jwt','การ Decode Payload สำเร็จบอกอะไรได้?','What does successfully decoding a JWT payload establish?',
  ['อ่านข้อมูลได้ แต่ต้อง Verify เพิ่มเพื่อเชื่อถือ|The claims are readable and still require verification','ลายเซ็นถูกต้องแน่นอน|The signature is definitely valid','Token ไม่หมดอายุแน่นอน|The token is definitely unexpired','ผู้ใช้เป็น Admin แน่นอน|The caller is definitely an admin'],
  'Decode เป็นการอ่านข้อมูล การเชื่อถือ Claims ต้อง Verify ลายเซ็นและเงื่อนไขที่เกี่ยวข้องก่อน','Decoding reads data. Trusting claims requires verifying the signature and the applicable validation conditions.');
add('jwt','ส่ง Access Token ตามตัวอย่างในบทเรียนอย่างไร?','How is the access token sent in the course example?',
  ['Authorization: Bearer <token>','Content-Type: Bearer','GET-Token: JSON','Authorization: Password <token>'],
  'ตัวอย่างใช้ Authorization Header แบบ Bearer และ Middleware แยก scheme กับ token ออกจากกัน','The example uses the Authorization header with the Bearer scheme, parsed by authentication middleware.');
add('jwt','exp ใน JWT ใช้ทำอะไร?','What is the purpose of the JWT exp claim?',
  ['กำหนดเวลาหมดอายุ|Specifies the expiration time','กำหนดจำนวนแถว|Specifies a row count','เก็บรหัสผ่านที่เข้ารหัส|Stores an encrypted password','กำหนดชื่อ Endpoint|Specifies an endpoint name'],
  'exp เป็น registered claim สำหรับเวลาหมดอายุ ตัวตรวจต้องตรวจเวลาและนโยบายที่ใช้','exp is a registered expiration-time claim. Verification must evaluate it under the configured policy.');
add('jwt','iss และ aud ใช้ตรวจอะไรตามลำดับ?','What do iss and aud identify respectively?',
  ['ผู้ออก Token และผู้รับเป้าหมาย|The token issuer and intended audience','ชื่อและรหัสผ่าน|Username and password','หน้าปัจจุบันและหน้าถัดไป|Current and next pages','ชื่อตารางและคอลัมน์|Table and column names'],
  'ตรวจ issuer และ audience เพื่อให้ Token มาจากผู้ออกที่คาดหวังและถูกออกมาสำหรับ API นี้','Checking issuer and audience helps ensure the token comes from the expected issuer and targets this API.');
add('jwt','RS256 ตรวจลายเซ็นด้วยกุญแจใด?','Which key is used to verify an RS256 signature?',
  ['Public key ของผู้ออก|The issuer’s public key','Private key ของผู้ใช้ทุกคน|Every user’s private key','รหัสผ่านฐานข้อมูล|The database password','ไม่ต้องใช้กุญแจ|No key'],
  'ผู้ออกลงลายเซ็นด้วย Private key และ API ตรวจด้วย Public key ตามแนวทางในบทเรียน','The issuer signs with a private key, and the API verifies with the corresponding public key.');
add('jwt','JWKS endpoint ของ Keycloak ใช้ทำอะไร?','What is the purpose of a Keycloak JWKS endpoint?',
  ['เผยแพร่ Public keys สำหรับตรวจ Token|Publishes public keys for token verification','แจก Private key ให้ทุกคน|Distributes the private key to everyone','ส่งข้อมูลประเทศ|Returns country records','เก็บ SQL Script|Stores SQL scripts'],
  'ตัวอย่าง jose ใช้ createRemoteJWKSet ดึงชุด Public keys และเลือก key ตาม kid','The jose example uses createRemoteJWKSet to retrieve public keys and select a key using kid.');
add('jwt','authenticate ควรวางตรงไหนเมื่อใช้ authorize?','Where should authenticate be placed relative to authorize?',
  ['ก่อน authorize|Before authorize','หลังส่ง Response|After sending the response','หลัง authorize เสมอ|Always after authorize','ใช้แทน Repository|In place of the repository'],
  'authenticate ตรวจ Token และตั้ง req.user ก่อนที่ authorize จะตรวจ Role ใน req.user','authenticate verifies the token and sets req.user before authorize checks roles on that identity.');
add('jwt','Refresh Token มีหน้าที่หลักใด?','What is the main purpose of a refresh token?',
  ['ขอ Access Token ใหม่ตามนโยบายของผู้ออก|Obtain a new access token under the issuer’s policy','ใช้เป็น Primary Key|Serve as a primary key','เป็น HTTP Status|Serve as an HTTP status','ทำให้ Access Token เดิมไม่มีวันหมดอายุ|Make the old access token never expire'],
  'Refresh Token ส่งไปยังระบบผู้ออก Token เพื่อขอ Access Token ใหม่ ไม่ได้เปลี่ยน exp ของ Token เดิม','A refresh token is submitted to the issuer to obtain a new access token. It does not modify the old token’s expiration.');
add('jwt','ในตัวอย่าง Middleware ถ้าดึง Verification keys ไม่ได้ จะใช้ Status ใด?','Which status does the supplied middleware use when verification keys cannot be obtained?',
  ['503 Service Unavailable','201 Created','204 No Content','409 Conflict'],
  'ตัวอย่างแยกปัญหาการดึง key เช่น JWKS timeout เป็น 503 ส่วน Token ไม่ถูกต้องหรือหมดอายุเป็น 401','The supplied example maps key retrieval failures such as JWKS timeouts to 503, and invalid or expired tokens to 401.');

add('validation','ทำไมต้องตรวจ Input ที่ Backend แม้ Frontend ตรวจแล้ว?','Why validate inputs on the backend even when the frontend validates them?',
  ['ผู้เรียกส่ง Request ตรงเข้า API ได้|Callers can send requests directly to the API','Frontend ตรวจได้เฉพาะสี|The frontend can only validate colors','เพื่อให้ฐานข้อมูลปิดตัว|To shut down the database','เพราะ GET ใช้ไม่ได้|Because GET does not work'],
  'req.body, req.params และ req.query มาจากผู้เรียก จึงต้องตรวจที่ขอบเขต API ก่อนใช้ข้อมูล','Request body, params and query are caller-controlled and must be validated at the API boundary.');
add('validation','Zod parse() กับ safeParse() ต่างกันอย่างไรเมื่อ validation ไม่ผ่าน?','How do Zod parse() and safeParse() differ on validation failure?',
  ['parse โยน Error; safeParse คืนผล success/error|parse throws; safeParse returns a success/error result','ทั้งคู่คืน true เสมอ|Both always return true','parse ส่ง HTTP เอง|parse sends HTTP automatically','safeParse ลบฐานข้อมูล|safeParse deletes the database'],
  'parse ใช้กับ try/catch ได้ ส่วน safeParse ให้ตรวจ result.success และอ่าน data หรือ error','parse can be handled with try/catch. safeParse returns a result whose success determines whether data or error is available.');
add('validation','หลัง safeParse สำเร็จควรส่งค่าใดให้ Service?','After successful safeParse, what should be passed to the service?',
  ['result.data','req.body เดิมเสมอ|Always the original req.body','result.error','ตัว Schema เอง|The schema object itself'],
  'result.data เป็นค่าที่ผ่านกฎและการแปลงแล้ว เช่น trim หรือ coerce ตัวอย่างเก็บไว้ใน res.locals.input','result.data contains validated and transformed values, such as trimmed or coerced data. The example stores it in res.locals.input.');
add('validation','optional() อนุญาตกรณีใด?','What does optional() permit?',
  ['ไม่ส่งฟิลด์นั้นมา หรือ undefined|Omitting the field or providing undefined','ส่ง null ได้โดยอัตโนมัติเสมอ|Automatically providing null in all cases','ส่งชนิดใดก็ได้|Providing any type','ส่งรหัสผ่านว่างเท่านั้น|Only providing an empty password'],
  'optional อนุญาต undefined ส่วน nullable ใช้สำหรับ null ต้องเลือกให้ตรงสัญญา API','optional permits undefined. nullable permits null. Choose according to the API contract.');
add('validation','nullable() ต่างจาก optional() ตรงไหน?','How does nullable() differ from optional()?',
  ['nullable อนุญาต null|nullable permits null','nullable แปลงทุกค่าเป็น String|nullable converts all inputs to strings','nullable ลบฟิลด์ออกเสมอ|nullable always removes the field','nullable บังคับส่ง undefined|nullable requires undefined'],
  'null เป็นค่าที่ส่งมาอย่างชัดเจน ส่วน undefined สื่อการไม่ได้ให้ค่า optional และ nullable จึงคนละเงื่อนไข','null is an explicit value, whereas undefined represents absence. optional and nullable therefore express different conditions.');
add('validation','ตามตัวอย่าง z.object() รับ key ที่ไม่ได้ประกาศอย่างไร?','How does z.object() handle unknown keys in the supplied example?',
  ['ตัด key ที่ไม่ประกาศออกจากผลที่ parse|Strips unknown keys from parsed output','ปฏิเสธเสมอเหมือน strictObject|Always rejects them like strictObject','เพิ่มเป็นคอลัมน์ใน DB|Adds them as database columns','เปลี่ยนเป็น Admin Role|Converts them into an admin role'],
  'ตัวอย่างเปรียบเทียบ z.object ที่ตัด unknown keys กับ z.strictObject ที่ปฏิเสธ Input นั้น','The lesson contrasts z.object, which strips unknown keys, with z.strictObject, which rejects them.');
add('validation','ต้องการปฏิเสธ unknown keys ตามบทเรียนควรใช้ข้อใด?','Which schema rejects unknown keys in the lesson?',
  ['z.strictObject({...})','z.any()','z.string().optional()','res.json()'],
  'strictObject ทำให้ Input ที่มี key เกินจาก Schema ไม่ผ่าน validation','strictObject causes input with undeclared keys to fail validation.');
add('validation','ทำไม Query page="2" ต้องแปลงก่อนใช้กับ Prisma skip/take?','Why should a query value page="2" be converted before Prisma pagination?',
  ['Query เป็น String แต่การคำนวณและ skip/take ต้องใช้ Number|Query values are strings, while calculations and skip/take require numbers','String ทำให้ HTTP เป็น POST|Strings change HTTP to POST','Prisma รับเฉพาะ Boolean|Prisma only accepts booleans','เพื่อเปลี่ยน Role|To change roles'],
  'ตัวอย่างใช้ coercion หรือ transform และตรวจว่าเป็นจำนวนเต็มที่อยู่ในช่วงที่อนุญาตก่อนคำนวณ','The examples coerce or transform values and validate their integer range before calculating pagination.');
add('validation','trim().min(1) ช่วยตรวจอะไร?','What does trim().min(1) help validate?',
  ['ข้อความหลังตัดช่องว่างต้องไม่ว่าง|The trimmed string must be nonempty','ค่าต้องเป็น Number|The value must be numeric','ข้อความต้องมีช่องว่างล้วน|The string must contain only spaces','ต้องมี JWT|A JWT must be present'],
  'trim ตัดช่องว่างหัวท้าย แล้ว min(1) จึงไม่ยอมรับข้อความที่มีเพียงช่องว่าง','trim removes surrounding whitespace, then min(1) rejects a string that becomes empty.');
add('validation','ต้องการตรวจ end มากกว่า start ควรใช้สิ่งใด?','What supports validating that end is later than start?',
  ['refine() พร้อมกฎเปรียบเทียบ|refine() with a comparison rule','findMany()','res.end()','@id'],
  'refine เพิ่มกฎที่ต้องเปรียบเทียบค่าหรือเงื่อนไขเฉพาะธุรกิจ โดยคืน true เมื่อผ่าน','refine adds custom rules, including comparisons between values, and passes when its predicate returns true.');
add('validation','JSON ที่อ่าน syntax ไม่ได้ควรแยกจากกรณีใด?','Malformed JSON should be distinguished from which case?',
  ['JSON อ่านได้แต่ค่าไม่ผ่าน Schema|Valid JSON whose values fail the schema','การกดปุ่มรีเฟรช|Refreshing a page','การเรียงข้อมูล ASC|Sorting ASC','การตั้งชื่อไฟล์|Naming a file'],
  'บทเรียนแยก malformed JSON เป็น 400 และ Schema failure อาจใช้ 422 หรือ 400 ตามนโยบายที่ประกาศ','The lesson distinguishes malformed JSON, mapped to 400, from schema failures, which use a documented 422 or 400 policy.');
add('validation','Prisma Schema แทน Input Validation ทั้งหมดได้หรือไม่?','Does a Prisma schema replace all input validation?',
  ['ยังต้องตรวจรูปแบบและกฎธุรกิจของ Request|Requests still need format and business-rule validation','ได้ เพราะ TypeScript ทำงานตรวจทุก Request เสมอ|Yes, TypeScript automatically validates every request','ได้ เพราะ HTTP ตรวจให้|Yes, HTTP validates it','ไม่ต้องตรวจ Body เลย|The body never needs validation'],
  'ฐานข้อมูลและ Model มีข้อจำกัดของตน แต่กฎอย่างข้อความห้ามว่าง รูปแบบอีเมล และ Query ต้องตรวจขณะรัน API','Models and database constraints do not cover every request rule. Nonempty strings, formats and query values need runtime validation.');

add('filtering','page=3 และ limit=5 ต้องใช้ offset/skip เท่าไร?','For page=3 and limit=5, what is offset/skip?',
  ['10','3','5','15'],
  'offset=(page−1)×limit=(3−1)×5=10 จึงข้าม 10 รายการก่อนดึงหน้านี้','offset=(page−1)×limit=(3−1)×5=10, so the query skips ten records.');
add('filtering','Prisma ใช้ตัวเลือกใดสำหรับ Offset Pagination?','Which Prisma options implement offset pagination?',
  ['skip และ take|skip and take','data และ create|data and create','iss และ aud|iss and aud','body และ params|body and params'],
  'skip ระบุจำนวนที่ข้าม และ take ระบุจำนวนที่จะดึง เทียบกับ SQL OFFSET และ LIMIT','skip specifies how many records to skip, and take how many to return, corresponding to OFFSET and LIMIT.');
add('filtering','total=25 และ limit=10 จะมี totalPages เท่าไร?','With total=25 and limit=10, how many totalPages are there?',
  ['3','2','10','25'],
  'ใช้ Math.ceil(25/10)=3 เพราะหน้าสุดท้ายที่มีเพียง 5 รายการยังนับเป็นหนึ่งหน้า','Math.ceil(25/10)=3. The last five records still form a page.');
add('filtering','ถ้ากรองสินค้าราคา 100–500 ค่า count ควรใช้เงื่อนไขใด?','When filtering products to prices 100–500, what condition should count use?',
  ['เงื่อนไขเดียวกับรายการที่กรอง|The same filter as the list query','นับสินค้าทั้งหมดโดยไม่กรอง|Count all products without filtering','นับเพียงจำนวนแถวในหน้านี้|Count only rows on the current page','นับเฉพาะ Brand เสมอ|Always count brands only'],
  'total ต้องเป็นจำนวนผลลัพธ์หลังกรองทั้งหมด จึงใช้ where เดียวกันทั้ง findMany และ count','total must represent all matching records, so findMany and count need the same where filter.');
add('filtering','where: { price: { gte: 100, lte: 500 } } หมายถึงอะไร?','What does where: { price: { gte: 100, lte: 500 } } mean?',
  ['ราคา 100 ถึง 500 รวมขอบเขต|Prices from 100 to 500 inclusive','ราคาน้อยกว่า 100 เท่านั้น|Only prices below 100','ราคามากกว่า 500 เท่านั้น|Only prices above 500','ราคาเท่ากับ 100 อย่างเดียว|Only prices equal to 100'],
  'gte คือมากกว่าหรือเท่ากับ และ lte คือน้อยกว่าหรือเท่ากับ','gte means greater than or equal to, and lte means less than or equal to.');
add('filtering','ต้องการหาชื่อที่มีคำว่า phone อยู่บางส่วน ใช้อะไร?','Which filter finds names containing phone?',
  ['name: { contains: "phone" }','name: { equals: "phone" } เท่านั้น|Only name: { equals: "phone" }','name: { take: "phone" }','name: { include: "phone" }'],
  'contains ใช้ค้นหาข้อความบางส่วน ส่วน equals ต้องตรงทั้งค่า','contains matches a substring, whereas equals requires equality of the value.');
add('filtering','หลายฟิลด์ใน where เดียวกันโดยทั่วไปสัมพันธ์แบบใด?','How are multiple field conditions in a where object combined by default?',
  ['AND','OR เสมอ|Always OR','NOT เสมอ|Always NOT','ไม่มีการกรอง|No filtering'],
  'เช่น name และ color ใน where ต้องผ่านทั้งสองเงื่อนไข ถ้าต้องการอย่างใดอย่างหนึ่งให้ประกาศ OR','For example, name and color in one where object must both match. Use OR explicitly for alternatives.');
add('filtering','ต้องการสินค้าเป็นสี Black หรือ White ใช้ข้อใด?','Which filter matches products that are Black or White?',
  ['OR: [{color: "Black"}, {color: "White"}]','AND: [{color: "Black"}, {color: "White"}]','take: ["Black", "White"]','orderBy: ["Black", "White"]'],
  'OR ยอมให้ผ่านอย่างน้อยหนึ่งเงื่อนไข สินค้าสีเดียวไม่จำเป็นต้องเป็นสองสีพร้อมกัน','OR requires at least one alternative to match, instead of requiring both color values simultaneously.');
add('filtering','select กับ include ใช้ต่างกันอย่างไร?','How do select and include differ?',
  ['select เลือกฟิลด์; include โหลดความสัมพันธ์|select chooses fields; include loads relations','select ลบข้อมูล; include เพิ่มข้อมูล|select deletes data; include creates data','ทั้งคู่ใช้ตั้งค่า JWT|Both configure JWTs','ทั้งคู่ใช้กำหนด HTTP Status เท่านั้น|Both only set HTTP statuses'],
  'บทเรียนใช้ select เพื่อลดฟิลด์ที่ส่ง และ include เพื่อดึงข้อมูลที่มีความสัมพันธ์ เช่น product กับ brand','The lesson uses select to limit returned fields and include to load related records, such as a product’s brand.');
add('filtering','ทำไมตัวอย่าง Pagination ใช้ orderBy: { id: "asc" }?','Why does the pagination example use orderBy: { id: "asc" }?',
  ['กำหนดลำดับผลลัพธ์ให้ชัดก่อนแบ่งหน้า|Defines an explicit result order before slicing pages','ทำให้ total เพิ่มขึ้น|Increases total','เปลี่ยน id ทุกแถว|Changes every row ID','ทำให้ Token ใช้ได้|Makes a token valid'],
  'การเรียงด้วยคีย์ที่ไม่ซ้ำช่วยกำหนดลำดับแน่นอนสำหรับแบ่งหน้า แต่ข้อมูลที่เปลี่ยนระหว่าง Request ยังอาจกระทบ Offset ได้','Ordering by a unique key defines a stable ordering. Concurrent data changes can still affect offset pagination across requests.');
add('filtering','ใช้เงื่อนไข if (minPrice && maxPrice) มีปัญหาเมื่อใด?','When can if (minPrice && maxPrice) be problematic?',
  ['เมื่อขอบเขตที่อนุญาตมีค่า 0|When a permitted boundary is zero','เมื่อค่าทั้งคู่มากกว่า 0 เสมอ|Whenever both values are positive','เมื่อไม่มี CSS|When CSS is absent','เมื่อใช้ GET เท่านั้น|Only with GET'],
  '0 เป็น falsy ถ้านโยบายอนุญาต 0 ควรตรวจการมีอยู่ด้วย !== undefined แล้วเพิ่มแต่ละขอบเขตตามที่ส่งมา','Zero is falsy. When zero is valid, check for undefined and construct each supplied bound independently.');
add('filtering','hasNextPage สำหรับ page=2, limit=10, total=25 เป็นค่าใด?','What is hasNextPage for page=2, limit=10 and total=25?',
  ['true','false','null','25'],
  'page×limit=20 ยังน้อยกว่า total=25 จึงยังมีหน้าถัดไป','page×limit=20 is less than total=25, so another page exists.');

// Keep the old bank for migrating local answers only when the entire question still matches.
export const legacyTheoryQuestions = [...bank];
const retained = {
  http:[1,3,4,5,6], database:[], errors:[], dto:[9],
  prisma:[13,15,16,18,19,20,21,23,24], jwt:[25,26,27,28,29,30,31,32,33,35],
  validation:[37,38,39,40,41,43,45,46], filtering:[49,50,51,52,53,56,58,59]
};
bank.length = 0;
for (const [topic, ids] of Object.entries(retained)) {
  for (const id of ids) bank.push({...legacyTheoryQuestions[id-1],topic,id:bank.length+1});
  for (const question of examExtensions.filter(question=>question[0]===topic)) add(...question);
}
export const theoryBankRevision = 'connected-lessons-1-13-v3';
export const questionSignature = question => JSON.stringify([question.question,question.options,question.answer,question.explanation]);
export const theoryTopics = {
  http:{th:'HTTP / Node.js / Express / REST',en:'HTTP / Node.js / Express / REST'},
  database:{th:'MySQL และ Repository',en:'MySQL and repositories'},
  errors:{th:'Error Handling',en:'Error handling'},
  dto:{th:'DTO และสัญญา JSON',en:'DTOs and JSON contracts'},
  prisma:{th:'Prisma ORM',en:'Prisma ORM'},
  jwt:{th:'JWT และสิทธิ์การเข้าถึง',en:'JWT and access control'},
  validation:{th:'Input Validation / Zod',en:'Input validation / Zod'},
  filtering:{th:'Filtering / Sorting / Pagination',en:'Filtering / Sorting / Pagination'}
};
export {bank as theoryQuestions};
