import test from "node:test";
import assert from "node:assert/strict";
import { grade, cases } from "./grading.mjs";
test("reference scores", () => assert.deepEqual(cases.map(c => grade(c,c.sample).pass), [true,false,true]));
test("labels ignore surrounding space and case", () => {
  assert.ok(grade(cases[0]," PENDING PICKUP ").pass);
  assert.equal(grade(cases[0],"pending pickup soon").pass,false);
});
test("words must be complete tokens", () => {
  assert.equal(grade(cases[1],"pencil ruler").pass,false);
  assert.ok(grade(cases[1],"Ruler, pen!").pass);
});
test("JSON distinguishes strings, null, invalid syntax and numbers", () => {
  for (const value of ['{"count":"3"}',"null","three",""]) assert.equal(grade(cases[2],value).pass,false);
  assert.ok(grade(cases[2],'{"count":3,"unit":"tickets"}').pass);
});
