import {examConfig,theoryTopicForChapter} from './content/exam-config.mjs';
import {newTimedExam,restoreTimedExam} from './theory-timer.mjs';
import {theoryQuestions,legacyTheoryQuestions,theoryBankRevision,questionSignature,theoryTopics} from './content/theory-questions.mjs';
export function filterTheoryQuestions(topic,answers,checked,wrongOnly=false) {
  return theoryQuestions.filter(q=>(topic==='all'||q.topic===topic) && (!wrongOnly || checked[q.id]===true && answers[q.id]!==q.answer));
}
export function theoryScore(answers,checked) {
  return theoryQuestions.reduce((n,q)=>n+((checked===undefined||checked[q.id]===true)&&answers[q.id]===q.answer?1:0),0);
}
function savedIds(previous) {
  const signatures=previous?.signatures || Object.fromEntries(legacyTheoryQuestions.map(q=>[q.id,questionSignature(q)]));
  return new Map(Object.entries(signatures).map(([id,signature])=>[signature,id]));
}
const isChoice = choice => Number.isInteger(choice) && choice>=0 && choice<4;
export function restoreTheoryAttempt(previous) {
  const answers={},checked={},ids=savedIds(previous);
  for (const q of theoryQuestions) {
    const oldId=ids.get(questionSignature(q)),choice=previous?.answers?.[oldId];
    if(!isChoice(choice))continue;
    answers[q.id]=choice;
    if(previous?.submitted===true||previous?.checked?.[oldId]===true)checked[q.id]=true;
  }
  return {answers,checked};
}
export function restoreTheorySession(previous) {
  const base=restoreTheoryAttempt(previous),ids=savedIds(previous),retries={};
  for(const q of theoryQuestions){
    const retry=previous?.retries?.[ids.get(questionSignature(q))];
    if(!retry||!base.checked[q.id]||base.answers[q.id]===q.answer)continue;
    retries[q.id]={checked:isChoice(retry.answer)&&retry.checked===true};
    if(isChoice(retry.answer))retries[q.id].answer=retry.answer;
  }
  const sameBank=previous?.bankRevision===theoryBankRevision;
  const topicFilter=Object.hasOwn(theoryTopics,previous?.topicFilter)?previous.topicFilter:'all';
  const session={...base,retries,index:sameBank&&Number.isInteger(previous.index)&&previous.index>=0&&previous.index<examConfig.theory.count?previous.index:0,
    mode:sameBank&&['exam','answers'].includes(previous?.mode)?previous.mode:'practice',timedExam:sameBank?restoreTimedExam(previous?.timedExam):newTimedExam(),language:previous?.language==='en'?'en':'th',topicFilter,wrongOnly:previous?.wrongOnly===true,readingReturn:null,
    answerTopic:Object.hasOwn(theoryTopics,previous?.answerTopic)?previous.answerTopic:'all',answerQuery:typeof previous?.answerQuery==='string'?previous.answerQuery.slice(0,200):''};
  const context=previous?.readingReturn;
  if(sameBank&&theoryQuestions.some(q=>q.id===context?.questionId))session.readingReturn={questionId:context.questionId,topicFilter:Object.hasOwn(theoryTopics,context.topicFilter)?context.topicFilter:'all',wrongOnly:context.wrongOnly===true};
  return session;
}
export function beginTheoryRetry(session,id) {
  const q=theoryQuestions.find(q=>q.id===id);
  if(!q||!session.checked[id]||session.answers[id]===q.answer)return false;
  session.retries[id]={checked:false};return true;
}
export function chooseTheoryAnswer(session,id,choice) {
  if(!theoryQuestions.some(q=>q.id===id)||!isChoice(choice))return false;
  const retry=session.retries[id];
  if(retry){if(retry.checked)return false;retry.answer=choice;}
  else{if(session.checked[id])return false;session.answers[id]=choice;}
  return true;
}
export function checkTheoryAnswer(session,id) {
  const retry=session.retries[id];
  if(retry){if(retry.checked||!isChoice(retry.answer))return false;retry.checked=true;}
  else{if(session.checked[id]||!isChoice(session.answers[id]))return false;session.checked[id]=true;}
  return true;
}
export function theoryTopicStats(session) {
  return Object.keys(theoryTopics).map(id=>{
    const questions=theoryQuestions.filter(q=>q.topic===id),done=questions.filter(q=>session.checked[q.id]);
    const wrong=done.filter(q=>session.answers[q.id]!==q.answer),corrected=wrong.filter(q=>session.retries[q.id]?.checked&&session.retries[q.id].answer===q.answer);
    return {id,total:questions.length,checked:done.length,correct:done.length-wrong.length,wrong:wrong.length,corrected:corrected.length,
      questionId:(wrong.find(q=>!corrected.includes(q))||wrong[0]||questions.find(q=>!session.checked[q.id])||questions[0]).id};
  });
}
export function rememberTheoryReading(session,id=session.index+1) {
  const question=theoryQuestions.find(q=>q.id===id);if(!question)return false;
  const topicFilter=session.topicFilter==='all'||session.topicFilter===question.topic?session.topicFilter:question.topic;
  session.readingReturn={questionId:id,topicFilter,wrongOnly:session.wrongOnly&&session.checked[id]===true&&session.answers[id]!==question.answer};return true;
}
export function resumeTheoryReading(session) {
  const context=session.readingReturn;if(!context)return false;
  session.index=context.questionId-1;session.topicFilter=context.topicFilter;session.wrongOnly=context.wrongOnly;session.readingReturn=null;return true;
}
export function serializeTheorySession(session) {
  return {...session,version:4,bankRevision:theoryBankRevision,signatures:Object.fromEntries(theoryQuestions.map(q=>[q.id,questionSignature(q)]))};
}
