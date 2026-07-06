---
name: esdm-diagrams
description: >-
  (Re)generate Mermaid diagrams for an ESDM model — the technical flow, business
  storyline, context-map, and data-model (ER) views — using this skill's
  bundled `generator/` and writing them to the model's `DIAGRAMS.md`.
  Use whenever the user asks to create, regenerate, refresh, or update
  diagrams/visualizations for an ESDM model, or after a model change that could
  make existing diagrams stale.
---

# Generating diagrams for an ESDM model

The ESDM CLI (v0.12.0) has **no diagram or machine-readable export** — only
`view` (a text tree) and `glossary` (Markdown). This repo fills that gap with a
deterministic generator that parses the `*.esdm.yaml` files directly and emits
Mermaid.

Tool: [`generator/`](generator/) — bundled alongside this skill (Node +
`js-yaml`, vendored). Background: [`generator/README.md`](generator/README.md).

## The four views

| View | Audience | Shows |
|---|---|---|
| `technical` | developer | Full message flow `Actor → Command → Aggregate → Event → Read Model → Query`, plus policies / process-managers / event-handlers / external systems, grouped into a subgraph per bounded context. |
| `business` | stakeholder | Plain-language causal loop built from `description` fields (jargon stripped): someone does something → a fact becomes true → what people can now see. |
| `context` | architect | Domains, subdomains, bounded contexts, actors, external systems, and context-mappings. |
| `data` | developer | Entity-relationship model of the persisted state: aggregates, entities and value-objects as typed tables, with references (`<base>-id` fields, resolved at any nesting depth) and embeddings (nested value-objects) as edges. A bridge to a non-event-sourced implementation. |

The **business** view is only as good as the model's `description` fields — if it
reads poorly, the fix is richer descriptions in the `.esdm.yaml`, not editing the
diagram.

The **data** view's edges are inferred heuristically (see the generator README);
if a reference is missing, it's usually because the `<base>-id` field name didn't
resolve to a single entity — a modeling-clarity signal worth heeding, not a bug to
patch in the diagram.

## Workflow

### 1. Install dependencies (first use only)

The generator has a single runtime dependency (`js-yaml`), declared in
`generator/package.json`. `node_modules/` is **not** shipped, so on first use
install it once — **skip if `generator/node_modules/` already exists**. Run it
against the `generator/` folder inside this skill's own directory:

```bash
(cd <this-skill-dir>/generator && npm install)
```

`<this-skill-dir>` is where this `SKILL.md` lives (e.g.
`.claude/skills/esdm-diagrams/`).

### 2. Generate

Run from your **project root** (so the `models/<model-dir>` path resolves), but
point Node at the generator **inside this skill's own directory**. This skill was
installed somewhere like `.claude/skills/esdm-diagrams/`, and `generator/` sits
next to this `SKILL.md`; use that absolute path. Write to the model's
`DIAGRAMS.md` (the committed artifact):

```bash
node <this-skill-dir>/generator/generate.js models/<model-dir> \
  -o models/<model-dir>/DIAGRAMS.md
```

Options:

| Flag | Meaning |
|---|---|
| `<model-dir>` | Directory containing `*.esdm.yaml` files (`schemas/` is skipped automatically). |
| `-o`, `--out <file>` | Write Markdown to a file. Omit to print to stdout (useful to preview a single view). |
| `--only <list>` | Comma-separated subset of `technical`, `business`, `context`, `data`. |

Examples:

```bash
# Preview just the technical + data-model views on stdout
node <this-skill-dir>/generator/generate.js models/my-model --only technical,data

# Regenerate the committed file for a model
node <this-skill-dir>/generator/generate.js models/my-model -o models/my-model/DIAGRAMS.md
```

### 3. Verify

- The generator writes `Wrote <file>` to stderr on success.
- Output is **deterministic** — same model in → byte-identical bytes out. So a
  regeneration with no model change should produce an empty `git diff`; a
  non-empty diff means the model actually changed.
- If you edited the model, sanity-check the technical view catches the change
  (e.g. a new event appears, a projection is wired up).

## Guardrails

- **`DIAGRAMS.md` is generated, not authored** — never hand-edit it; regenerate
  instead. If a diagram is wrong, fix the model YAML or the generator, not the
  output.
- Point the generator at a **model directory**, not a single file; it reads all
  `*.esdm.yaml` in the dir and skips `schemas/`.
- Regenerate diagrams as part of the model-change review loop (the
  **esdm-model** skill calls this as its final step) so committed diagrams never
  drift from the model.
- Run from your project root (the current working directory).
