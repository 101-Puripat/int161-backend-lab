export const finalPackage={name:'int161-final-practice',version:'1.0.0',private:true,type:'module',engines:{node:'>=22.12'},scripts:{ready:'node scripts/ready.mjs',start:'node src/app.js',test:'node tests/run.mjs',generate:'prisma generate',seed:'node scripts/seed.mjs'},dependencies:{'@prisma/adapter-mariadb':'7.10.1','@prisma/client':'7.10.1',prisma:'7.10.1',express:'5.2.1',mysql2:'3.24.4',mariadb:'3.5.4',zod:'4.6.7'}};
export const finalSeed={brands:[{id:1,name:'Alpha',country:'TH'},{id:2,name:'Beta',country:'JP'},{id:3,name:'No Products',country:'TH'}],products:Array.from({length:8},(_,i)=>({id:i+1,sku:'LAB-'+String(i+1).padStart(3,'0'),name:['Alpha Phone A','Alpha Phone B','Alpha Tablet','Alpha Phone C','Beta Phone A','Beta Tablet','Beta Phone B','Beta Phone C'][i],brandId:i<4?1:2,price:[100,200,300,400,500,600,700,800][i],stock:i===0?0:10,color:i%2?'White':'Black'}))};
export const finalEditableFiles=['src/schemas.js','src/service.js','src/errors.js'];
export const finalTasks=[
 {title:'1. Zod: Params / Query / Body',file:'src/schemas.js',text:'ตรวจ ID, page/limit, filter, create/update และ unknown keys; ใช้ parsed output ตามกฎในใบงาน'},
 {title:'2. Prisma: Filter + Pagination',file:'src/service.js',text:'สร้าง where, skip/take, count ด้วย where เดียวกัน และลำดับ id ASC'},
 {title:'3. Relations และ Detail',file:'src/service.js',text:'โหลด brand ด้วย select/include และจัด price เป็น JSON number; ID ที่ไม่มีคืน 404'},
 {title:'4. Create / Update / Delete',file:'src/service.js',text:'บันทึกจริงผ่าน Prisma ตรวจ brand, SKU ซ้ำ และผลหลัง mutation'},
 {title:'5. Exception Handler',file:'src/errors.js',text:'แปลง Zod/Prisma/JSON errors เป็น contract และไม่เปิดเผยข้อมูลภายใน'}
];
export const finalSolution={
 'src/schemas.js':`import {z} from 'zod';
const positiveInt=z.coerce.number().int().min(1);
export const paramsSchema=z.strictObject({id:positiveInt});
export const querySchema=z.strictObject({
 page:positiveInt.default(1),limit:positiveInt.max(100).default(5),
 brandId:positiveInt.optional(),name:z.string().trim().min(1).max(100).optional(),
 color:z.string().trim().min(1).max(30).optional(),
 minPrice:z.coerce.number().min(0).optional(),maxPrice:z.coerce.number().min(0).optional()
}).refine(q=>(q.minPrice===undefined)===(q.maxPrice===undefined),{message:'Provide both price bounds',path:['minPrice']})
 .transform(q=>q.minPrice!==undefined&&q.minPrice>q.maxPrice?{...q,minPrice:q.maxPrice,maxPrice:q.minPrice}:q);
const fields={sku:z.string().trim().min(3).max(50),name:z.string().trim().min(1).max(100),
 brandId:z.number().int().positive(),price:z.number().min(0).max(99999999.99),
 stock:z.number().int().min(0),color:z.string().trim().min(1).max(30)};
export const createSchema=z.strictObject({...fields,stock:fields.stock.default(0)});
export const updateSchema=z.strictObject(fields).partial().refine(x=>Object.keys(x).length>0,{message:'Empty update'});
`,
 'src/service.js':`import {prisma} from './db.js';
import {AppError} from './errors.js';
const brandView={select:{id:true,name:true}};
const select={id:true,sku:true,name:true,price:true,stock:true,color:true,brand:brandView};
const dto=row=>({...row,price:Number(row.price)});
async function ensureBrand(id){if(!await prisma.brands.findUnique({where:{id}}))throw new AppError(404,'BRAND_NOT_FOUND','Brand not found');}
export async function listProducts(q){
 const where={};
 if(q.brandId!==undefined)where.brandId=q.brandId;
 if(q.name!==undefined)where.name={contains:q.name};
 if(q.color!==undefined)where.color={contains:q.color};
 if(q.minPrice!==undefined)where.price={gte:q.minPrice,lte:q.maxPrice};
 const [rows,total]=await prisma.$transaction([
  prisma.products.findMany({where,select,orderBy:{id:'asc'},skip:(q.page-1)*q.limit,take:q.limit}),
  prisma.products.count({where})
 ]);
 return {data:rows.map(dto),pagination:{page:q.page,limit:q.limit,total,totalPages:Math.ceil(total/q.limit),hasNextPage:q.page*q.limit<total,hasPrevPage:q.page>1}};
}
export async function getProduct(id){
 const row=await prisma.products.findUnique({where:{id},select});
 if(!row)throw new AppError(404,'PRODUCT_NOT_FOUND','Product not found');
 return dto(row);
}
export async function createProduct(data){await ensureBrand(data.brandId);return dto(await prisma.products.create({data,select}));}
export async function updateProduct(id,data){await getProduct(id);if(data.brandId!==undefined)await ensureBrand(data.brandId);return dto(await prisma.products.update({where:{id},data,select}));}
export async function deleteProduct(id){await getProduct(id);await prisma.products.delete({where:{id}});}
`,
 'src/errors.js':`import {ZodError} from 'zod';
export class AppError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code;}}
export function errorHandler(err,req,res,next){
 if(res.headersSent)return next(err);
 let status=500,code='INTERNAL_ERROR',message='Internal server error',details=[];
 if(err instanceof ZodError){status=400;code='VALIDATION_ERROR';message='Invalid input';details=err.issues.map(i=>({field:i.path.join('.'),message:i.message}));}
 else if(err.type==='entity.parse.failed'){status=400;code='INVALID_JSON';message='Malformed JSON';}
 else if(err.code==='P2002'){status=409;code='DUPLICATE_SKU';message='SKU already exists';}
 else if(err.code==='P2025'){status=404;code='PRODUCT_NOT_FOUND';message='Product not found';}
 else if(err.code==='P2003'){status=400;code='INVALID_RELATION';message='Invalid related record';}
 else if(err instanceof AppError&&err.status>=400&&err.status<500){status=err.status;code=err.code;message=err.message;}
 return res.status(status).json({success:false,error:{code,message,details}});
}
`
};
export const finalStarter={
 'src/schemas.js':`import {z} from 'zod';
// TODO: replace permissive schemas with the contract in FINAL_EXAM.md.
export const paramsSchema=z.any();
export const querySchema=z.any();
export const createSchema=z.any();
export const updateSchema=z.any();
`,
 'src/service.js':`import {prisma} from './db.js';
import {AppError} from './errors.js';
export async function listProducts(query){throw new AppError(501,'TODO','Implement Prisma filtering and pagination');}
export async function getProduct(id){throw new AppError(501,'TODO','Implement relations and not-found');}
export async function createProduct(data){throw new AppError(501,'TODO','Implement create');}
export async function updateProduct(id,data){throw new AppError(501,'TODO','Implement update');}
export async function deleteProduct(id){throw new AppError(501,'TODO','Implement delete');}
`,
 'src/errors.js':`export class AppError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code;}}
export function errorHandler(err,req,res,next){
 // TODO: classify Zod, malformed JSON, Prisma and application errors.
 res.status(500).json({success:false,error:{code:'TODO',message:'Implement exception handler',details:[]}});
}
`
};
export const finalFixedFiles={
 'package.json':JSON.stringify(finalPackage,null,2),
 'src/db.js':`import {PrismaClient} from '@prisma/client';
import {PrismaMariaDb} from '@prisma/adapter-mariadb';
const adapter=new PrismaMariaDb({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3308),user:process.env.DB_USER||'practice',password:process.env.DB_PASSWORD||'practice',database:process.env.DB_NAME||'int161_final_lab',connectionLimit:5});
export const prisma=new PrismaClient({adapter});
`,
 'src/app.js':`import express from 'express';
import {prisma} from './db.js';
import {paramsSchema,querySchema,createSchema,updateSchema} from './schemas.js';
import * as service from './service.js';
import {errorHandler} from './errors.js';
const app=express();app.use(express.json());
const validate=(schema,source)=>(req,res,next)=>{const parsed=schema.safeParse(req[source]);if(!parsed.success)return next(parsed.error);res.locals[source]=parsed.data;next();};
const base='/api/final';
app.get(base+'/brands',async(req,res)=>res.json({success:true,data:await prisma.brands.findMany({orderBy:{id:'asc'}})}));
app.get(base+'/products',validate(querySchema,'query'),async(req,res)=>res.json({success:true,...await service.listProducts(res.locals.query)}));
app.get(base+'/products/:id',validate(paramsSchema,'params'),async(req,res)=>res.json({success:true,data:await service.getProduct(res.locals.params.id)}));
app.post(base+'/products',validate(createSchema,'body'),async(req,res)=>res.status(201).json({success:true,data:await service.createProduct(res.locals.body)}));
app.put(base+'/products/:id',validate(paramsSchema,'params'),validate(updateSchema,'body'),async(req,res)=>res.json({success:true,data:await service.updateProduct(res.locals.params.id,res.locals.body)}));
app.delete(base+'/products/:id',validate(paramsSchema,'params'),async(req,res)=>{await service.deleteProduct(res.locals.params.id);res.status(204).end();});
app.use(errorHandler);app.listen(Number(process.env.PORT||3001));
`,
 'prisma/schema.prisma':`generator client {
 provider = "prisma-client-js"
}
datasource db {
 provider = "mysql"
}
model brands {
 id Int @id @default(autoincrement())
 name String @db.VarChar(100)
 country String @db.VarChar(100)
 products products[]
}
model products {
 id Int @id @default(autoincrement())
 sku String @unique @db.VarChar(50)
 name String @db.VarChar(100)
 brandId Int
 price Decimal @db.Decimal(10,2)
 stock Int @default(0)
 color String @db.VarChar(30)
 brand brands @relation(fields:[brandId],references:[id])
}
`,
 'prisma.config.ts':`import {defineConfig} from 'prisma/config';
export default defineConfig({schema:'prisma/schema.prisma',datasource:{url:process.env.DATABASE_URL||'mysql://practice:practice@127.0.0.1:3308/int161_final_lab'}});
`,
 'compose.yaml':`services:
  mysql:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: lab-root
      MYSQL_DATABASE: int161_final_lab
      MYSQL_USER: practice
      MYSQL_PASSWORD: practice
    ports: ["3308:3306"]
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-uroot", "-plab-root"]
      interval: 5s
      timeout: 5s
      retries: 30
`
};
export const finalProjectFiles=(solution=false)=>({...finalFixedFiles,...(solution?finalSolution:finalStarter)});
