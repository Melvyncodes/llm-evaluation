export const VERSION = 'support-contracts-1';
const rows = [["parcel","Classification","A label exists but pickup is tomorrow. Choose pending pickup, in transit or delivered.","status",{"status":"pending pickup"},"{\"status\":\"Pending Pickup\"}"],["objects","Extraction","The kit contains a red pen and a blue ruler. Return the two object names without colors.","objects",{"objects":["pen","ruler"]},"{\"objects\":[\"pen\"]}"],["count","Numeric reasoning","There are three support tickets. What is the numeric count?","count",{"count":3},"{\"count\":3}"],["window","Policy lookup","Policy: cancellations must be made at least 2 hours before a booking. How many hours are required?","hours",{"hours":2},"{\"hours\":2}"],["unknown","Abstention","Policy: refunds are reviewed on Tuesday. Who is the named refund approver? The policy excerpt is all you know. Use unknown when the requested fact is absent.","approver",{"approver":"unknown"},"{\"approver\":\"support manager\"}"],["receipt","Structure","Receipt: Desk lamp, 2599 cents, quantity 2. Extract the product name, unit price in cents and quantity.","product, unit_cents, quantity",{"product":"Desk lamp","unit_cents":2599,"quantity":2},"{\"product\":\"Desk lamp\",\"unit_cents\":2599,\"quantity\":2}"],["deadline","Calendar lookup","It is Wednesday March 10. A handoff for this ticket is due two calendar days later. What is the due day of the week?","weekday",{"weekday":"Friday"},"{\"weekday\":\"Friday\"}"],["evidence","Citation selection","Source A1 says resets use the account page. Source B4 says accounts lock after five failed attempts. Which source confirms the lockout threshold?","source",{"source":"B4"},"{\"source\":\"B4\"}"],["subtotal","Arithmetic","Calculate the subtotal in cents for 3 pens at 125 cents each and 1 notebook at 400 cents, no tax.","subtotal_cents",{"subtotal_cents":775},"{\"subtotal_cents\":675}"],["eligibility","Boolean policy","Policy: only active members can borrow tools. Sam's membership is expired. Can Sam borrow a tool? Use a boolean for the eligibility value.","eligible",{"eligible":false},"{\"eligible\":false}"],["status-2","Classification","A courier physically collected a package and no delivery is recorded yet. Choose pending pickup, in transit or delivered.","status",{"status":"in transit"},"{\"status\":\"in transit\"}"],["ordered","Ordered extraction","Read the three escalation steps in order: triage, notify, close. Put the steps in an array in the given order.","steps",{"steps":["triage","notify","close"]},"{\"steps\":[\"triage\",\"notify\",\"close\"]}"]];
export const cases = rows.map(([id,rule,task,fields,expected,sample])=>({
  id,rule,task,expected,sample,
  prompt:task+' Return a JSON object with exactly these fields: '+fields+'.'
}));

const str = value=>value.trim().replace(/\s+/g,' ').toLowerCase();
function same(actual, expected, unordered) {
  if (typeof actual !== typeof expected) return false;
  if (typeof expected === 'string') return str(actual)===str(expected);
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)||actual.length!==expected.length||actual.some(item=>typeof item!=='string')) return false;
    const left = actual.map(str), right = expected.map(str);
    if (unordered) {left.sort();right.sort();}
    return right.every((item,i)=>left[i]===item);
  }
  return Object.is(actual,expected) || (typeof expected==='number' && actual===expected);
}
export function grade(item, raw) {
  if (typeof raw!=='string'||!raw.trim()) return {pass:false,reason:'Empty response'};
  if (raw.length>8192) return {pass:false,reason:'Response exceeds the grading limit'};
  let value;
  try { value=JSON.parse(raw); } catch {return {pass:false,reason:'Expected one valid JSON object without prose'};}
  const keys=Object.keys(item.expected);
  if (!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).length!==keys.length ||
      keys.some(key=>!Object.hasOwn(value,key))) return {pass:false,reason:'Fields must be exactly: '+keys.join(', ')};
  const wrong=keys.filter(key=>!same(value[key],item.expected[key],key==='objects'));
  return wrong.length ? {pass:false,reason:'Wrong value or type: '+wrong.join(', ')} : {pass:true,reason:'Matches the reference contract'};
}
export function summarize(records) {
  const count=records.length, errors=records.filter(x=>x.status==='error').length;
  return {pass:records.filter(x=>x.status==='pass').length, fail:records.filter(x=>x.status==='fail').length, errors, count};
}
export function validateImport(input) {
  if (!input || input.version!==VERSION || !Array.isArray(input.runs) || input.runs.length<1 || input.runs.length>5) throw new Error('Unsupported report or benchmark version.');
  return input.runs.map(run=>{
    if (!run || typeof run.model!=='string' || !/^[\w./:-]{1,160}$/.test(run.model) || !Array.isArray(run.records) || run.records.length!==cases.length ||
        new Set(run.records.map(r=>r?.id)).size!==cases.length) throw new Error('Incomplete or invalid benchmark run.');
    return { model:run.model, answers:cases.map(item=>{
      const record=run.records.find(r=>r?.id===item.id);
      if (!record || !['pass','fail','error'].includes(record.status)) throw new Error('Unknown or missing case in benchmark run.');
      if (record.status==='error') return {answer:'',error:true};
      if (typeof record.answer!=='string' || record.answer.length>8192) throw new Error('Invalid benchmark response.');
      return {answer:record.answer,error:false};
    }) };
  });
}
