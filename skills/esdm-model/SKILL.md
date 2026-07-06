---
name: esdm-model
description: >-
  Create a new ESDM (Event-Sourced Domain Modeling) model or update an existing
  one — writing/editing `.esdm.yaml` files (domains, bounded contexts, actors,
  aggregates, events, commands, read models, queries, policies, process
  managers, context mappings) and getting them to lint clean. Use whenever the
  user asks to model, extend, refactor, or fix an ESDM domain model in this repo.
---

# Building & updating ESDM models

ESDM is a **static YAML modeling language** for event-sourced, DDD domains plus
an offline linter. It is *not* a runtime, code generator, or event store — the
tool only validates the internal consistency of the model and renders it
(`view`, `glossary`). Keep that framing: you are producing a documentation /
communication artifact, not executable code.

Background reading bundled with this skill (read as needed, don't re-derive):
[what-is-esdm.md](reference/what-is-esdm.md),
[first-model.md](reference/first-model.md),
[message-flow.md](reference/message-flow.md), and the concept reference
in [esdm-concepts.md](reference/esdm-concepts.md).

## The `esdm` binary — local, not on PATH

This skill drives the `esdm` CLI, but the ESDM suite installs its binary
**locally into your project**, at `.esdm/bin/esdm` (relative to your project
root) — deliberately **not** onto your system `PATH`. Throughout this skill,
`esdm` in a command means **that local binary**; write it as `.esdm/bin/esdm`
(or `.esdm/bin/esdm.exe` on Windows).

**Before running any `esdm` command, make sure the binary exists** — this is
idempotent, so it is safe to run every session:

```bash
# Resolve the bootstrap script that ships next to this SKILL.md (in scripts/).
# It downloads the correct binary for this OS/arch into .esdm/bin/ if missing,
# then prints its path. Skips the download when the binary is already present.
bash "<this-skill-dir>/scripts/bootstrap-esdm.sh"
.esdm/bin/esdm version   # confirm it runs
```

`<this-skill-dir>` is the directory this `SKILL.md` lives in (e.g.
`.claude/skills/esdm-model/`). On native Windows PowerShell, run
`scripts/bootstrap-esdm.ps1` instead. If the user already has a working `esdm`
on their `PATH` and prefers it, you may use that instead — but do not install
onto PATH yourself.

## Workflow

Decide new vs. update, then follow the matching path. Both end with lint + verify
+ regenerate diagrams.

### 0. Interview first (for a new model or a substantial extension)

Use the prewritten interview prompt — do **not** invent your own. Read it and
adopt it as your operating instructions:

- [`reference/esdm-agent-prompt.md`](reference/esdm-agent-prompt.md)

It tells you to: read the schemas in the model directory *before* writing
anything, then interview the user **one question at a time** in the vocabulary
from the schemas (what we're modeling, actors, events, consistency boundaries,
how things are identified) before proposing any YAML. Honor that — don't dump a
full model in one shot when the domain is still ambiguous.

For a small, well-specified change (e.g. "add a `returned` event to the loan
aggregate"), skip the full interview but still read the surrounding YAML and the
schemas first.

### 1. Read the schemas and any existing model

Every model folder has generated schemas under `schemas/` (core,
domain-storytelling, given-when-then). They are the authoritative vocabulary and
field set. Read them (and the local `core/v1.yaml` especially) before writing.
**Never hand-edit `schemas/`** — they are tool-generated (`esdm add-schema` /
`esdm update-schema`, run from *inside* the model folder).

If updating, read the existing `*.esdm.yaml` docs so new documents match the
established naming, scoping, and description style.

### 2. Write the YAML

Conventions (see also [esdm-concepts.md](reference/esdm-concepts.md)):

- Every document: `apiVersion: schema.esdm.io/core/v1`, a `kind`, and a `name`
  that is kebab-case matching `^[a-z][a-z0-9-]*$`.
- Multiple documents per file are separated by `---`. Grouping several kinds in
  one `<context>.esdm.yaml` file is fine (see the first model).
- Every non-domain document carries a `scope` pointing up the tree (`domain`,
  `boundedContext`, and `aggregate` where applicable).
- **Populate `description` on everything**, and `ubiquitousLanguage` on bounded
  contexts. Descriptions feed `esdm glossary` and the business-storyline diagram;
  they are the stakeholder-facing labels, so they earn their keep.
- The idiomatic split: a **command** is the intent (fields the actor supplies); the
  **event** is the recorded fact, often enriched with stamped values (e.g.
  `acquired-at`). Command payload is usually a subset of event payload.

Naming rules the linter enforces (learned empirically — see
[first-model.md](reference/first-model.md)):

- **Events must not start with their aggregate's name.** Rule
  `esdm/modeling/event-name-with-aggregate-prefix`. An event on `book` is
  `acquired`, not `book-acquired` — the scope already supplies "book"; it reads as
  `book.acquired`. (No equivalent rule for commands — `acquire-book` is fine.)
- **Every event should be consumed** by a read model, handler, policy, process
  manager, or DCB — otherwise `esdm/modeling/event-without-consumer` warns.

Use [message-flow.md](reference/message-flow.md) to keep the wiring
correct: `actor → command → aggregate → event → {read-model | policy | process
manager | event-handler}`, policies/process-managers turn events back into
commands, external systems feed events in / receive outbound calls, domain
services are pure helpers called inside a handler (never on the loop).

### 3. Lint

Always lint from your **project root**, never `cd` into the model dir:

```bash
.esdm/bin/esdm lint -d models/<model-dir>
```

A clean model prints **nothing** and exits `0`. Warnings print but still exit `0`
(non-blocking) — resolve them anyway unless the user accepts them. Findings are
file/line/column locations phrased in the model's vocabulary; fix the YAML and
re-lint until clean.

### 4. Verify & render

```bash
.esdm/bin/esdm view     -d models/<model-dir>   # hierarchical summary — sanity-check the shape
.esdm/bin/esdm glossary -d models/<model-dir>   # ubiquitous language as Markdown
```

Check `esdm view` reflects the intended structure (right counts, wiring, scopes).

### 5. Regenerate diagrams

After any model change, regenerate the diagrams so they don't drift. Delegate to
the companion **[esdm-diagrams](../esdm-diagrams/SKILL.md)** skill, which owns the
bundled generator. Its generator lives at `generator/generate.js` **inside the
esdm-diagrams skill directory** (wherever the suite was installed, e.g.
`.claude/skills/esdm-diagrams/generator/`); run it with Node from your project
root, pointing at the absolute path of that `generate.js`:

```bash
node <esdm-diagrams-skill-dir>/generator/generate.js models/<model-dir> \
  -o models/<model-dir>/DIAGRAMS.md
```

### 6. Document findings (if we learned something)

If the change surfaced a new schema/linter behavior or a notable domain-modeling
decision, add a note under your project's `docs/` (or wherever you keep notes), tagged by
provenance: **[TOOL/SCHEMA]** (from the spec/linter), **[DOMAIN]** (domain
reasoning), **[TUTORIAL]** (from the guide).

## Guardrails

- Don't edit files under `schemas/` — regenerate with `esdm add-schema` /
  `esdm update-schema` (run from inside the model folder).
- Don't invent fields not in the core schema; check `schemas/core/v1.yaml` first.
- Don't treat ESDM as runtime/codegen — no execution semantics to implement.
- Run all `esdm` commands from your project root (the current working directory).
