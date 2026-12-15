export const cases = [
  { prompt: "Return only the parcel status: its label exists, but pickup is tomorrow.", rule: "Exact label", expected: "pending pickup", sample: "Pending pickup" },
  { prompt: "Name both objects in the kit: a red pen and a blue ruler.", rule: "Required words", expected: "pen ruler", sample: "The kit holds a pen." },
  { prompt: 'Return a JSON object with numeric count 3 for three tickets.', rule: "JSON field", expected: '{"count":3}', sample: '{"count":3}' }
];

const normalize = text => text.trim().toLowerCase();
export function grade(item, answer) {
  if (!answer.trim()) return { pass: false, reason: "Empty response" };
  if (item.rule === "Exact label") {
    const pass = normalize(answer) === normalize(item.expected);
    return { pass, reason: pass ? "Label matches" : "Expected “" + item.expected + "”" };
  }
  if (item.rule === "Required words") {
    const words = new Set(normalize(answer).match(/[a-z0-9]+/g));
    const missing = item.expected.split(" ").filter(word => !words.has(word));
    return { pass: !missing.length, reason: missing.length ? "Missing " + missing.join(", ") : "All words present" };
  }
  if (item.rule !== "JSON field") throw new Error("Unknown grading rule");
  try {
    const value = JSON.parse(answer);
    const pass = value?.count === 3;
    return { pass, reason: pass ? "Numeric count matches" : "Expected numeric count of 3" };
  } catch {
    return { pass: false, reason: "Invalid JSON" };
  }
}
