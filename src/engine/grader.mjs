export class CheckError extends Error {
  constructor(message,expected,actual,path='') {super(message);Object.assign(this,{expected,actual,path});}
}
const check=(condition,message,expected,actual,path)=>{if(!condition)throw new CheckError(message,expected,actual,path);};
const eq=(actual,expected,path)=>check(JSON.stringify(actual)===JSON.stringify(expected),`${path} ไม่ตรงกับข้อกำหนด`,expected,actual,path);
const code=(r,n)=>eq(r.status,n,'HTTP status');
const noTime=j=>check(j.timestamp===undefined,'Response ต้องไม่มี timestamp','ไม่มี timestamp',j.timestamp,'timestamp');
const draft=(country_code='T91',name='Practice Testland')=>({country_code,name,continent:'Asia',region:'Southeast Asia',surface_area:50000,population:1500000,head_of_state:'Test Governor'});

export const groups=[
  {id:'identity',label:'ระบุตัวตน',points:10},
  {id:'list',label:'รายการ + แบ่งหน้า',points:20},
  {id:'detail',label:'รายละเอียด + เมือง',points:20},
  {id:'create',label:'เพิ่ม + ตรวจข้อมูลซ้ำ',points:25},
  {id:'update',label:'แก้ไขประเทศ',points:20},
  {id:'delete',label:'ลบประเทศ',points:15}
];

export async function grade(request,{suite='original',group='all',studentId='68130500000',onResult=()=>{}}={}) {
  const base=`/api/${studentId}`,results=[];let createdId=null,lastRequest,lastResponse;
  async function send(method,path,body) {
    lastRequest={method,url:base+path,...(body!==undefined?{body}: {})};
    const r=await request({...lastRequest,headers:{'content-type':'application/json'}});
    lastResponse={status:r.status,text:r.text,headers:r.headers};return r;
  }
  const json=r=>{try{return r.json();}catch{throw new CheckError('Response ต้องเป็น JSON','application/json',r.text,'response body');}};
  const errorResponse=r=>{const j=json(r);eq(j.success,false,'success');return j;};
  const cases=[];
  const add=(id,name,points,hint,file,run)=>cases.push({group:id,name,points,hint,file:file.replace(/\/(configs|routes|services|repositories|mappers|middlewares)\//g, '/$1-68130500000/'),run});
  if(suite==='original') {
    add('identity','Student Identity Endpoint',10,'อ่าน ip และ time จาก req.query แล้วใส่ใน data','src/app.js',async()=>{
      const time='2026-10-20T15:30:00.000Z',r=await send('GET',`/student-info?ip=127.0.0.1&time=${time}`);code(r,200);const j=json(r);check(j.success===undefined||Boolean(j.success),'success ต้องเป็น true',true,j.success);noTime(j);const d=j.data||j;eq(String(d.studentId).trim(),studentId,'studentId');eq(String(d.secretKey).trim(),`68SK${studentId.slice(-5)}`,'secretKey');eq(d.ip,'127.0.0.1','ip');eq(d.time,time,'time');
    });
    add('list','Pagination (page, limit, total, totalPages)',10,'ส่ง pagination จาก Route ผ่าน Service ไป Repository และนับข้อมูลทั้งหมด','src/services/service.js',async()=>{
      const r=await send('GET','/countries?page=1&limit=5');code(r,200);const j=json(r);check(j.success,'success ต้องเป็น true',true,j.success);noTime(j);check(j.pagination,'ต้องมี pagination object','object',j.pagination);const p=j.pagination;check(p.page==1,'page ต้องเป็น 1',1,p.page);check(p.limit==5,'limit ต้องเป็น 5',5,p.limit);check(typeof p.total==='number'&&p.total>=20,'total ต้องเป็นจำนวนข้อมูลทั้งหมด', 'number >= 20',p.total);check(p.totalPages>=4,'totalPages ไม่ถูกต้อง','>=4',p.totalPages);const r2=await send('GET','/countries?page=2&limit=5');if(r2.status===200){const j2=json(r2);if(j2.pagination)check(j2.pagination.page==2,'page 2 ต้องแสดงเลขหน้า 2',2,j2.pagination.page);}
    });
    add('list','Summary DTO',10,'รายการประเทศต้องคืนฟิลด์สรุป และไม่ส่ง headOfState หรือ cities','src/mappers/entity-dto-mapper.js',async()=>{
      const r=await send('GET','/countries?page=1&limit=5');code(r,200);const a=json(r).data;check(Array.isArray(a)&&a.length>0,'data ต้องเป็น array ที่มีข้อมูล','array',a);const d=a[0];check(d.id&&(d.countryCode||d.country_code)&&d.name,'DTO ขาด id, countryCode หรือ name','id, countryCode, name',d);check(d.continent!==undefined&&d.population!==undefined,'DTO ขาด continent หรือ population','continent, population',d);check(!d.head_of_state&&!d.headOfState,'Summary ต้องไม่ส่ง headOfState','ไม่มี headOfState',d);check(!d.cities,'Summary ต้องไม่ส่ง cities','ไม่มี cities',d);
    });
    add('detail','GET Country by ID & Detail DTO',15,'ค้นหาประเทศจาก id และแปลงเป็น Detail DTO','src/services/service.js',async()=>{
      const r=await send('GET','/countries/1');code(r,200);const j=json(r);noTime(j);const d=j.data||j;check(d.id==1,'id ต้องเป็น 1',1,d.id);check((d.countryCode||d.country_code)&&d.name,'ขาด countryCode หรือ name','countryCode, name',d);check(d.region&&d.continent,'ขาด region หรือ continent','region, continent',d);
    });
    add('detail','GET ID ที่ไม่มี → 404',5,'ถ้าไม่พบประเทศ ส่ง 404 และ success: false','src/middlewares/error-handler.js',async()=>{const r=await send('GET','/countries/99999');code(r,404);errorResponse(r);});
    add('create','POST Create Country → 201',15,'INSERT แล้วคืนข้อมูลพร้อม id ของประเทศใหม่','src/repositories/repository.js',async()=>{
      const r=await send('POST','/countries',draft());code(r,201);const j=json(r);noTime(j);const d=j.data||j.result||j;createdId=d.id||d.insertId;
      if(!createdId){const j2=json(await send('GET','/countries?page=1&limit=50'));createdId=j2.data?.find(x=>(x.countryCode||x.country_code)==='T91')?.id;}
      check(createdId,'หา id ของประเทศที่เพิ่มไม่ได้','created id',createdId);
    });
    add('create','Duplicate Code → 409 (ตัวตรวจเดิมยอมรับ 400)',10,'ค้นหา country_code ก่อน INSERT เพราะ DB ไม่ได้ตั้ง UNIQUE','src/repositories/repository.js',async()=>{const r=await send('POST','/countries',draft('THA','Duplicate Thailand'));check([400,409].includes(r.status),'ข้อมูลซ้ำต้องถูกปฏิเสธ','400 หรือ 409',r.status,'HTTP status');errorResponse(r);});
    add('update','PUT Update Country → 200',15,'แก้ประเทศที่เพิ่งสร้างแล้วคืน 200','src/routes/route.js',async()=>{await ensureCreated();const r=await send('PUT',`/countries/${createdId}`,{population:2000000,head_of_state:'Updated Governor'});code(r,200);noTime(json(r));});
    add('update','PUT ID ที่ไม่มี → 404 JSON',5,'เช็กว่าประเทศมีอยู่ก่อน UPDATE และส่ง Error เป็น JSON','src/middlewares/error-handler.js',async()=>{const r=await send('PUT','/countries/99999',{population:1000});code(r,404);check((r.headers['content-type']||'').includes('application/json'),'Error ต้องเป็น JSON','application/json',r.headers['content-type']);errorResponse(r);});
    add('delete','DELETE → 204 (ตัวตรวจเดิมยอมรับ 200)',10,'ลบประเทศที่สร้างไว้ แล้ว GET ซ้ำต้องได้ 404','src/routes/route.js',async()=>{await ensureCreated();const r=await send('DELETE',`/countries/${createdId}`);check([200,204].includes(r.status),'Status ของ DELETE ไม่ถูกต้อง','200 หรือ 204',r.status);code(await send('GET',`/countries/${createdId}`),404);});
    add('delete','DELETE ID ที่ไม่มี → 404 JSON',5,'เช็ก id ก่อนลบ และใช้ Error Handler','src/middlewares/error-handler.js',async()=>{const r=await send('DELETE','/countries/99999');code(r,404);check((r.headers['content-type']||'').includes('application/json'),'Error ต้องเป็น JSON','application/json',r.headers['content-type']);errorResponse(r);});
  } else {
    add('identity','Identity มี success/data และชื่อผู้ทำ',0,'ห่อข้อมูลด้วย { success: true, data: ... }','src/app.js',async()=>{const r=await send('GET','/student-info?ip=10.0.0.7&time=practice');code(r,200);const j=json(r);eq(j.success,true,'success');check(j.data?.name,'ต้องมีชื่อใน data.name','non-empty name',j.data?.name);eq(j.data.ip,'10.0.0.7','data.ip');eq(j.data.time,'practice','data.time');noTime(j);});
    add('list','ค่าเริ่มต้น page=1, limit=10',0,'เมื่อไม่มี query ต้องยังแบ่งหน้าตามค่าเริ่มต้น','src/middlewares/pagination-middleware.js',async()=>{const r=await send('GET','/countries');code(r,200);const j=json(r);eq(j.pagination?.page,1,'pagination.page');eq(j.pagination?.limit,10,'pagination.limit');eq(j.data?.length,10,'data.length');});
    add('list','แบ่งหน้าจริงและคำนวณ metadata',0,'LIMIT/OFFSET ต้องเปลี่ยนรายการ และ total ต้องนับข้อมูลทั้งหมด','src/repositories/repository.js',async()=>{const a=json(await send('GET','/countries?page=1&limit=5')),b=json(await send('GET','/countries?page=2&limit=5'));eq(a.data?.length,5,'page 1 length');eq(b.data?.length,5,'page 2 length');check(!a.data.some(x=>b.data.some(y=>y.id===x.id)),'แต่ละหน้าต้องไม่ซ้ำกัน','different IDs',b.data);eq(a.pagination?.total,25,'pagination.total');eq(a.pagination?.totalPages,5,'pagination.totalPages');eq(a.pagination?.hasNextPage,true,'hasNextPage');eq(a.pagination?.hasPrevPage,false,'hasPrevPage');eq(b.pagination?.hasPrevPage,true,'page 2 hasPrevPage');});
    add('list','Summary มีเพียง 5 ฟิลด์และใช้ camelCase',0,'เลือกเฉพาะ id, countryCode, name, continent, population','src/mappers/entity-dto-mapper.js',async()=>{const j=json(await send('GET','/countries'));const d=j.data?.[0];eq(Object.keys(d||{}).sort(),['id','countryCode','name','continent','population'].sort(),'summary keys');eq(d.countryCode,'THA','countryCode');eq(d.population,71600000,'population');noTime(j);});
    add('detail','Detail มีฟิลด์ครบ + เมืองถูกประเทศ',0,'ดึง cities WHERE country_id = ? และแปลง isCapital เป็น boolean','src/services/service.js',async()=>{const r=await send('GET','/countries/1');code(r,200);const j=json(r),d=j.data;eq(j.success,true,'success');eq(Object.keys(d||{}).sort(),['id','countryCode','name','continent','region','surfaceArea','population','headOfState','cities'].sort(),'detail keys');eq(d.countryCode,'THA','countryCode');eq(Number(d.surfaceArea),513120,'surfaceArea');eq(d.cities?.length,5,'cities.length');const b=d.cities?.find(c=>c.name==='Bangkok');eq(b?.isCapital,true,'Bangkok.isCapital');check(d.cities.every(c=>typeof c.isCapital==='boolean'),'isCapital ต้องเป็น boolean','boolean',d.cities);check(!d.cities.some(c=>c.name==='Tokyo'),'ต้องไม่ส่งเมืองของประเทศอื่น','Thailand cities',d.cities);noTime(j);});
    add('detail','404 ใช้ Error Envelope ตรงโจทย์',0,'ใช้ error.code = NOT_FOUND และไม่ใส่ timestamp','src/middlewares/error-handler.js',async()=>{const r=await send('GET','/countries/99999');code(r,404);const j=errorResponse(r);eq(j.error?.code,'NOT_FOUND','error.code');check(typeof j.error?.message==='string','ต้องมี error.message','string',j.error?.message);noTime(j);});
    add('create','POST มี success/data และอ่านข้อมูลที่เพิ่มกลับได้',0,'ส่ง DTO ของประเทศที่เพิ่ม แล้วตรวจว่าบันทึกจริง','src/routes/route.js',async()=>{const r=await send('POST','/countries',draft('T92','Strict Testland'));code(r,201);const j=json(r);eq(j.success,true,'success');check(j.data?.id,'ต้องส่ง data.id','id',j.data);createdId=j.data.id;eq(j.data.countryCode,'T92','data.countryCode');const read=json(await send('GET',`/countries/${createdId}`));eq(read.data?.name,'Strict Testland','saved name');noTime(j);});
    add('create','รหัสซ้ำต้องเป็น 409 และไม่เพิ่มแถว',0,'ตรวจ country_code ก่อน INSERT และใช้ DUPLICATE_RESOURCE','src/repositories/repository.js',async()=>{const before=json(await send('GET','/countries?page=1&limit=100')).pagination?.total;const r=await send('POST','/countries',draft('THA','Another Thailand'));code(r,409);const j=errorResponse(r);eq(j.error?.code,'DUPLICATE_RESOURCE','error.code');noTime(j);eq(json(await send('GET','/countries?page=1&limit=100')).pagination?.total,before,'total after duplicate');});
    add('create','ชื่อซ้ำแม้รหัสใหม่ต้องเป็น 409',0,'เงื่อนไข country_code = ? OR name = ?','src/repositories/repository.js',async()=>{const r=await send('POST','/countries',draft('T93','Thailand'));code(r,409);const j=errorResponse(r);eq(j.error?.code,'DUPLICATE_RESOURCE','error.code');noTime(j);});
    add('update','PUT เปลี่ยนค่าจริง + คืน Response Envelope',0,'หลัง UPDATE ให้ค้นหาและคืนข้อมูลใหม่ผ่าน apiResponse','src/routes/route.js',async()=>{await ensureCreated();const r=await send('PUT',`/countries/${createdId}`,{population:2000000,head_of_state:'Updated Governor'});code(r,200);const j=json(r);eq(j.success,true,'success');eq(j.data?.population,2000000,'data.population');eq(j.data?.headOfState,'Updated Governor','data.headOfState');const read=json(await send('GET',`/countries/${createdId}`));eq(read.data?.population,2000000,'persisted population');noTime(j);});
    add('update','PUT ที่ไม่มีข้อมูลต้อง 404 ไม่มี timestamp',0,'อย่าคืน 200 ถ้า UPDATE ไม่พบแถว','src/middlewares/error-handler.js',async()=>{const r=await send('PUT','/countries/99999',{population:1});code(r,404);const j=errorResponse(r);eq(j.error?.code,'NOT_FOUND','error.code');noTime(j);});
    add('delete','DELETE ต้อง 204 และไม่มี Body',0,'ใช้ res.status(204).end()','src/routes/route.js',async()=>{await ensureCreated();const r=await send('DELETE',`/countries/${createdId}`);code(r,204);eq(r.text,'','response body');code(await send('GET',`/countries/${createdId}`),404);createdId=null;});
    add('delete','DELETE ที่ไม่มีข้อมูลต้อง 404 ไม่มี timestamp',0,'ส่ง Error Envelope ให้เหมือน GET และ PUT','src/middlewares/error-handler.js',async()=>{const r=await send('DELETE','/countries/99999');code(r,404);const j=errorResponse(r);eq(j.error?.code,'NOT_FOUND','error.code');noTime(j);});
  }
  async function ensureCreated() {
    if(createdId)return;
    // Single-group checks get an explicit fixture, rather than inheriting unrelated failures.
    if(group==='all')throw Object.assign(new Error('ยังไม่มี id จาก POST ที่สำเร็จ ให้แก้ POST ก่อน'),{blocked:true});
    const r=await send('POST','/countries',draft('T94','Isolated Practice'));
    try{const j=r.json();createdId=(j.data||j.result||j).id;}catch{}
    if(!createdId)throw Object.assign(new Error('เตรียมข้อมูลไม่ได้ เพราะ POST ยังไม่คืน id'),{blocked:true});
  }
  for(const c of cases.filter(c=>group==='all'||group===c.group)) {
    const start=Date.now();lastRequest=null;lastResponse=null;
    let result;
    try{await c.run();result={...c,passed:true,status:'passed'};}
    catch(error){result={...c,passed:false,status:error.blocked?'blocked':'failed',message:error.message,expected:error.expected,actual:error.actual,path:error.path};}
    delete result.run;Object.assign(result,{suite,duration:Date.now()-start,request:lastRequest,response:lastResponse});
    results.push(result);onResult(result);
  }
  return {suite,group,results,passed:results.filter(r=>r.passed).length,total:results.length,score:results.reduce((sum,r)=>sum+(r.passed?r.points:0),0),maxScore:results.reduce((sum,r)=>sum+r.points,0)};
}
