import mysql from 'mysql2/promise';
import fs from 'node:fs/promises';
const database=process.env.DB_NAME||'int161_final_lab';
if(database!=='int161_final_lab')throw new Error('Seed is restricted to the dedicated int161_final_lab training database');
const seed=JSON.parse(await fs.readFile(new URL('../data/seed.json',import.meta.url),'utf8'));
const db=await mysql.createConnection({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3308),user:process.env.DB_USER||'practice',password:process.env.DB_PASSWORD||'practice',database});
try{
 await db.beginTransaction();await db.query('DELETE FROM products');await db.query('DELETE FROM brands');
 for(const b of seed.brands)await db.execute('INSERT INTO brands (id,name,country) VALUES (?,?,?)',[b.id,b.name,b.country]);
 for(const p of seed.products)await db.execute('INSERT INTO products (id,sku,name,brandId,price,stock,color) VALUES (?,?,?,?,?,?,?)',[p.id,p.sku,p.name,p.brandId,p.price,p.stock,p.color]);
 await db.commit();console.log('Seeded dedicated final lab: 3 brands / 8 products');
}catch(e){await db.rollback();throw e;}finally{await db.end();}
