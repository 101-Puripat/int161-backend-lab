export const FINAL_TEMPLATE_REVISION=2;
export const F={
 app:'src/app.js',
 route:'src/routes/route.js',
 service:'src/services/service.js',
 repository:'src/repositories/repository.js',
 mapper:'src/mappers/entity-dto-mapper.js',
 schema:'src/schemas/product-schema.js',
 validation:'src/middlewares/validation-middleware.js',
 errors:'src/middlewares/error-handler.js',
 db:'src/configs/db-config.js'
};
export const finalEditableFiles=[F.app,F.route,F.schema,F.validation,F.service,F.repository,F.mapper,F.errors];
export const finalFileDescriptions={
 [F.app]:'ประกอบ Express, mount Router และติดตั้ง Exception Handler ตามลำดับ',
 [F.route]:'เชื่อม Method/Path → Zod Middleware → Service → HTTP Status/Response',
 [F.schema]:'กำหนด Zod Schema สำหรับ Params, Query, Create และ Update',
 [F.validation]:'ตรวจ safeParse และส่ง parsed data ให้ Route ใช้งาน',
 [F.service]:'รวม Filter, กฎธุรกิจ, Pagination และการแปลง DTO',
 [F.repository]:'ติดต่อฐานข้อมูลด้วย Prisma: where, count, skip/take และ Relations',
 [F.mapper]:'แปลง Prisma row เป็น Product DTO และแปลง Decimal เป็น number',
 [F.errors]:'AppError และ Global Exception Handler สำหรับ Zod/Prisma/JSON'
};
const scaffoldApp = "import express from 'express';\nimport {prisma} from './configs/db-config.js';\nimport productRouter from './routes/route.js';\nimport {errorHandler} from './middlewares/error-handler.js';\n\nconst app = express();\napp.use(express.json());\n\n// Endpoint ที่ให้มาเพื่อเช็ก Server และฐานข้อมูล ไม่คิดคะแนน\napp.get('/api/final/brands', async (req, res) => {\n  const brands = await prisma.brands.findMany({orderBy: {id: 'asc'}});\n  res.json({success: true, data: brands});\n});\n\n// YOUR CODE HERE: mount productRouter และ errorHandler ตามลำดับ\n\napp.listen(Number(process.env.PORT || 3001));\n";
export const finalSolution={
 [F.app]:scaffoldApp.replace('// YOUR CODE HERE: mount productRouter และ errorHandler ตามลำดับ',
   "app.use('/api/final/products', productRouter);\napp.use(errorHandler);"),
 [F.route]:"import express from 'express';\nimport * as service from '../services/service.js';\nimport {paramsSchema, querySchema, createSchema, updateSchema} from '../schemas/product-schema.js';\nimport {validate} from '../middlewares/validation-middleware.js';\n\nconst router = express.Router();\n\nrouter.get('/', validate(querySchema, 'query'), async (req, res) => {\n  const result = await service.listProducts(res.locals.query);\n  res.status(200).json({success: true, ...result});\n});\n\nrouter.get('/:id', validate(paramsSchema, 'params'), async (req, res) => {\n  const product = await service.getProduct(res.locals.params.id);\n  res.status(200).json({success: true, data: product});\n});\n\nrouter.post('/', validate(createSchema, 'body'), async (req, res) => {\n  const product = await service.createProduct(res.locals.body);\n  res.status(201).json({success: true, data: product});\n});\n\nrouter.put('/:id', validate(paramsSchema, 'params'), validate(updateSchema, 'body'), async (req, res) => {\n  const product = await service.updateProduct(res.locals.params.id, res.locals.body);\n  res.status(200).json({success: true, data: product});\n});\n\nrouter.delete('/:id', validate(paramsSchema, 'params'), async (req, res) => {\n  await service.deleteProduct(res.locals.params.id);\n  res.status(204).end();\n});\n\nexport default router;\n",
 [F.schema]:"import {z} from 'zod';\nconst positiveInt=z.coerce.number().int().min(1);\nexport const paramsSchema=z.strictObject({id:positiveInt});\nexport const querySchema=z.strictObject({\n page:positiveInt.default(1),limit:positiveInt.max(100).default(5),\n brandId:positiveInt.optional(),name:z.string().trim().min(1).max(100).optional(),\n color:z.string().trim().min(1).max(30).optional(),\n minPrice:z.coerce.number().min(0).optional(),maxPrice:z.coerce.number().min(0).optional()\n}).refine(q=>(q.minPrice===undefined)===(q.maxPrice===undefined),{message:'Provide both price bounds',path:['minPrice']})\n .transform(q=>q.minPrice!==undefined&&q.minPrice>q.maxPrice?{...q,minPrice:q.maxPrice,maxPrice:q.minPrice}:q);\nconst fields={sku:z.string().trim().min(3).max(50),name:z.string().trim().min(1).max(100),\n brandId:z.number().int().positive(),price:z.number().min(0).max(99999999.99),\n stock:z.number().int().min(0),color:z.string().trim().min(1).max(30)};\nexport const createSchema=z.strictObject({...fields,stock:fields.stock.default(0)});\nexport const updateSchema=z.strictObject(fields).partial().refine(x=>Object.keys(x).length>0,{message:'Empty update'});\n",
 [F.validation]:"export const validate = (schema, source) => (req, res, next) => {\n  const parsed = schema.safeParse(req[source]);\n  if (!parsed.success) return next(parsed.error);\n\n  // Express 5: ไม่เขียนทับ req.query ให้ Route ใช้ parsed output จาก res.locals\n  res.locals[source] = parsed.data;\n  next();\n};\n",
 [F.service]:"import * as repository from '../repositories/repository.js';\nimport {toProductDTO} from '../mappers/entity-dto-mapper.js';\nimport {AppError} from '../middlewares/error-handler.js';\n\nasync function ensureBrand(id) {\n  const brand = await repository.findBrand(id);\n  if (!brand) throw new AppError(404, 'BRAND_NOT_FOUND', 'Brand not found');\n}\n\nexport async function listProducts(query) {\n  const {page, limit, brandId, name, color, minPrice, maxPrice} = query;\n  const where = {};\n\n  if (brandId !== undefined) where.brandId = brandId;\n  if (name !== undefined) where.name = {contains: name};\n  if (color !== undefined) where.color = {contains: color};\n  if (minPrice !== undefined) where.price = {gte: minPrice, lte: maxPrice};\n\n  const [rows, total] = await repository.findAll(where, page, limit);\n  return {\n    data: rows.map(toProductDTO),\n    pagination: {\n      page, limit, total,\n      totalPages: Math.ceil(total / limit),\n      hasNextPage: page * limit < total,\n      hasPrevPage: page > 1\n    }\n  };\n}\n\nexport async function getProduct(id) {\n  const product = await repository.findById(id);\n  if (!product) throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');\n  return toProductDTO(product);\n}\n\nexport async function createProduct(data) {\n  await ensureBrand(data.brandId);\n  const product = await repository.createProduct(data);\n  return toProductDTO(product);\n}\n\nexport async function updateProduct(id, data) {\n  await getProduct(id);\n  if (data.brandId !== undefined) await ensureBrand(data.brandId);\n  const product = await repository.updateProduct(id, data);\n  return toProductDTO(product);\n}\n\nexport async function deleteProduct(id) {\n  await getProduct(id);\n  await repository.deleteProduct(id);\n}\n",
 [F.repository]:"import {prisma} from '../configs/db-config.js';\n\nconst include = {brand: {select: {id: true, name: true}}};\n\nexport async function findAll(where, page, limit) {\n  return prisma.$transaction([\n    prisma.products.findMany({\n      where, include,\n      orderBy: {id: 'asc'},\n      skip: (page - 1) * limit,\n      take: limit\n    }),\n    prisma.products.count({where})\n  ]);\n}\n\nexport async function findById(id) {\n  return prisma.products.findUnique({where: {id}, include});\n}\n\nexport async function findBrand(id) {\n  return prisma.brands.findUnique({where: {id}});\n}\n\nexport async function createProduct(data) {\n  return prisma.products.create({data, include});\n}\n\nexport async function updateProduct(id, data) {\n  return prisma.products.update({where: {id}, data, include});\n}\n\nexport async function deleteProduct(id) {\n  return prisma.products.delete({where: {id}});\n}\n",
 [F.mapper]:"export function toProductDTO(product) {\n  return {\n    id: product.id,\n    sku: product.sku,\n    name: product.name,\n    price: Number(product.price),\n    stock: product.stock,\n    color: product.color,\n    brand: {id: product.brand.id, name: product.brand.name}\n  };\n}\n",
 [F.errors]:"import {ZodError} from 'zod';\nexport class AppError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code;}}\nexport function errorHandler(err,req,res,next){\n if(res.headersSent)return next(err);\n let status=500,code='INTERNAL_ERROR',message='Internal server error',details=[];\n if(err instanceof ZodError){status=400;code='VALIDATION_ERROR';message='Invalid input';details=err.issues.map(i=>({field:i.path.join('.'),message:i.message}));}\n else if(err.type==='entity.parse.failed'){status=400;code='INVALID_JSON';message='Malformed JSON';}\n else if(err.code==='P2002'){status=409;code='DUPLICATE_SKU';message='SKU already exists';}\n else if(err.code==='P2025'){status=404;code='PRODUCT_NOT_FOUND';message='Product not found';}\n else if(err.code==='P2003'){status=400;code='INVALID_RELATION';message='Invalid related record';}\n else if(err instanceof AppError&&err.status>=400&&err.status<500){status=err.status;code=err.code;message=err.message;}\n return res.status(status).json({success:false,error:{code,message,details}});\n}\n"
};
export const finalStarter={
 [F.app]:scaffoldApp,
 [F.route]:"import express from 'express';\nimport * as service from '../services/service.js';\nimport {paramsSchema, querySchema, createSchema, updateSchema} from '../schemas/product-schema.js';\nimport {validate} from '../middlewares/validation-middleware.js';\n\nconst router = express.Router();\nconst unfinished = (req, res) => res.status(501).json({\n  success: false,\n  error: {code: 'TODO_ROUTE', message: 'Implement this endpoint', details: []}\n});\n\n// YOUR CODE HERE: ใส่ Middleware, เรียก Service และตอบตามใบโจทย์\nrouter.get('/', unfinished);\nrouter.get('/:id', unfinished);\nrouter.post('/', unfinished);\nrouter.put('/:id', unfinished);\nrouter.delete('/:id', unfinished);\n\nexport default router;\n",
 [F.schema]:"import {z} from 'zod';\n// TODO: replace permissive schemas with the contract in FINAL_EXAM.md.\nexport const paramsSchema=z.any();\nexport const querySchema=z.any();\nexport const createSchema=z.any();\nexport const updateSchema=z.any();\n",
 [F.validation]:"export const validate = (schema, source) => (req, res, next) => {\n  // YOUR CODE HERE: safeParse, ส่ง ZodError และเก็บ parsed.data\n  next();\n};\n",
 [F.service]:"import * as repository from '../repositories/repository.js';\nimport {toProductDTO} from '../mappers/entity-dto-mapper.js';\nimport {AppError} from '../middlewares/error-handler.js';\n\nexport async function listProducts(query) {\n  throw new AppError(501, 'TODO', 'Implement filtering and pagination');\n}\nexport async function getProduct(id) {\n  throw new AppError(501, 'TODO', 'Implement detail and relations');\n}\nexport async function createProduct(data) {\n  throw new AppError(501, 'TODO', 'Implement create and brand check');\n}\nexport async function updateProduct(id, data) {\n  throw new AppError(501, 'TODO', 'Implement partial update');\n}\nexport async function deleteProduct(id) {\n  throw new AppError(501, 'TODO', 'Implement delete');\n}\n",
 [F.repository]:"import {prisma} from '../configs/db-config.js';\n\n// YOUR CODE HERE: ใช้ Prisma แทน SQL ตามหัวข้อสอบไฟนอล\nexport async function findAll(where, page, limit) {\n  throw new Error('Implement findMany and matching count');\n}\nexport async function findById(id) {\n  throw new Error('Implement findUnique with brand relation');\n}\nexport async function findBrand(id) {\n  throw new Error('Implement brand lookup');\n}\nexport async function createProduct(data) {\n  throw new Error('Implement Prisma create');\n}\nexport async function updateProduct(id, data) {\n  throw new Error('Implement Prisma update');\n}\nexport async function deleteProduct(id) {\n  throw new Error('Implement Prisma delete');\n}\n",
 [F.mapper]:"export function toProductDTO(product) {\n  // YOUR CODE HERE: ตาม Product DTO ในใบโจทย์\n  return product;\n}\n",
 [F.errors]:"export class AppError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code;}}\nexport function errorHandler(err,req,res,next){\n // TODO: classify Zod, malformed JSON, Prisma and application errors.\n res.status(500).json({success:false,error:{code:'TODO',message:'Implement exception handler',details:[]}});\n}\n"
};
export const finalLegacyPaths={
 'src/schemas.js':F.schema,
 'src/service.js':F.service,
 'src/errors.js':F.errors
};
export function restoreFinalWork(raw={}) {
 const files={...finalStarter};let migrated=false;
 for(const path of finalEditableFiles)if(typeof raw[path]==='string')files[path]=raw[path];
 for(const [oldPath,newPath] of Object.entries(finalLegacyPaths)){
  if(typeof raw[oldPath]!=='string'||typeof raw[newPath]==='string')continue;
  let source=raw[oldPath];
  if(oldPath==='src/service.js'){
   source=source.replace(/from\s+(['"])\.\/db\.js\1/g,"from '../configs/db-config.js'")
    .replace(/from\s+(['"])\.\/errors\.js\1/g,"from '../middlewares/error-handler.js'");
  }
  files[newPath]=source;migrated=true;
 }
 return {files,migrated};
}

