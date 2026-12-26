import { cases, grade, validateImport } from "./grading.mjs";
const inputs = [];
const outputs = [];
const modelLabel=document.querySelector("#candidate-label");
const imported=document.querySelector("#import-status");
const select=document.querySelector("#run");
let runs=[], activeErrors=new Set();
function update() {
  let passed = 0;
  cases.forEach((item, index) => {
    if(activeErrors.has(index)) { outputs[index].dataset.grade="error"; outputs[index].textContent="Error · model produced no usable response"; return; }
    const result = grade(item, inputs[index].value);
    outputs[index].dataset.grade=result.pass?"pass":"fail";
    outputs[index].textContent = (result.pass ? "Pass" : "Fail") + " · " + result.reason;
    passed += Number(result.pass);
  });
  document.querySelector("#score").textContent = passed + " / " + cases.length;
}
for (const [index, item] of cases.entries()) {
  const card = document.createElement("article");
  card.innerHTML = '<div><h2></h2><p class="prompt"></p><p class="baseline"></p></div><div><label>Candidate response<textarea></textarea></label><output></output></div>';
  card.querySelector("h2").textContent = item.rule;
  card.querySelector(".prompt").textContent = item.prompt;
  card.querySelector(".baseline").textContent = "Baseline · " + (grade(item,item.sample).pass ? "Pass" : "Fail") + " · " + item.sample;
  const input = card.querySelector("textarea");
  input.value = item.sample;
  input.setAttribute("aria-label", item.rule + " candidate response: " + item.id);
  input.addEventListener("input", () => { activeErrors.delete(index); modelLabel.textContent="Candidate (edited)"; update(); });
  inputs[index] = input;
  outputs[index] = card.querySelector("output");
  document.querySelector("#cases").append(card);
}
document.querySelector("#baseline-score").textContent=cases.filter(item=>grade(item,item.sample).pass).length+" / "+cases.length;
document.querySelector("#reset").onclick = () => {
  activeErrors.clear();
  modelLabel.textContent="Candidate fixture";
  select.value="";
  cases.forEach((item,i) => { inputs[i].value = item.sample; });
  update();
};
update();

function showRun() {
  if (select.value==='') return;
  const run=runs[Number(select.value)];
  if (!run) return;
  activeErrors.clear();
  run.answers.forEach(({answer,error},index)=>{
    inputs[index].value=answer;
    if(error) activeErrors.add(index);
  });
  modelLabel.textContent='Candidate · '+run.model;
  imported.textContent=activeErrors.size ? activeErrors.size+' unavailable response(s), shown separately in the cases.' : 'Imported candidate responses; scores regenerated in browser.';
  update();
}
select.addEventListener('change',showRun);
document.querySelector('#report').addEventListener('change',async event=>{
  const file=event.target.files[0];
  if(!file) return;
  try {
    if(file.size>1_100_000) throw new Error('Report is too large.');
    runs=validateImport(JSON.parse(await file.text()));
    select.replaceChildren(new Option('Select imported model',''),...runs.map((r,i)=>new Option(r.model,String(i))));
    select.disabled=false;
    select.value='0';
    showRun();
  } catch(error) {
    imported.textContent='Report not imported: '+error.message+' Existing comparison unchanged.';
  } finally {event.target.value='';}
});


