import {theoryQuestions} from './theory-questions.mjs';
import {chapters} from './lessons.mjs';
const links=new Map(theoryQuestions.map(q=>{
 const {chapterId,topicId}=q.reading;
 const topic=chapters.find(c=>c.id===chapterId)?.topics.find(t=>t.id===topicId);
 if(!topic)throw new Error('Missing reading target for question '+q.id);
 return [q.id,{chapterId,topicId,title:topic.title}];
}));
export const questionReading=id=>links.get(id);
