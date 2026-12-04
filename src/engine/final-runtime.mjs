import {loadProject} from './loader.mjs';
import {createPrismaSimulator} from './prisma-simulator.mjs';
import {finalSeed} from '../content/final-project.mjs';
import {makeFinalFixtures,makeFinalErrorProbe} from './final-test-support.mjs';
export async function loadFinalProject(files,options={}){
 const simulator=createPrismaSimulator(finalSeed);
 const zodURL=new URL('../../assets/vendor/zod/index.js',import.meta.url).href;
 const runtime=await loadProject(files,{countries:[],cities:[]},{...options,extras:{prisma:simulator.prisma},externals:{
  zod:`export * from ${JSON.stringify(zodURL)};`,
  '@prisma/client':`export class PrismaClient { constructor(){return globalThis.__int161Runtime.prisma;} }`,
  '@prisma/adapter-mariadb':`export class PrismaMariaDb {constructor(config){this.config=config;}}`
 }});
 const {errorHandler}=await runtime.importFile('src/middlewares/error-handler.js');
 return {...runtime,simulator,fixtures:makeFinalFixtures(simulator.prisma),probeError:makeFinalErrorProbe(errorHandler)};
}
