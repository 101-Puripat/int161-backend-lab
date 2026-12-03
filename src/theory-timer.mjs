import {examConfig} from './content/exam-config.mjs';
import {theoryQuestions} from './content/theory-questions.mjs';
export const newTimedExam=()=>({status:'idle',answers:{},startedAt:null,deadline:null,submittedAt:null});
export function restoreTimedExam(previous){
 if(!['running','submitted'].includes(previous?.status)||!Number.isFinite(previous.startedAt)||!Number.isFinite(previous.deadline)||previous.deadline-previous.startedAt!==examConfig.theory.minutes*60000)return newTimedExam();
 const answers={};for(const q of theoryQuestions){const choice=previous.answers?.[q.id];if(Number.isInteger(choice)&&choice>=0&&choice<4)answers[q.id]=choice;}
 return {status:previous.status,answers,startedAt:previous.startedAt,deadline:previous.deadline,submittedAt:previous.status==='submitted'&&Number.isFinite(previous.submittedAt)?previous.submittedAt:null};
}
export function startTimedExam(now=Date.now()){return {status:'running',answers:{},startedAt:now,deadline:now+examConfig.theory.minutes*60000,submittedAt:null};}
export const timedRemaining=(exam,now=Date.now())=>exam.status==='running'?Math.max(0,Math.ceil((exam.deadline-now)/1000)):0;
export function submitTimedExam(exam,now=Date.now()){if(exam.status!=='running')return false;exam.status='submitted';exam.submittedAt=now;return true;}
export function chooseTimedAnswer(exam,id,choice,now=Date.now()){
 if(exam.status!=='running')return false;
 if(timedRemaining(exam,now)<=0){submitTimedExam(exam,now);return false;}
 if(!theoryQuestions.some(q=>q.id===id)||!Number.isInteger(choice)||choice<0||choice>3)return false;
 exam.answers[id]=choice;return true;
}
