// The teacher's latest announcement is authoritative. Training allocations are our design.
export const examConfig = {
  theory:{count:55,minutes:60,singleChoice:true,closedBook:true},
  theoryTopics:['prisma','jwt','validation'],
  practicalTopics:['Prisma pagination','Data filtering','Relations','Zod input validation','Exception handler'],
  practicalMinutes:null,
  templateModules:['Express','MySQL2 / Adapter ตาม Template','Prisma','Zod'],
  trainingAllocation:{prisma:22,jwt:18,validation:15}
};
export const theoryTopicForChapter = id => ({filtering:'prisma',errors:'validation',prisma:'prisma',jwt:'jwt',validation:'validation'}[id] || 'all');
export const readingFocus = {
  prisma:'theory-lab',filtering:'theory-lab',jwt:'theory',validation:'theory-lab',errors:'lab',
  http:'background',database:'background',dto:'background',midterm:'midterm'
};
