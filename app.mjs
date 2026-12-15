import { cases, grade } from "./grading.mjs";
const inputs = [];
const outputs = [];
function update() {
  let passed = 0;
  cases.forEach((item, index) => {
    const result = grade(item, inputs[index].value);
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
  input.setAttribute("aria-label", item.rule + " candidate response");
  input.addEventListener("input", update);
  inputs[index] = input;
  outputs[index] = card.querySelector("output");
  document.querySelector("#cases").append(card);
}
document.querySelector("#reset").onclick = () => {
  cases.forEach((item,i) => { inputs[i].value = item.sample; });
  update();
};
update();
