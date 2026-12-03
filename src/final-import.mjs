import {finalEditableFiles} from './content/final-project.mjs';
export function parseFinalImport(archive){
 const output={};
 for(const name of finalEditableFiles){
  const matches=Object.keys(archive).filter(path=>path===name||path.endsWith('/'+name));
  if(matches.length!==1)throw new Error('ZIP ต้องมี '+name+' เพียงหนึ่งไฟล์');
  const content=archive[matches[0]];
  if(typeof content!=='string'||content.length>200000)throw new Error('ไฟล์โค้ดไม่ถูกต้องหรือใหญ่เกินไป: '+name);
  output[name]=content;
 }
 return output;
}
