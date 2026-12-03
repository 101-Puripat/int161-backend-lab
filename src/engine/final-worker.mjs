import {loadFinalProject} from './final-runtime.mjs';
import {gradeFinal} from './final-grader.mjs';
globalThis.process={env:{}};
let runtime;
self.onmessage=async({data})=>{try{
 if(data.action==='boot'){runtime?.dispose();runtime=await loadFinalProject(data.files);self.postMessage({id:data.id,result:{ready:true}});}
 else if(data.action==='grade'){runtime.simulator.reset();self.postMessage({id:data.id,result:await gradeFinal(runtime.request)});}
 else throw new Error('Unsupported action');
}catch(e){self.postMessage({id:data.id,error:e.message});}};
