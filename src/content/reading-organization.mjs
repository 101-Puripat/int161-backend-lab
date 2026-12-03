// Combine overlapping lessons while retaining examples, checks and detailed sections.
export const readingMerges = {
  http:[['rest-theory','rest-constraints','REST, Resource, Constraints และ Uniform Interface']],
  prisma:[['schema','schema-types','Prisma Schema: Model, Types และการแมปข้อมูล'],['workflow','configuration','เริ่มใช้ Prisma: Workflow และ Configuration'],['crud','bulk-crud','CRUD: อ่านผล ค้นหา และเขียนข้อมูลหนึ่งหรือหลายรายการ']],
  jwt:[['jwt-parts','sign-encrypt','JWT: โครงสร้าง, Decode, Signing และ Encryption'],['claims','registered-claims','JWT Claims ทั้ง 7 ตัวและการตรวจเวลา'],['jwks','lifecycle','Keycloak, JWKS, Access/Refresh Token และ Logout']],
  validation:[['boundary','validation-purpose','หลัก Input Validation และการตรวจที่ Backend'],['optional','defaults','optional, nullable, nullish, default และ catch'],['query-validation','coercion-pitfalls','แปลง Query, ระวัง Coercion และเพิ่มกฎธุรกิจ']],
  filtering:[['where','operators-reference','Filtering ด้วย where และ Operators'],['page-math','pagination-boundaries','สูตรแบ่งหน้าและ Boundary Cases']]
};
const order = {
  http:['runtime','modules','native-http','request','response','rest-theory','method-semantics','middleware','layers'],
  database:['pool','parameters','crud-results','await-errors'], errors:['propagation','global-handler','status-policy'],
  dto:['entity-contract','mapper-shape','envelope'], prisma:['orm-components','schema','workflow','crud','relations'],
  jwt:['jwt-parts','algorithms','claims','jwks','pkce','roles','verification-policy','authorization-models'],
  validation:['boundary','validation-libraries','primitive-types','strings-reference','numbers-dates-enum','optional','object-composition','collections','unions','parse','query-validation','custom-async','validation-contract','metadata-version'],
  filtering:['where','conditions','sorting','page-math','sql-pagination','offset-cursor','count-order','query-shape']
};

export function organizeReading(chapters) {
  const aliases = {};
  for (const chapter of chapters) {
    for (const [keepId,removeId,title] of readingMerges[chapter.id] || []) {
      const keep=chapter.topics.find(t=>t.id===keepId), extra=chapter.topics.find(t=>t.id===removeId);
      if (!keep || !extra) throw new Error('Unknown reading merge: '+chapter.id+'/'+removeId);
      keep.legacyIds=[...(keep.legacyIds || [keep.id]),removeId];
      keep.examples ||= keep.code ? [{title:keep.title,code:keep.code,output:keep.output}] : [];
      if (extra.code) keep.examples.push({title:extra.title,code:extra.code,output:extra.output});
      keep.checks ||= keep.check ? [keep.check] : [];
      if (extra.check) keep.checks.push(extra.check);
      keep.sections=[...(keep.sections || []),{heading:extra.title,paragraphs:[extra.summary],steps:extra.points.length?extra.points:undefined},...(extra.sections || [])];
      keep.remember+='\n'+extra.remember;
      keep.title=title;
      aliases[chapter.id+'/'+removeId]=chapter.id+'/'+keepId;
      chapter.topics=chapter.topics.filter(t=>t!==extra);
    }
    if (order[chapter.id]) {
      const positions=new Map(order[chapter.id].map((id,index)=>[id,index]));
      chapter.topics.sort((a,b)=>(positions.get(a.id)??999)-(positions.get(b.id)??999));
    }
  }
  return aliases;
}
