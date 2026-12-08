// Pure view-model; PostgreSQL is the source of truth.
export function summarize(rows) {
  const lessons={}, tests={}, tasks={};
  for(const p of rows){
    if(p.isCompleted) lessons[p.lessonId]={courseId:p.courseId,title:p.title};
    if(p.testResult) tests[p.lessonId]={...p.testResult,courseId:p.courseId};
    for(const [id,t] of Object.entries(p.taskResults||{})) tasks[id]={...t,courseId:p.courseId};
  }
  const l=Object.values(lessons), t=Object.values(tests), a=Object.values(tasks);
  const avg=(arr,key)=>arr.length?arr.reduce((s,v)=>s+v[key],0)/arr.length:0;
  return {lessonsCount:l.length,testsCount:t.length,testsPassed:t.filter(x=>x.passed).length,avgTestScore:Math.round(avg(t,'score')),tasksCount:a.length,avgTaskScore:+avg(a,'score').toFixed(1),avgTaskMax:+avg(a,'maxScore').toFixed(1),activeCourses:new Set([...l,...t,...a].map(x=>x.courseId)).size,raw:{lessons,tests,tasks}};
}
