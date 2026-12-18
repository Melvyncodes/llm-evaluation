import { cases, grade, summarize, VERSION } from './grading.mjs';
import { localChat, modelName } from './local.mjs';

export async function benchmark(models, {complete=(model,prompt)=>localChat(model,prompt)}={}) {
  if (!Array.isArray(models) || models.length===0 || models.length>5) throw new Error('Supply one to five installed model tags.');
  const selected=models.map(modelName);
  if (new Set(selected).size!==selected.length) throw new Error('Model tags must be distinct.');
  const runs=[];
  for (const model of selected) {
    const records=[];
    for (const item of cases) {
      const start=performance.now();
      try {
        const answer=await complete(model,[
          {role:'system',content:'Answer the supplied task. Return one JSON object and no extra prose. Use only information in the task.'},
          {role:'user',content:item.prompt}
        ]);
        const gradeResult=grade(item,answer);
        records.push({id:item.id,status:gradeResult.pass?'pass':'fail',answer,reason:gradeResult.reason,latency_ms:Math.round(performance.now()-start)});
      } catch(error) {
        records.push({id:item.id,status:'error',reason:String(error?.message??error).slice(0,200),latency_ms:Math.round(performance.now()-start)});
      }
    }
    runs.push({model,summary:summarize(records),records});
  }
  return {version:VERSION,started_with:{temperature:0,seed:23},runs};
}
