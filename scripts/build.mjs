import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'dist');
await fs.mkdir(output,{recursive:true});
for(const item of ['index.html','styles.css','assets','src','data','database','practice'])await fs.cp(path.join(root,item),path.join(output,item),{recursive:true});
await fs.writeFile(path.join(output,'.nojekyll'),'');
console.log('Built GitHub Pages static site in dist/');
