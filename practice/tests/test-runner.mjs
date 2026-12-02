import {grade} from './grader.mjs';
const suite=process.argv.includes('--strict')?'strict':'original';
const host=process.env.PRACTICE_URL||'http://127.0.0.1:3000';
const studentId=process.env.STUDENT_ID||'68130500000';
const request=async({url,method='GET',headers={},body})=>{
  const response=await fetch(host+url,{method,headers,...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(5000)});
  const text=await response.text();return{status:response.status,headers:Object.fromEntries(response.headers),text,json:()=>JSON.parse(text)};
};
try{
  const report=await grade(request,{suite,studentId,onResult:r=>console.log(`${r.passed?'PASS':r.status==='blocked'?'BLOCKED':'FAIL'} | ${r.name}${r.message?' | '+r.message:''}`)});
  console.log(`\n${report.passed}/${report.total} passed${report.maxScore?` | ${report.score}/${report.maxScore} points (capped at 100)`:''}`);
  process.exitCode=report.passed===report.total?0:1;
}catch(error){console.error(error.message);process.exitCode=1;}
