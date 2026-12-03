import {createExpressRuntime} from './express.mjs';
import {createTrainingDatabase} from './database.mjs';

export const statuses={OK:200,CREATED:201,NO_CONTENT:204,BAD_REQUEST:400,UNAUTHORIZED:401,FORBIDDEN:403,NOT_FOUND:404,CONFLICT:409,UNPROCESSABLE_ENTITY:422,INTERNAL_SERVER_ERROR:500};
Object.assign(statuses,Object.fromEntries(Object.entries(statuses).map(([name,value])=>[value,name])));

export function resolvePath(from,target) {
  const parts=target.startsWith('/')?[]:from.split('/').slice(0,-1);
  for(const p of target.split('/')) {if(p==='..')parts.pop();else if(p&&p!=='.')parts.push(p);}
  return parts.join('/');
}

export async function loadProject(files,seed,options={}) {
  const logs=[];
  const log=(...args)=>{logs.push(args.map(value=>typeof value==='string'?value:JSON.stringify(value)).join(' '));options.onLog?.(logs.at(-1));};
  const runtime=createExpressRuntime(log),database=createTrainingDatabase(seed);
  // Modules in this worker have no access to the editor or its localStorage.
  const runtimeKey='__int161Runtime';
  globalThis[runtimeKey]={express:runtime.express,mysql:{createPool:()=>database.pool,createConnection:async()=>database.pool},statuses,log,...options.extras};
  const makeUrl=options.makeUrl || (source=>URL.createObjectURL(new Blob([source],{type:'text/javascript'})));
  const urls=[],cache=new Map(),building=new Set();
  const make=source=>{const url=makeUrl(source);urls.push(url);return url;};
  const externals={
    express:make(`export default globalThis.${runtimeKey}.express;`),
    'mysql2/promise':make(`const m=globalThis.${runtimeKey}.mysql;export default m;export const createPool=m.createPool;export const createConnection=m.createConnection;`),
    'http-status':make(`const s=globalThis.${runtimeKey}.statuses;export default s;export {s as status};`),
    'dotenv/config':make('export {};')
  };
  for(const [name,source] of Object.entries(options.externals||{}))externals[name]=make(source);
  function compile(path) {
    if(cache.has(path))return cache.get(path);
    if(building.has(path))throw new Error('Circular imports ยังไม่รองรับในโหมดเบราว์เซอร์');
    if(!(path in files))throw new Error(`หาไฟล์ไม่พบ: ${path}`);
    building.add(path);
    if(path.endsWith('.json')) {const url=make(`export default ${JSON.stringify(JSON.parse(files[path]))};`);cache.set(path,url);building.delete(path);return url;}
    let source=files[path];
    // Native ESM evaluates the actual edited code; only static import locations change.
    const pattern=/(\b(?:import|export)\s+(?:[^;"'\n]*?\s+from\s*)?)(["'])([^"']+)\2/g;
    source=source.replace(pattern,(whole,prefix,quote,spec)=>{
      let url;
      if(spec.startsWith('.'))url=compile(resolvePath(path,spec));
      else if(externals[spec])url=externals[spec];
      else throw new Error(`แพ็กเกจ ${spec} ยังไม่รองรับในโหมดเบราว์เซอร์ ใช้ Export แล้วรัน Node.js จริงได้`);
      return prefix+quote+url+quote;
    });
    const url=make(`const console={log:globalThis.${runtimeKey}.log,warn:globalThis.${runtimeKey}.log,error:globalThis.${runtimeKey}.log};\n${source}\n//# sourceURL=int161/${path}`);
    building.delete(path);cache.set(path,url);return url;
  }
  try {await import(compile('src/app.js'));}
  catch(error) {for(const url of urls)if(url.startsWith('blob:'))URL.revokeObjectURL(url);throw error;}
  return {...runtime,database,logs,importFile:path=>import(compile(path)),dispose(){for(const url of urls)if(url.startsWith('blob:'))URL.revokeObjectURL(url);delete globalThis[runtimeKey];}};
}
