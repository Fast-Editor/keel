import { test } from "node:test";
import assert from "node:assert/strict";
import { runLadder } from "../src/run.mjs";
import { renderReport } from "../src/report.mjs";

// A checks-only config run against this repo root — no Lean required.
function baseConfig(overrides = {}) {
  return {
    version: 0,
    name: "unit",
    invariant: "commands run and the verdict reflects them",
    repoRoot: process.cwd(),
    model: null,
    checks: [],
    behavior: [],
    ...overrides,
  };
}

test("all-passing checks => PASS, no obligations", async () => {
  const result = await runLadder(
    baseConfig({ checks: [{ name: "ok", run: "true", optional: false }] })
  );
  assert.equal(result.verdict.pass, true);
  assert.deepEqual(result.verdict.obligations, []);
  const md = renderReport(result);
  assert.match(md, /Verdict: 🟢 PASS/);
  assert.match(md, /R3 — implementation checks/);
});

test("a failing required check => FAIL with an obligation", async () => {
  const result = await runLadder(
    baseConfig({ checks: [{ name: "boom", run: "exit 3", optional: false }] })
  );
  assert.equal(result.verdict.pass, false);
  assert.equal(result.verdict.obligations.length, 1);
  assert.match(renderReport(result), /Verdict: 🔴 FAIL/);
});

test("a failing OPTIONAL check is skipped, not a failure", async () => {
  const result = await runLadder(
    baseConfig({ checks: [{ name: "maybe", run: "exit 1", optional: true }] })
  );
  assert.equal(result.verdict.pass, true);
  assert.equal(result.checks[0].status, "skipped");
});

test("missing model.dir surfaces as an obligation and FAIL", async () => {
  const result = await runLadder(
    baseConfig({
      model: { dir: "does-not-exist-xyz", build: "lake build", properties: [] },
    })
  );
  assert.equal(result.verdict.pass, false);
  assert.match(result.verdict.obligations.join("\n"), /model did not run/);
});
