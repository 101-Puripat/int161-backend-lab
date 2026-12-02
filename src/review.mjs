export const reviewCards = [
  {chapter:'http',tag:'HTTP / EXPRESS',title:'อ่าน Request ให้ครบก่อนเลือกคำตอบ',body:`
    <p>Method บอกการกระทำ URI บอก Resource ส่วน params มาจาก path, query มาจาก URL หลัง ? และ body คือข้อมูลที่ส่งมา</p>
    <p>Middleware ทำงานตามลำดับที่ติดตั้ง หากยังไม่ส่ง Response ให้ next() เพื่อไปต่อ Error Handler รับ err, req, res, next</p>`},
  {chapter:'prisma',tag:'PRISMA',title:'Client · Migrate · Studio',body:`
    <p>Client ใช้ Query, Migrate จัดการการเปลี่ยนโครงสร้างฐานข้อมูล และ Studio ใช้ดู/แก้ข้อมูล</p>
    <p>db pull อ่านโครงสร้างเดิมมาเป็น Schema ส่วน generate สร้าง Client จาก Schema การ generate อย่างเดียวไม่ได้เปลี่ยนตารางให้เสมอไป</p>`},
  {chapter:'jwt',tag:'JWT',title:'Decode · Verify · Encrypt',body:`
    <p>Decode อ่านข้อมูล ส่วน Verify ตรวจ Signature และ Claims ตาม policy การ Signing ให้ Integrity/Authenticity และ Encryption ให้ Confidentiality</p>
    <p>HS256 ใช้ Shared secret ส่วน RS256 ลงลายเซ็นด้วย Private key และตรวจด้วย Public key</p>
    <p>exp หมดอายุ · nbf เริ่มใช้ได้ · iat เวลาออก · iss ผู้ออก · aud ผู้รับ · sub ตัวตน · jti รหัส Token</p>`},
  {chapter:'jwt',tag:'ACCESS CONTROL',title:'401 · 403 · 503',body:`
    <p>401 ยืนยันตัวตนไม่ผ่าน, 403 ยืนยันตัวตนแล้วแต่ไม่มีสิทธิ์ และตัวอย่าง JWKS ใช้ 503 เมื่อดึง Verification keys ไม่ได้บางกรณี</p>
    <p>RBAC ตรวจ Role · PBAC ตามสไลด์ตรวจ Permission ของการกระทำ · ABAC ตรวจ Attributes ของผู้ใช้ Resource และบริบท</p>`},
  {chapter:'validation',tag:'ZOD',title:'ค่าที่หายไปกับค่าที่เป็น null',body:`
    <p>optional ยอมให้ undefined · nullable ยอมให้ null · nullish ยอมให้ทั้งสองอย่าง</p>
    <p>default ให้ค่าเมื่อ Input เป็น undefined ส่วน catch ให้ค่าสำรองเมื่อ parse ไม่ผ่าน safeParse ให้ตรวจ success แล้วใช้ result.data ต่อ</p>
    <p>async refine/transform ต้องใช้ parseAsync หรือ safeParseAsync</p>`},
  {chapter:'validation',tag:'VALIDATION',title:'ระวังผล Coercion และ Unknown keys',body:`
    <p>Boolean("false") เป็น true เพราะข้อความไม่ว่าง ส่วน Number("") เป็น 0 ต้องตรวจและแปลงตาม policy</p>
    <p>object ตัด Unknown keys ใน parsed output, strictObject ปฏิเสธ และ partial ทำให้ละฟิลด์ได้แต่ยังต้องเพิ่มกฎห้าม Update ว่างถ้าโจทย์กำหนด</p>
    <p>คู่มือ Zod มีชื่อ API ต่าง version ให้ดูหมายเหตุในบทเต็ม</p>`},
  {chapter:'filtering',tag:'FILTER / SORT / PAGE',title:'แยกหน้าที่ของ Query options',body:`
    <p>where เลือกแถว · orderBy เรียงแถว · select เลือกฟิลด์ · include โหลดความสัมพันธ์ · skip/take แบ่งหน้า</p>
    <p>skip=(page−1)×limit เช่น หน้า 3 หน้าละ 5 ต้องข้าม 10 แถว totalPages=Math.ceil(total/limit)</p>
    <p>count ต้องใช้ where เดียวกับรายการ total นับทุกหน้าหลังกรอง ส่วน data.length นับเฉพาะหน้าที่ดึง</p>`},
  {chapter:'midterm',tag:'PRACTICAL CHECKLIST',title:'แพทเทิร์นมิดเทอมก่อนเริ่มเขียน',body:`
    <p>Identity ก่อน → GET List และ Pagination → DTO → GET Detail พร้อม cities/404 → POST พร้อมตรวจชื่อหรือรหัสซ้ำ → PUT → DELETE</p>
    <p>201 สร้างสำเร็จ · 204 ลบสำเร็จและ Body ว่าง · 404 ไม่พบ ID · 409 ข้อมูลซ้ำ ทุก Response ของใบงานไม่มี timestamp</p>`}
];
