import {theoryQuestions} from './theory-questions.mjs';
import {chapters} from './lessons.mjs';

// Ordered with the fixed bank; tests verify that each target still exists in the correct chapter.
const targets = {
  http:['request','middleware','layers','response','response','runtime','modules','rest-theory','method-semantics','method-semantics'],
  database:['pool','parameters','parameters','crud-results','await-errors','crud-results'],
  errors:['global-handler','global-handler','propagation','status-policy','propagation'],
  dto:['mapper-shape','entity-contract','envelope','envelope'],
  prisma:['orm-components','workflow','workflow','schema','schema','crud','crud','crud','relations'],
  jwt:['roles','roles','jwt-parts','jwt-parts','verification-policy','claims','claims','algorithms','jwks','jwks'],
  validation:['boundary','parse','parse','optional','optional','object-composition','strings-reference','custom-async'],
  filtering:['page-math','offset-cursor','page-math','count-order','where','conditions','sorting','conditions']
};
const counts = {};
const links = new Map(theoryQuestions.map(question=>{
  const index=counts[question.topic] || 0;
  counts[question.topic]=index+1;
  const topicId=targets[question.topic][index];
  const topic=chapters.find(chapter=>chapter.id===question.topic)?.topics.find(topic=>topic.id===topicId);
  if (!topic) throw new Error('Missing reading target for question '+question.id);
  return [question.id,{chapterId:question.topic,topicId,title:topic.title}];
}));
export const questionReading = id => links.get(id);
