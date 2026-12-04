import {finalEditableFiles,finalLegacyPaths,restoreFinalWork,F} from './content/final-project.mjs';
export function parseFinalImport(archive){
 const paths=Object.keys(archive).filter(path=>!path.split('/').includes('previous-work'));
 const matches=name=>paths.filter(path=>path===name||path.endsWith('/'+name));
 const legacy=![F.schema,F.route,F.repository].some(name=>matches(name).length);
 const names=legacy?Object.keys(finalLegacyPaths):finalEditableFiles,output={};
 for(const name of names){
  const found=matches(name);
  if(found.length!==1)throw new Error('ZIP ต้องมี '+name+' เพียงหนึ่งไฟล์');
  const content=archive[found[0]];
  if(typeof content!=='string'||content.length>200000)throw new Error('ไฟล์โค้ดไม่ถูกต้องหรือใหญ่เกินไป: '+name);
  output[name]=content;
 }
 return {...restoreFinalWork(output),legacyBackup:legacy?output:null};
}
