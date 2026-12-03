import fs from 'node:fs/promises';
import path from 'node:path';
const source=path.resolve('.browser-deps/node_modules/zod'),target=path.resolve('assets/vendor/zod');
const pkg=JSON.parse(await fs.readFile(path.join(source,'package.json'),'utf8'));
if(pkg.version!=='4.6.7')throw new Error('Unexpected Zod version '+pkg.version);
await fs.cp(source,target,{recursive:true,filter:async name=>(await fs.stat(name)).isDirectory()||name.endsWith('.js')||name.endsWith('LICENSE')||name.endsWith('package.json')});
console.log('Vendored real Zod '+pkg.version+' for browser/worker execution');
