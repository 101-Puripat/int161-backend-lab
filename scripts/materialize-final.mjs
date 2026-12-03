import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {finalProjectFiles,finalSeed} from '../src/content/final-project.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,process.argv.includes('--starter')?'final-starter':'final-practice');
const files={...finalProjectFiles(process.argv.includes('--solution')),'data/seed.json':JSON.stringify(finalSeed,null,2)};
for(const [from,to] of Object.entries({'final-support/seed.mjs':'scripts/seed.mjs','final-support/ready.mjs':'scripts/ready.mjs','final-support/run.mjs':'tests/run.mjs','final-support/RUN-LOCALLY.md':'RUN-LOCALLY.md','src/engine/final-grader.mjs':'tests/grader.mjs','src/engine/final-test-support.mjs':'tests/final-test-support.mjs','docs/FINAL_EXAM.md':'FINAL_EXAM.md'}))files[to]=await fs.readFile(path.join(root,from),'utf8');
for(const [name,content] of Object.entries(files)){await fs.mkdir(path.dirname(path.join(output,name)),{recursive:true});await fs.writeFile(path.join(output,name),content);}
console.log('Prepared '+output);
