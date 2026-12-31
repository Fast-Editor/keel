import { test } from "node:test";
import assert from "node:assert/strict";
import { axiomsFor } from "../src/steps/model.mjs";

const out = [
  "info: ExpiryContract.lean:78:0: 'AgentCast.fixed_safe' depends on axioms: [propext]",
  "info: ExpiryContract.lean:79:0: 'AgentCast.expiry_can_leak' does not depend on any axioms",
  "info: Foo.lean:10:0: 'Ns.multi' depends on axioms: [propext, Classical.choice, Quot.sound]",
].join("\n");

test("reads a single-axiom property", () => {
  assert.deepEqual(axiomsFor("fixed_safe", out), { found: true, axioms: ["propext"] });
});

test("reads a no-axiom property", () => {
  assert.deepEqual(axiomsFor("expiry_can_leak", out), { found: true, axioms: [] });
});

test("reads a multi-axiom property", () => {
  assert.deepEqual(axiomsFor("multi", out), {
    found: true,
    axioms: ["propext", "Classical.choice", "Quot.sound"],
  });
});

test("missing property reports not found", () => {
  assert.deepEqual(axiomsFor("nope", out), { found: false });
});

test("does not match a different property that is a superstring", () => {
  // 'fixed_safe' must not accidentally match when we query 'safe'
  assert.deepEqual(axiomsFor("safe", out), { found: false });
});
