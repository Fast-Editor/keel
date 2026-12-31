# The method behind Keel

## The question

> *What could this code change break, and what can we prove still holds?*

A good answer separates three things that are usually mashed together:

1. **Reproduced regressions** — it broke, here's the trace. (R0)
2. **Observed behavior** — on the inputs we tried, it does X. (R1)
3. **Proved properties** — across *all* states of a model, X holds. (R2)
   and whether the **implementation** was checked against them. (R3)

...and a fourth, which honesty requires: **unresolved obligations** — what none
of the above actually settled.

## Why not "model every function in Lean"?

The intuitive plan — model every function in the codebase in Lean, prove each
correct, then prove PRs don't break anything — is the wrong mechanism, for three
reasons:

1. **Modeling ≠ bug-finding.** Transcribing a function into Lean doesn't find its
   bugs. What finds bugs is *stating the invariant the function must satisfy* and
   discovering the code can violate it. The specification is the asset, not the
   transcription.
2. **It doesn't scale and it goes stale.** Full functional modeling of a real
   system is person-years, and every commit invalidates part of it. You'd spend
   forever proving things nobody doubted.
3. **Even done perfectly it misses bugs** — the ones in the gap between your model
   and the running system (serialization, clocks, concurrency, config, the parts
   you abstracted away).

## The right model: coverage ⟂ assurance

Keel splits the job along two axes:

- **Coverage** (how much of the system you watch) comes cheaply and broadly from
  **behavioral diffing** (R0/R1) and **oracle checks** (R3) — black-box, mostly
  language-agnostic, applicable to the whole repo.
- **Assurance** (how strongly you know something) comes from **proofs** (R2) —
  expensive, narrow, reserved for the handful of *"always / across-all-orderings"*
  invariants that are worth it.

> **Model contracts, not code.** Prove the few cross-cutting safety properties a
> system must never violate; check everything else by running it.

A typical system has a small number of "crown-jewel" invariants — *once a delete
is acknowledged, searches never return that document*; *an expired share link is
never viewable*; *a redaction never leaks*. Those are what you lift into a Lean
model and prove. The other 10,000 functions are covered by tests and diffs.

## How a PR changes the picture

Keel is built to be run on a revision, so a PR can:

- **invalidate a proof** — the model no longer builds, or a property's trust base
  grows (new axioms appear) → R2 regresses;
- **change an assumption** — the abstraction the model relied on no longer matches
  the code → an obligation;
- **revise a contract** — the invariant itself changed; the property is restated,
  and the diff in the `#print axioms` trust base is the audit trail.

The report makes each of these visible instead of letting a green test suite imply
more than it proved.

## Engine + adapter + canonical artifacts

To stay generic across repos, Keel is a fixed **engine** plus a thin per-repo
**adapter** (`keel.yaml`) that names: the invariant, the Lean model and its
properties, the implementation checks, and any behavioral commands. The engine
meets every repo at the same place — a markdown evidence ladder with provenance
`(revision · property · trust-base)` — so the same reviewer format works whether
the code under it is Rust, TypeScript, or anything that can run a test and emit a
Lean build.
