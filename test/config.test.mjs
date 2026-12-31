import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig, ConfigError } from "../src/config.mjs";

function cfgFile(body) {
  const dir = mkdtempSync(join(tmpdir(), "keel-cfg-"));
  const p = join(dir, "keel.yaml");
  writeFileSync(p, body);
  return p;
}

test("loads a full valid config", () => {
  const p = cfgFile(
    `version: 0
name: demo
invariant: "x holds"
model:
  dir: verification
  properties:
    - name: thm
      kind: proved
      claim: "c"
checks:
  - name: tests
    run: npm test
behavior: []`
  );
  const c = loadConfig(p);
  assert.equal(c.name, "demo");
  assert.equal(c.model.dir, "verification");
  assert.equal(c.model.build, "lake build");
  assert.equal(c.model.properties[0].name, "thm");
  assert.equal(c.checks[0].run, "npm test");
});

test("missing name is rejected", () => {
  const p = cfgFile(`invariant: "x"\nchecks:\n  - name: t\n    run: echo`);
  assert.throws(() => loadConfig(p), ConfigError);
});

test("bad property kind is rejected", () => {
  const p = cfgFile(`name: d\nmodel:\n  dir: v\n  properties:\n    - name: t\n      kind: guessed`);
  assert.throws(() => loadConfig(p), /kind must be/);
});

test("config with nothing to run is rejected", () => {
  const p = cfgFile(`name: d\ninvariant: "x"`);
  assert.throws(() => loadConfig(p), /at least one/);
});

test("model is optional (checks-only config is valid)", () => {
  const p = cfgFile(`name: d\nchecks:\n  - name: t\n    run: echo hi`);
  const c = loadConfig(p);
  assert.equal(c.model, null);
  assert.equal(c.checks.length, 1);
});
