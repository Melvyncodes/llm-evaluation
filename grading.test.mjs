import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { benchmark } from './benchmark.mjs';
import { cases, grade, validateImport, VERSION } from './grading.mjs';

const get=id=>cases.find(c=>c.id===id);
test('12 contracts are unique and reference answers pass',()=>{
  assert.equal(cases.length,12);
  assert.equal(new Set(cases.map(c=>c.id)).size,12);
  for(const item of cases) assert.equal(grade(item,JSON.stringify(item.expected)).pass,true);
  assert.equal(cases.filter(item=>grade(item,item.sample).pass).length,9);
});
test('no credit for negation, partial lists, duplicates or stray values',()=>{
  for(const bad of ['Neither pen nor ruler','{"objects":["pen","pen"]}','{"objects":["ruler"]}','{"objects":["pen","ruler","stapler"]}','{"objects":["not a pen","ruler"]}'])
    assert.equal(grade(get('objects'),bad).pass,false);
  assert.equal(grade(get('objects'),'{"objects":["Ruler","Pen"]}').pass,true);
});
test('rejects wrong types, keys, ordering and prose',()=>{
  for(const [id,bad] of [['count','{"count":"3"}'],['count','{"count":3,"unit":"tickets"}'],['count','Answer: {"count":3}'],['ordered','{"steps":["close","notify","triage"]}'],['eligibility','{"eligible":"false"}'],['unknown','{"approver":"front desk"}']])
    assert.equal(grade(get(id),bad).pass,false);
});
test('runner never sends reference answers, separates errors and import regrades',async()=>{
  const counter={};
  const result=await benchmark(['first','second'],{complete:async(model,prompt)=>{
    const index=counter[model]??0;counter[model]=index+1;
    assert.equal(prompt[1].content,cases[index].prompt);
    assert.equal('expected' in prompt[1],false);
    if(index===0&&model==='second') throw new Error('timeout');
    return model==='first'?JSON.stringify(cases[index].expected):cases[index].sample;
  }});
  assert.deepEqual(result.runs.map(r=>r.summary),[{pass:12,fail:0,errors:0,count:12},{pass:8,fail:3,errors:1,count:12}]);
  result.runs[0].records[0].answer='{"status":"Delivered"}';
  const imported=validateImport(result);
  assert.equal(grade(cases[0],imported[0].answers[0].answer).pass,false);
  assert.equal(imported[1].answers[0].error,true);
  assert.throws(()=>validateImport({...result,version:'stale'}),/version/);
});
test('CLI arguments reject no model and duplicates',()=>{
  assert.throws(()=>execFileSync(process.execPath,['eval.mjs'],{stdio:'pipe'}),/Usage/);
  assert.throws(()=>execFileSync(process.execPath,['eval.mjs','--model','t','--model','t'],{stdio:'pipe'}),/distinct/);
});
test('CLI runs all 12 requests over real loopback HTTP against a mock Ollama endpoint',async t=>{
  let requested=0;
  const server=createServer(async(req,res)=>{
    try {
      assert.equal(req.url,'/api/chat');
      const chunks=[];
      for await(const data of req) chunks.push(data);
      const body=JSON.parse(Buffer.concat(chunks).toString());
      assert.equal(body.model,'fixture-model');
      assert.equal(body.messages[1].content,cases[requested].prompt);
      assert.equal(body.options.seed,23);
      res.setHeader('content-type','application/json');
      res.end(JSON.stringify({done:true,message:{content:JSON.stringify(cases[requested++].expected)}}));
    } catch(error) {res.statusCode=400;res.end(error.message);}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(11434,'127.0.0.1',resolve);}).catch(error=>{
    if(error.code==='EADDRINUSE') { t.skip('Local model port occupied'); return; }
    throw error;
  });
  if(!server.listening) return;
  try {
    const child=spawn(process.execPath,['eval.mjs','--model','fixture-model'],{stdio:['ignore','pipe','pipe']});
    let stdout='',stderr='';
    child.stdout.on('data',data=>{stdout+=data});
    child.stderr.on('data',data=>{stderr+=data});
    const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
    assert.equal(code,0,stderr);
    assert.equal(requested,12);
    const report=JSON.parse(stdout);
    assert.equal(report.version,VERSION);
    assert.deepEqual(report.runs[0].summary,{pass:12,fail:0,errors:0,count:12});
  } finally {await new Promise(resolve=>server.close(resolve));}
});
