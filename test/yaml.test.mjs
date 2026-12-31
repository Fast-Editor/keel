import { test } from "node:test";
import assert from "node:assert/strict";
import { parseYaml } from "../src/yaml.mjs";

test("scalars: string, int, float, bool, null", () => {
  const y = parseYaml(`a: hello\nb: 42\nc: 3.5\nd: true\ne: false\nf: null\ng:`);
  assert.deepEqual(y, { a: "hello", b: 42, c: 3.5, d: true, e: false, f: null, g: null });
});

test("quoted strings keep spaces, colons, and #", () => {
  const y = parseYaml(`a: "x: y # z"\nb: 'it''s fine'`);
  assert.equal(y.a, "x: y # z");
  assert.equal(y.b, "it's fine");
});

test("comments are stripped outside quotes", () => {
  const y = parseYaml(`# top\na: 1 # trailing\nb: "k#v"`);
  assert.deepEqual(y, { a: 1, b: "k#v" });
});

test("nested maps by indentation", () => {
  const y = parseYaml(`model:\n  dir: verification\n  build: lake build`);
  assert.deepEqual(y, { model: { dir: "verification", build: "lake build" } });
});

test("sequence of mappings", () => {
  const y = parseYaml(
    `checks:\n  - name: t\n    run: npm test\n  - name: tc\n    run: tsc\n    optional: true`
  );
  assert.deepEqual(y.checks, [
    { name: "t", run: "npm test" },
    { name: "tc", run: "tsc", optional: true },
  ]);
});

test("sequence of scalars", () => {
  const y = parseYaml(`xs:\n  - a\n  - b\n  - 3`);
  assert.deepEqual(y.xs, ["a", "b", 3]);
});

test("empty flow collections", () => {
  assert.deepEqual(parseYaml(`behavior: []\nextra: {}`), { behavior: [], extra: {} });
});

test("deeply nested: map > list > map with value containing >=", () => {
  const y = parseYaml(
    `model:\n  properties:\n    - name: fixed_safe\n      claim: "now >= e"\n`
  );
  assert.deepEqual(y.model.properties, [{ name: "fixed_safe", claim: "now >= e" }]);
});

test("tabs are rejected", () => {
  assert.throws(() => parseYaml("a:\n\tb: 1"), /tab/);
});

test("bad mapping line throws", () => {
  assert.throws(() => parseYaml("a: 1\nnonsense line"), /expected 'key: value'/);
});
