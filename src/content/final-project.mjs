export const finalPackage={name:'int161-final-practice',version:'1.0.0',private:true,type:'module',engines:{node:'>=22.12'},scripts:{ready:'node scripts/ready.mjs',start:'node src/app.js',test:'node tests/run.mjs',generate:'prisma generate',seed:'node scripts/seed.mjs'},dependencies:{'@prisma/adapter-mariadb':'7.10.1','@prisma/client':'7.10.1',prisma:'7.10.1',express:'5.2.1',mysql2:'3.24.4',mariadb:'3.5.4',zod:'4.6.7'}};
export const finalSeed={brands:[{id:1,name:'Alpha',country:'TH'},{id:2,name:'Beta',country:'JP'},{id:3,name:'No Products',country:'TH'}],products:Array.from({length:8},(_,i)=>({id:i+1,sku:'LAB-'+String(i+1).padStart(3,'0'),name:['Alpha Phone A','Alpha Phone B','Alpha Tablet','Alpha Phone C','Beta Phone A','Beta Tablet','Beta Phone B','Beta Phone C'][i],brandId:i<4?1:2,price:[100,200,300,400,500,600,700,800][i],stock:i===0?0:10,color:i%2?'White':'Black'}))};
import {finalStarter,finalSolution} from './final-template.mjs';
export {finalStarter,finalSolution,finalEditableFiles,finalFileDescriptions,F,FINAL_TEMPLATE_REVISION,restoreFinalWork,finalLegacyPaths} from './final-template.mjs';
export {finalTasks} from './final-tasks.mjs';
export const finalFixedFiles={
 'package.json':JSON.stringify(finalPackage,null,2),
 'src/configs/db-config.js':`import {PrismaClient} from '@prisma/client';
import {PrismaMariaDb} from '@prisma/adapter-mariadb';
const adapter=new PrismaMariaDb({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3308),user:process.env.DB_USER||'practice',password:process.env.DB_PASSWORD||'practice',database:process.env.DB_NAME||'int161_final_lab',connectionLimit:5});
export const prisma=new PrismaClient({adapter});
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
      test: ["CMD", "mysql", "--protocol=TCP", "-h127.0.0.1", "-uroot", "-plab-root", "-e", "SELECT 1"]
      interval: 5s
      timeout: 5s
      retries: 30
`
};
export const finalProjectFiles=(solution=false)=>({...finalFixedFiles,...(solution?finalSolution:finalStarter)});
