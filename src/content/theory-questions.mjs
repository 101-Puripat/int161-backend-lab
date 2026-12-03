import {theoryQuestions as priorQuestions,legacyTheoryQuestions,questionSignature} from './legacy-theory-questions.mjs';
export {legacyTheoryQuestions,questionSignature};
export const theoryBankRevision='final-topics-55-v5';
export const theoryTopics={prisma:{th:'Prisma: Pagination / Filtering / Relations',en:'Prisma: Pagination / Filtering / Relations'},jwt:{th:'Authentication และ Authorization',en:'Authentication and Authorization'},validation:{th:'Input Validation / Zod',en:'Input validation / Zod'}};
const bank=[];
function add(topic,readingChapter,readingTopic,th,en,choices,whyTh,whyEn){
 const offset=bank.length%4,options=choices.map(c=>{const [th,en=th]=c.split('|');return {th,en};});
 bank.push({id:bank.length+1,topic,reading:{chapterId:readingChapter,topicId:readingTopic},question:{th,en},options:[...options.slice(offset),...options.slice(0,offset)],answer:(4-offset)%4,explanation:{th:whyTh,en:whyEn}});
}
function carry(topic,id,chapter,readingTopic,legacy=false){const q=(legacy?legacyTheoryQuestions:priorQuestions).find(q=>q.id===id);bank.push({...q,id:bank.length+1,topic,reading:{chapterId:chapter,topicId:readingTopic}});}
for(const [id,target] of [[31,'crud'],[32,'crud']])carry('prisma',id,'prisma',target);
for(const [id,target] of [[53,'page-math'],[54,'offset-cursor'],[55,'page-math'],[56,'count-order'],[57,'where'],[58,'conditions'],[59,'sorting'],[60,'conditions']])carry('prisma',id,'filtering',target);
carry('prisma',57,'prisma','relations',true);
add('prisma','prisma','relations','ต้องการ products พร้อม brand.name โดยไม่ส่งฟิลด์แบรนด์อื่น ควรเขียนอย่างไร?','Which query loads products with only brand.name from the related brand?',
 ['findMany({ include: { brand: { select: { name: true } } } })','findMany({ where: { brand: true } })','findMany({ take: { brand: true } })','findMany({ data: { brand: true } })'],
 'include โหลด relation และ select ภายในเลือก field ของ relation นั้น ส่วน scalar fields ของ product ยังส่งตามค่าเริ่มต้น','include loads the relation; nested select limits its fields. Product scalar fields remain included by default.');
add('prisma','prisma','relations','ใช้ select และ include ระดับบนสุดพร้อมกันใน Query เดียวได้หรือไม่?','Can a query use select and include at the same top level?',
 ['ไม่ได้ เลือกวิธีหนึ่ง หรือใช้ nested select ภายใน relation|No; choose one or use nested select for a relation','ได้เสมอและ Prisma รวมให้อัตโนมัติ|Always; Prisma merges them','ได้เฉพาะเมื่อมี take|Only with take','ได้ถ้าเป็น GET|Only for GET'],
 'Prisma ไม่อนุญาต select และ include ที่ระดับเดียวกัน ใช้ select ที่ระบุ scalar และ relation หรือ include พร้อม nested select','Prisma does not allow select and include at the same level. Use select for scalars and relations, or include with nested select.');
add('prisma','prisma','relations','Brand 1:N Product: field brandId กับ field brand ใน Prisma ต่างกันอย่างไร?','In Brand 1:N Product, how do brandId and brand differ?',
 ['brandId เป็น scalar FK; brand เป็น relation field|brandId is the scalar foreign key; brand is the relation field','ทั้งคู่เป็นตารางใหม่|Both are new tables','brand เป็น String เสมอ|brand is always a string','brandId ใช้สำหรับจัดสี CSS|brandId controls CSS colors'],
 'brandId เก็บค่าอ้างอิง ส่วน brand ใช้ Query ข้อมูลสัมพันธ์ผ่าน select/include และ relation operations','brandId stores the reference value. brand exposes the relation for selection, inclusion and relational operations.');
add('prisma','prisma','relations','หา Brand ที่มีสินค้าอย่างน้อยหนึ่งชิ้นราคาเกิน 1000 ใช้ relation filter ใด?','Which relation filter finds brands with at least one product priced over 1000?',
 ['products: { some: { price: { gt: 1000 } } }','products: { every: { price: { gt: 1000 } } }','products: { none: { price: { gt: 1000 } } }','products: { take: 1000 }'],
 'some คือมีอย่างน้อยหนึ่ง record ที่เข้าเงื่อนไข every คือทุก record และ none คือไม่มี record ที่ตรง','some requires at least one match; every checks all related records, and none requires no matches.');
add('prisma','prisma','relations','Brand ที่ไม่มี Product เลย ผ่าน products: { every: { price: { gt: 1000 } } } หรือไม่?','Does a brand with no products satisfy every: { price: { gt: 1000 } }?',
 ['ผ่าน ถ้าต้องการบังคับว่าต้องมีสินค้าให้เพิ่ม some: {}|Yes; add some: {} if at least one product is required','ไม่ผ่านเสมอ|Never','Prisma จะสร้างสินค้าให้|Prisma creates a product','ต้องเปลี่ยนทุก id เป็น String|Every ID must be converted to a string'],
 'every ไม่ได้ยืนยันว่ามี relation อย่างน้อยหนึ่งรายการ เมื่อไม่มีสินค้าจึงไม่มีรายการที่ผิดเงื่อนไข เพิ่ม some:{} เพื่อบังคับการมีอยู่','every does not require a related record to exist. With no products there is no violating record; some:{} additionally requires existence.');
add('prisma','prisma','relations','where: { products: { some: { stock: { gt: 0 } } } } แล้ว include: { products: true } คืนลูกสินค้าเฉพาะที่ stock>0 หรือไม่?','Does filtering brands by some stock>0 and then including products:true return only in-stock child products?',
 ['ไม่ where ของแม่เลือก Brand; ต้องใส่ where ใน nested products เพิ่มเพื่อกรองลูก|No; the parent filter chooses brands. Add a nested where to filter included products','ใช่ ลูกถูกกรองตามแม่ทุกครั้ง|Yes, children inherit the parent filter','ไม่คืน products เลย|It never returns products','Prisma จะลบลูกที่ stock=0|Prisma deletes out-of-stock products'],
 'การคัดเลือก parent กับการกรอง array ลูกเป็นคนละขั้น Query ต้องระบุ nested where หากต้องการจำกัดลูกด้วย','Selecting parent records and filtering included child arrays are separate operations. Use a nested where to limit the child array.');
add('prisma','prisma','relations','ต้องการ Brand พร้อมจำนวนสินค้าโดยไม่โหลดสินค้าทั้ง array ใช้อะไร?','How can a brand include its product count without loading the entire array?',
 ['include: { _count: { select: { products: true } } }','include: { products: true } แล้วนับอย่างเดียว|Always load every product and count it','take: { products: true }','where: { _count: true }'],
 '_count เลือกนับ relation ได้ ทำให้ได้จำนวนที่ต้องการโดยไม่จำเป็นต้องโหลดข้อมูลลูกทั้งหมด','_count can select relation counts without requiring the complete child collection.');
add('prisma','filtering','offset-cursor','หน้าถัดไปแบบ cursor ใช้ cursor:{id:lastId}, take:5 ทำไมตัวอย่างจึงเพิ่ม skip:1?','Why add skip:1 to cursor:{id:lastId}, take:5 for the next page?',
 ['ข้าม record ของ cursor เพื่อไม่ให้ซ้ำหน้าก่อน|To exclude the cursor record from the next page','ข้ามหน้าแรกทั้งหมด|To skip the entire first page','ทำให้ take กลายเป็น 1|To change take to one','ใช้แทน orderBy ทุกกรณี|To replace orderBy in every case'],
 'cursor ระบุตำแหน่งอ้างอิง skip:1 ช่วยไม่คืนรายการที่ใช้อ้างอิงซ้ำ ต้องใช้ cursor และ sort ที่เข้ากัน','The cursor identifies the boundary record; skip:1 excludes that record. Cursor and ordering must be compatible.');
add('prisma','filtering','conditions','where: { AND:[{price:{gte:100}},{price:{lte:500}}], NOT:{color:"Red"} } เลือกอะไร?','What matches AND price>=100 and price<=500, with NOT color:"Red"?',
 ['ราคา 100–500 รวมขอบ และสีไม่ใช่ Red|Price 100–500 inclusive, excluding Red','ราคาอยู่นอกช่วง หรือสี Red|Outside the range or Red','สินค้า Red เท่านั้น|Only Red products','ไม่มีการกรอง|No filtering'],
 'AND ต้องผ่านทุกเงื่อนไข NOT ตัดรายการที่ตรงเงื่อนไขนั้นออก ต้องอ่าน operators และการรวมเงื่อนไขแยกกัน','AND requires all conditions; NOT excludes its condition. Read both the operators and their combination.');
add('prisma','filtering','sorting','แบ่งหน้าด้วย price ที่มีค่าซ้ำ ควรเพิ่มอะไรเพื่อกำหนดลำดับของรายการที่ราคาเท่ากัน?','When paginating by nonunique price, what gives equal-price items an explicit order?',
 ['orderBy: [{price:"asc"},{id:"asc"}]','orderBy: {price:"asc"} เท่านั้นทำให้ไม่เปลี่ยนแน่นอน|Only orderBy: {price:"asc"} always guarantees it','ลบ id ทุกตัว|Remove all IDs','เปลี่ยนเป็น POST|Use POST'],
 'คีย์เสริมที่ unique เช่น id ช่วยกำหนด tie-breaker การเปลี่ยนข้อมูลระหว่าง Request ยังมีผลต่อ offset ได้','A unique tie-breaker such as id defines the order among equal prices. Concurrent mutations can still affect offsets across requests.');
add('prisma','filtering','count-order','page=5, limit=10 ได้ data=[] แต่ count(where)=23 ควรสรุป total เป็นเท่าไร?','Page 5 with limit 10 returns [], while count(where)=23. What is total?',
 ['23','0','5','10'],
 'หน้าที่เกินช่วงว่างได้ แต่ยังมี 23 รายการที่ตรงเงื่อนไขในหน้าอื่น total ต้องมาจาก count ไม่ใช่ data.length','An out-of-range page may be empty while 23 matching records exist. total comes from count, not the page length.');
for(const [id,target] of [[35,'roles'],[36,'roles'],[37,'jwt-parts'],[38,'jwt-parts'],[39,'verification-policy'],[40,'claims'],[41,'claims'],[42,'algorithms'],[43,'jwks'],[44,'jwks']])carry('jwt',id,'jwt',target);
add('jwt','jwt','roles','Protected Route ไม่มี Authorization header ควรคืนอะไรตามนโยบายที่เรียน?','What should a protected route return when the Authorization header is missing?',
 ['401 Unauthorized','403 Forbidden เสมอ|Always 403 Forbidden','200 พร้อมข้อมูล|200 with data','201 Created'],
 'ยังไม่มีหลักฐานยืนยันตัวตนที่ยอมรับได้จึงเป็น 401 ส่วน 403 ใช้เมื่อผ่านการยืนยันตัวตนแล้วแต่ไม่มีสิทธิ์','Missing acceptable authentication gives 401; 403 is for an authenticated caller lacking permission.');
add('jwt','jwt','algorithms','HS256 ใช้กุญแจอย่างไรในการลงและตรวจลายเซ็น?','Which key pattern does HS256 use for signing and verification?',
 ['Shared secret เดียวกัน|The same shared secret','Private key ลงและ Public key ตรวจ|Private key signs; public key verifies','Public key ลงเสมอ|A public key always signs','ไม่มีกุญแจเพราะเป็น Base64|No key, because it is Base64'],
 'HS256 เป็น symmetric MAC ใช้ shared secret ต่างจาก RS256 ที่เป็น asymmetric signature','HS256 is a symmetric MAC using a shared secret, unlike the asymmetric signature scheme RS256.');
add('jwt','jwt','claims','Token ลายเซ็นถูก แต่ nbf อยู่ในอนาคต ควรทำอย่างไร?','A token has a valid signature but nbf is in the future. What should happen?',
 ['ปฏิเสธตามนโยบายเวลา เพราะยังไม่ถึงเวลาเริ่มใช้|Reject under the time policy because it is not valid yet','ยอมรับเพราะดูแค่ลายเซ็น|Accept because only signatures matter','เปลี่ยน exp ใน Payload เอง|Edit exp in the payload','ให้ Role admin|Grant admin'],
 'ต้องตรวจ Claims ด้วย nbf คือ not before และ exp คือหมดอายุ อาจมี tolerance ที่กำหนดไว้อย่างชัดเจน','Claims must be validated too: nbf is not-before and exp is expiry, subject to explicitly configured clock tolerance.');
add('jwt','jwt','claims','ควรใช้ Claim ใดเป็นตัวอ้างอิงเจ้าของข้อมูลหลัง Verify Token แล้ว?','Which claim identifies the subject after token verification?',
 ['sub','exp','alg','kid'],
 'sub ระบุตัวตนของ subject ใช้เทียบ ownership ตามนโยบายได้ exp เป็นเวลา alg อยู่ header และ kid ใช้เลือก key','sub identifies the subject and may support ownership checks. exp is a time; alg and kid are header information.');
add('jwt','jwt','verification-policy','ลำดับ authenticate และ authorize ควรเป็นอย่างไร?','What is the correct authentication/authorization order?',
 ['Verify Token แล้วจึงตรวจสิทธิ์จากตัวตนที่เชื่อถือได้|Verify the token, then authorize the trusted identity','อ่าน role จาก token ที่ยังไม่ verify แล้วอนุญาตเลย|Authorize unverified role claims','ตรวจสิทธิ์จาก CSS ของปุ่ม|Use button CSS as authorization','ให้ Frontend ตรวจเพียงอย่างเดียว|Let only the frontend check'],
 'สิทธิ์ต้องมาจาก Claims ที่ผ่านการตรวจแล้ว และ Backend ต้องบังคับนโยบาย ไม่พึ่งการซ่อนปุ่ม','Authorization must use verified identity data and be enforced by the backend, not merely by hiding frontend controls.');
add('jwt','jwt','pkce','ใน Authorization Code + PKCE ค่า code_verifier มีหน้าที่ใด?','What is code_verifier used for in Authorization Code + PKCE?',
 ['พิสูจน์ตอนแลก code ว่าเป็น client ที่เริ่ม flow ด้วย challenge นั้น|Prove at code exchange that the caller started the flow using its challenge','เป็น password ของฐานข้อมูล|It is the database password','เป็นลายเซ็น JWT ที่ Server ต้องแจกให้ทุกคน|It is a JWT signing key shared with everyone','ใช้เปลี่ยน aud ของ Token|It changes the token audience'],
 'Client สร้าง verifier เก็บไว้ และส่ง challenge ตอนเริ่ม จากนั้นส่ง verifier ตอนแลก code ช่วยลดการนำ code ที่ถูกดักไปใช้','The client retains a verifier, sends its challenge initially, and later presents the verifier at code exchange to mitigate intercepted-code reuse.');
add('jwt','jwt','authorization-models','ผู้ใช้ login แล้วและมี role=user ต้องอ่าน order ของตัวเองเท่านั้น ควรตรวจอะไรเพิ่ม?','A logged-in user with role=user may read only their own orders. What else must be checked?',
 ['เจ้าของ order ต้องตรงกับตัวตนผู้ใช้ตามนโยบาย|Order ownership must match the user identity under the policy','role=user แปลว่าอ่านได้ทุกคน|role=user permits all orders','แค่ซ่อน order ในหน้าเว็บ|Only hide orders in the UI','ใช้ 200 แม้ไม่ใช่เจ้าของ|Return 200 even for another owner'],
 'Role อย่างเดียวไม่ยืนยัน ownership ต้องเช็กความสัมพันธ์ผู้ใช้กับ Resource ฝั่ง Backend เพื่อป้องกันการเดา ID แล้วอ่านข้อมูลคนอื่น','A role alone does not establish ownership. Enforce the user/resource relationship server-side to prevent access by guessed IDs.');
add('jwt','jwt','jwks','ลบ Token ใน Browser ตอน Logout ทำให้ Access Token ที่ถูกคัดลอกไว้หมดอายุทันทีเสมอหรือไม่?','Does deleting browser tokens at logout always invalidate a copied access token immediately?',
 ['ไม่เสมอ ต้องดู expiry/revocation และนโยบายตรวจของระบบ|No; it depends on expiry, revocation and the verification policy','ใช่ ลายเซ็นทุกสำเนาถูกลบเอง|Yes, all copies lose their signatures','ใช่ เพราะ Base64 อ่านไม่ได้แล้ว|Yes, Base64 becomes unreadable','ต้องเปลี่ยนทุก Role เป็น admin|Every role must change to admin'],
 'Token ที่ตรวจแบบ stateless อาจใช้ได้จนหมดอายุหากไม่มีการเพิกถอนที่บังคับตรวจ การ Logout/Refresh session กับอายุ Access Token ต้องแยกกัน','A statelessly verified token may remain usable until expiry unless enforced revocation applies. Logout/refresh sessions and access-token lifetime are distinct.');
for(const [id,target] of [[45,'boundary'],[46,'parse'],[47,'parse'],[48,'optional'],[49,'optional'],[50,'object-composition'],[51,'strings-reference'],[52,'custom-async']])carry('validation',id,'validation',target);
carry('validation',42,'validation','object-composition',true);
add('validation','validation','query-validation','z.coerce.boolean().parse("false") ตาม JavaScript coercion ได้อะไร?','What is z.coerce.boolean().parse("false") under JavaScript coercion?',
 ['true','false','undefined','โยน Error เสมอ|Always throws'],
 'String ที่ไม่ว่างเป็น truthy จึงได้ true ต้องกำหนดการแปลง query string เป็น Boolean ตามนโยบาย ไม่ใช้ Boolean coercion แบบเดา','A nonempty string is truthy, so the result is true. Define explicit string-to-boolean parsing for the API policy.');
add('validation','validation','custom-async','Schema มี async refine ควรใช้ API ใดเพื่อตรวจโดยไม่ throw แบบ safe result?','Which safe-result API should validate a schema containing an async refinement?',
 ['safeParseAsync()','safeParse() เท่านั้น|Only safeParse()','JSON.stringify()','findMany()'],
 'กฎ async ต้องใช้ parseAsync หรือ safeParseAsync และ await ผล safeParseAsync ยังคงให้ success/data หรือ error','Async rules require parseAsync or safeParseAsync and awaiting the result. safeParseAsync still returns success/data or error.');
add('validation','validation','optional','Schema ต้องรับทั้ง {} และ {website:null} ควรนิยาม website อย่างไร?','How should website be defined to accept both {} and {website:null}?',
 ['z.string().nullable().optional()','z.string()','z.string().optional() อย่างเดียว|Only z.string().optional()','z.string().nullable() และต้องส่ง key เสมอ|z.string().nullable() with a required key'],
 'optional ยอมให้ key หายหรือ undefined ส่วน nullable ยอมให้ null ต้องใช้ทั้งสองหากสัญญาอนุญาตทั้งคู่','optional permits absence/undefined; nullable permits null. Combine them when the contract allows both.');
add('validation','validation','object-composition','ใช้ schema.partial() สำหรับ Update แล้ว safeParse({}) ผ่าน ควรทำอย่างไรถ้าห้าม Update ว่าง?','schema.partial() accepts {}. What is needed if empty updates are forbidden?',
 ['เพิ่ม refine ตรวจว่ามี writable field อย่างน้อยหนึ่ง field|Add a refinement requiring at least one writable field','partial ห้าม object ว่างให้อัตโนมัติ|partial automatically rejects empty objects','เปลี่ยนเป็น nullable ทุก field|Make every field nullable','ส่ง 201 โดยไม่แก้ข้อมูล|Send 201 without updating'],
 'partial ทำให้ field ละได้ แต่ไม่บังคับว่าต้องมี field ส่งมา ต้องเพิ่มเงื่อนไข object ไม่ว่างตาม contract','partial makes fields optional but does not require at least one. Add a nonempty-object rule under the contract.');
add('validation','validation','parse','Schema trim/transform สำเร็จ แต่ Service ยังใช้ req.body ดิบ ผลเสียคืออะไร?','A schema trims/transforms successfully, but the service uses raw req.body. What is the issue?',
 ['ค่าที่ normalize แล้วไม่ถูกนำไปใช้ ควรส่ง result.data|Normalization is discarded; pass result.data','Prisma จะแก้ให้ทุกกรณี|Prisma always fixes it','safeParse แก้ req.body เดิมให้อัตโนมัติเสมอ|safeParse always mutates req.body','HTTP จะแปลงทุก String เป็น Number|HTTP converts every string to a number'],
 'parsed output อาจต่างจาก input ต้องส่ง data ที่ตรวจแล้ว เช่นผ่าน res.locals ไป Service โดยไม่หวังว่า object เดิมถูกแก้','Parsed output can differ from input. Pass validated data, for example through res.locals, rather than expecting input mutation.');
add('validation','validation','validation-contract','POST ไม่ผ่าน validation ควรเกิดอะไรกับฐานข้อมูล?','What should happen to the database when POST validation fails?',
 ['ไม่เขียนข้อมูล และตอบ Error ตาม contract|Do not write data; return the contracted error','INSERT ก่อนแล้วค่อยตอบ 400|Insert first, then return 400','บันทึก field ที่ถูกบางส่วนเสมอ|Always save the valid fields partially','ตอบ 200 success:true|Return 200 success:true'],
 'ตรวจ input ก่อน mutation และใช้ Error Handler ที่สอดคล้องกัน ข้อมูลที่ไม่ผ่านต้องไม่สร้าง/แก้แถวบางส่วน','Validate before mutation and use a consistent error handler. Invalid input must not create or partially modify rows.');
export {bank as theoryQuestions};
