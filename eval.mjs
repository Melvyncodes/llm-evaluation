import { args } from './local.mjs';
import { benchmark } from './benchmark.mjs';

try {
  const {values,positionals}=args({model:{type:'string',multiple:true}});
  if (positionals.length || !values.model) throw new Error('Usage: node eval.mjs --model TAG [--model TAG2] > results.json');
  const result=await benchmark(values.model);
  console.log(JSON.stringify(result,null,2));
  if (result.runs.some(run=>run.summary.errors)) process.exitCode=1;
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
