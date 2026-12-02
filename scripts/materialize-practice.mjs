import fs from 'node:fs/promises';
import {starterFiles,solutionFiles} from '../src/content/projects.mjs';
import {examFiles} from '../src/content/exam-starter.mjs';
const root=new URL('../practice-project/',import.meta.url);
const files=process.argv.includes('--solution')?solutionFiles:examFiles;
for(const [name,content]of Object.entries(files)){const target=new URL(name,root);await fs.mkdir(new URL('./',target),{recursive:true});await fs.writeFile(target,content);}
for(const name of ['package.json','package-lock.json','compose.yaml','.env.example','README.md','tests/test-runner.mjs','tests/midterm-original.mjs']){
  const target=new URL(name,root);await fs.mkdir(new URL('./',target),{recursive:true});await fs.copyFile(new URL('../practice/'+name,import.meta.url),target);
}
await fs.copyFile(new URL('../src/engine/grader.mjs',import.meta.url),new URL('tests/grader.mjs',root));
await fs.mkdir(new URL('database/',root),{recursive:true});
await fs.copyFile(new URL('../database/init.sql',import.meta.url),new URL('database/init.sql',root));
await fs.rename(new URL('README.md',root),new URL('RUN-LOCALLY.md',root));
await fs.copyFile(new URL('../docs/MIDTERM_EXAM.md',import.meta.url),new URL('README.md',root));
console.log(`Prepared ${process.argv.includes('--solution')?'reference solution':'starter'} in practice-project/`);
