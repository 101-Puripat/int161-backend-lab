import assert from 'node:assert/strict';
import {gradeFinal} from './grader.mjs';
import {makeFinalFixtures,makeFinalErrorProbe} from './final-test-support.mjs';
import {prisma} from '../src/configs/db-config.js';
import {errorHandler} from '../src/middlewares/error-handler.js';
const base=process.env.API_BASE||'http://127.0.0.1:3001';
const request=async({method,url,body,headers})=>{const r=await fetch(base+url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,text:await r.text()};};
try{
const group=process.argv.find(a=>a.startsWith('--group='))?.slice(8)||'all';
const summary=await gradeFinal(request,{group,fixtures:makeFinalFixtures(prisma),probeError:makeFinalErrorProbe(errorHandler)});
for(const r of summary.results)console.log((r.passed?'PASS':'FAIL')+' '+r.name+(r.message?' — '+r.message:''));
console.log(summary.passed+'/'+summary.total);
console.log('Practice score: '+summary.score+'/'+summary.maxScore);
if(process.env.EXPECT_FAILURE==='1')assert(summary.passed<summary.total/2,'Starter unexpectedly passed too many cases');
else assert.equal(summary.passed,summary.total,'Fix failed API cases');
// Verify malformed JSON on real Express (the browser simulator does not emulate body streaming).
if(process.env.EXPECT_FAILURE!=='1'){
 const r=await fetch(base+'/api/final/products',{method:'POST',headers:{'content-type':'application/json'},body:'{"broken":'});
 assert.equal(r.status,400);assert.equal((await r.json()).error.code,'INVALID_JSON');
 console.log('PASS malformed JSON / real Express');
}
}finally{await prisma.$disconnect();}
