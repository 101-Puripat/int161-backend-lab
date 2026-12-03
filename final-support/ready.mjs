import {spawnSync} from 'node:child_process';
function run(command,args){const r=spawnSync(command,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)process.exit(r.status||1);}
run('npm',['install','--no-audit','--no-fund']);
run('npm',['run','generate']);
run('docker',['compose','up','-d','--wait']);
run('npx',['prisma','db','push']);
run('npm',['run','seed']);
console.log('Starting API on http://localhost:3001/api/final/products; run npm test in another terminal.');
run('npm',['start']);
