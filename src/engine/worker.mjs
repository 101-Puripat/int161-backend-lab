import {loadProject} from './loader.mjs';
import {grade} from './grader.mjs';
globalThis.process={env:{}};
let runtime;
self.onmessage=async({data})=>{
  const {id,action}=data;
  try {
    if(action==='boot') {
      runtime?.dispose();
      const response=await fetch(new URL('../../data/seed.json',import.meta.url));
      if(!response.ok)throw new Error('โหลดข้อมูลฝึกไม่สำเร็จ');
      runtime=await loadProject(data.files,await response.json(),{onLog:text=>self.postMessage({event:'log',text})});
      self.postMessage({id,ok:true,result:{ready:true}});
    } else if(action==='grade') {
      if(!runtime)throw new Error('กรุณารันโค้ดก่อนตรวจ');
      runtime.database.reset();
      const result=await grade(runtime.request,{...data.options,onResult:result=>self.postMessage({event:'result',result})});
      self.postMessage({id,ok:true,result});
    } else if(action==='request') {
      if(!runtime)throw new Error('กรุณารันโค้ดก่อนส่ง Request');
      const r=await runtime.request(data.request);
      self.postMessage({id,ok:true,result:{status:r.status,headers:r.headers,text:r.text}});
    } else if(action==='snapshot')self.postMessage({id,ok:true,result:runtime.database.snapshot()});
    else throw new Error('Unknown action');
  } catch(error) {self.postMessage({id,ok:false,error:{message:error.message,stack:error.stack}});}
};
