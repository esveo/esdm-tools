# esdm-diagrams

Deterministically generate **Mermaid** diagrams from an ESDM model.

The ESDM CLI (v0.12.0) renders a text tree (`esdm view`) and a glossary
(`esdm glossary`), but has **no diagram or machine-readable export**. This tool
fills that gap: it parses the `*.esdm.yaml` files directly and emits Mermaid, so
you can eyeball a model — and share a non-technical view with stakeholders —
without reading YAML.

## Why

- **Validate a model without reading YAML.** The *technical flow* view lays out
  the event-sourced slice (Actor → Command → Aggregate → Event → Read Model →
  Query) so mistakes are visible at a glance.
- **Validate with a business client.** The *business storyline* view is a
  plain-language causal loop built from the model's `description` fields, with
  ESDM jargon removed.
- **See the landscape.** The *context map* view shows bounded contexts (grouped
  by subdomain), actors, external systems, and context-mappings.
- **Bridge to implementation.** The *data model (ER)* view renders the persisted
  state — aggregates, entities and value-objects as tables with typed fields and
  inferred relationships — the shape a (not necessarily event-sourced) database
  would take.

Mermaid renders natively in GitHub, VS Code, and most Markdown viewers, and is
plain text — so diagrams live next to the model and diff cleanly in git.

## Setup

One dependency (`js-yaml`). `node_modules/` is not shipped, so install once in
this directory (skip if it already exists):

```bash
npm install
```

## Usage

```bash
# Print all three views as Markdown to stdout
node generate.js ../../models/first-model

# Write to a file
node generate.js ../../models/first-model -o ../../models/first-model/DIAGRAMS.md

# Only some views
node generate.js ../../models/first-model --only technical,data
```

| Flag | Meaning |
|---|---|
| `<model-dir>` | Directory containing `*.esdm.yaml` files. `schemas/` is skipped. |
| `-o`, `--out <file>` | Write Markdown to a file (default: stdout). |
| `--only <list>` | Comma-separated subset of `technical`, `business`, `context`, `data`. |

## The four views

| View | Audience | Shows |
|---|---|---|
| `technical` | developer | Full message flow, grouped into a subgraph per bounded context. Includes policies, process-managers, event-handlers, external systems. |
| `business` | stakeholder | Causal storyline (someone does something → a fact becomes true → what people can now see), labeled from descriptions. |
| `context` | architect | Domains, subdomains, bounded contexts, actors, external systems, and context-mappings. |
| `data` | developer | Entity-relationship model of the persisted state: aggregates, entities and value-objects as typed tables, with references (`<base>-id` fields) and embeddings (nested value-objects) as relationships. |

### How the `data` view infers relationships

The ER view is derived from a static model, so its edges are best-effort:

- **Reference (many-to-one).** A field named `<base>-id` (at any nesting depth,
  so snapshot links inside aggregate state count) is drawn as a reference when
  `<base>` resolves to exactly one entity — by exact name or a `-<base>` suffix
  (`event-id` → `staffing-event`, `template-id` → `offer-template`). Ambiguous or
  unresolved bases produce no edge rather than a wrong one.
- **Embedding (one-to-zero-or-one).** A value-object whose full field set appears
  as a nested object inside an entity is drawn as an embedding (e.g. an offer's
  `document` field carrying every `rendered-document` field).
- **Keys.** The identifier (`identifiedBy`, or an `id` field) is marked `PK`;
  resolvable top-level `<base>-id` fields are marked `FK`.

Read models and queries are excluded — they are projections of these tables.

## Design notes

- **Deterministic.** Files are read in sorted order; every collection is sorted
  by name before emission. The same model produces byte-identical output. No
  timestamps or randomness.
- **Derived, never authored.** `DIAGRAMS.md` is generated output — regenerate it
  rather than editing by hand.
- **Model-agnostic.** Works on any ESDM model directory, single- or multi-BC.
- **Validated.** Output is checked against Mermaid's own parser; it uses only
  standard Mermaid constructs.

## Layout

```
tools/esdm-diagrams/
  generate.js        # CLI entry: parse args, load model, emit Markdown
  lib/
    model.js         # read + index *.esdm.yaml (the only YAML-parsing code)
    mermaid.js       # shared id/escaping/label helpers
    technical.js     # technical flow view
    business.js      # business storyline view
    context.js       # context map view
    data-model.js    # data model (ER) view
  package.json
```
