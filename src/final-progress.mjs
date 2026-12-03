import {finalTasks} from './content/final-project.mjs';
import {FINAL_GRADER_REVISION} from './engine/final-grader.mjs';
const valid=result=>result?.revision===FINAL_GRADER_REVISION&&Array.isArray(result.results);
export function restoreFinalProgress(saved={}){
 const version=Number.isInteger(saved.version)?saved.version:0;
 const groups={};
 for(const task of finalTasks){const record=saved.taskResults?.[task.id];if(valid(record?.summary)&&Number.isInteger(record.version))groups[task.id]=record;}
 const previous=valid(saved.results)?saved.results:null;
 const all=valid(saved.lastAll)?saved.lastAll:previous?.group==='all'?previous:null;
 const allVersion=Number.isInteger(saved.allVersion)?saved.allVersion:(saved.checkedVersion??-1);
 if(all)for(const task of finalTasks)if(!groups[task.id]){const results=all.results.filter(r=>r.group===task.id);if(results.length)groups[task.id]={version:allVersion,summary:summarize(task.id,results)};}
 if(previous&&previous.group!=='all'&&finalTasks.some(t=>t.id===previous.group))groups[previous.group]={version:saved.checkedVersion??-1,summary:previous};
 return {version,groups};
}
function summarize(group,results){return {revision:FINAL_GRADER_REVISION,group,results,passed:results.filter(r=>r.passed).length,total:results.length,score:results.filter(r=>r.passed).reduce((n,r)=>n+r.points,0),maxScore:results.reduce((n,r)=>n+r.points,0)};}
export function recordFinalResult(state,summary){
 if(!valid(summary))return;
 const ids=summary.group==='all'?finalTasks.map(t=>t.id):[summary.group];
 for(const id of ids){if(!finalTasks.some(t=>t.id===id))continue;state.groups[id]={version:state.version,summary:summarize(id,summary.results.filter(r=>r.group===id))};}
}
export function finalProgress(state){
 const tasks=finalTasks.map(t=>{const record=state.groups[t.id],fresh=record?.version===state.version;return {id:t.id,title:t.title,points:t.points,summary:record?.summary||null,stale:Boolean(record&&!fresh),fresh:Boolean(record&&fresh)};});
 const current=tasks.filter(t=>t.fresh),results=current.flatMap(t=>t.summary.results),summary=summarize('combined',results);
 return {...summary,totalTasks:tasks.length,checkedTasks:current.length,staleTasks:tasks.filter(t=>t.stale).length,complete:current.length===tasks.length,tasks};
}
