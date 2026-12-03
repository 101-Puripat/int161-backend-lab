import {loadFinalProject} from './final-runtime.mjs';
import {gradeFinal} from './final-grader.mjs';
globalThis.process={env:{}};
let runtime;
self.onmessage=async({data})=>{try{
 if(data.action==='boot'){runtime?.dispose();runtime=await loadFinalProject(data.files,{onLog:message=>self.postMessage({event:'log',message})});self.postMessage({id:data.id,result:{ready:true}});}
 else if(data.action==='grade'){runtime.simulator.reset();self.postMessage({id:data.id,result:await gradeFinal(runtime.request,{group:data.group||'all',fixtures:runtime.fixtures,probeError:runtime.probeError,onResult:result=>self.postMessage({event:'test',result})})});}
 else if(data.action==='request'){const r=await runtime.request(data.request);self.postMessage({id:data.id,result:{status:r.status,text:r.text}});}
 else if(data.action==='snapshot')self.postMessage({id:data.id,result:runtime.simulator.snapshot()});
 else throw new Error('Unsupported action');
}catch(e){self.postMessage({id:data.id,error:e.message});}};
