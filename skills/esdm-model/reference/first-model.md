> Source: based on <https://www.esdm.io/getting-started/your-first-model-with-ai/>. © the native web GmbH, MIT License; see [LICENSE-esdm.md](LICENSE-esdm.md).

# First Model — City Library, Cataloging Side

> A worked example (from the bundle authors' own sandbox) kept as background
> reading. File paths below refer to that original repo, not your project.

Our first hands-on ESDM model, built following the guide
[Your First Model with AI](https://www.esdm.io/getting-started/your-first-model-with-ai/)
with the interview prompt in [`esdm-agent-prompt.md`](esdm-agent-prompt.md).

- **Model file:** `models/first-model/cataloging.esdm.yaml`
- **Domain:** a city library, **cataloging side only** — acquiring books and
  listing them. Lending, membership, copies, etc. are out of scope.
- **Status:** lints clean (`exit 0`, no warnings).

Findings are tagged by provenance: **[TOOL/SCHEMA]** = intrinsic to the ESDM
spec/linter, **[DOMAIN]** = our domain reasoning, **[TUTORIAL]** = seeded by the
guide.

## What the model contains

Deliberately the minimal "first model" shape — one of each kind:

| Kind | Name | Notes |
|---|---|---|
| `domain` | `library` | Carries no kind-specific fields; everything scopes back to it by name. |
| `bounded-context` | `cataloging` | Has a `ubiquitousLanguage` (book, acquisition, catalog). |
| `actor` | `librarian` | `type: human`; acquires books and browses the catalog. |
| `aggregate` | `book` | Identified by `isbn` from its own state. |
| `event` | `acquired` | Owned by `book`; reads as *book acquired*. |
| `command` | `acquire-book` | On `book`; publishes `acquired`; issued by `librarian`. |
| `read-model` | `book-catalog` | Projects `acquired`; `paradigm: tabular`. |
| `query` | `list-books` | Over `book-catalog`; sorted by title; run by `librarian`. |

`esdm view` renders it as:

```
domain library  1 bc
└─ bounded-context cataloging  1 agg · 1 rm · 1 qry · 1 act
   ├─ aggregate book  1 cmd · 1 evt
   │  ├─ command acquire-book  → acquired · by librarian
   │  └─ event acquired  ← acquire-book
   ├─ read-model book-catalog  ← 1 evt
   ├─ query list-books  → book-catalog · by librarian
   └─ actor librarian (human)
```

## Key learnings

### [TOOL/SCHEMA] Events must not repeat their aggregate's name

The linter rule **`esdm/modeling/event-name-with-aggregate-prefix`** warns when an
event name *starts with* its aggregate's name:

> event name "book-acquired" redundantly starts with its aggregate's name
> "book"; the aggregate scope already conveys that context

So an event owned by the `book` aggregate should be named `acquired`, not
`book-acquired` — the scope already supplies the "book" part, and the event reads
as *book.acquired*. We renamed `book-acquired` → `acquired` to follow this.

### [TOOL/SCHEMA] The rule is events-only — commands are naming-free here

We probed this empirically: a command named `book-acquire` (i.e. *starting* with
the aggregate name — exactly the pattern that trips the event rule) produced **no
warning**. There is no `command-name-with-aggregate-prefix` counterpart.

The asymmetry is intentional:

- **Events** are past-tense facts owned by exactly one aggregate, so leading with
  the aggregate noun is genuine repetition (`book` + `book-acquired`).
- **Commands** are imperative intents; leading with the verb (`acquire-book`) is
  natural and not policed by the linter.

So the two conventions genuinely differ, and we keep `acquire-book` as the command
name while the event is just `acquired`.

### [TOOL/SCHEMA] `event-without-consumer` warning

During the probe, an event with no read-model / handler / DCB consuming it warns
with **`esdm/modeling/event-without-consumer`**. In the real model, `acquired` is
projected by `book-catalog`, so this does not fire. Good signal that ESDM expects
every event to be *used* somewhere.

### [DOMAIN] ISBN as the aggregate identity

The `book` aggregate is `identifiedBy: { source: state, field: isbn }`. A book here
is an **edition/manifestation** (what an ISBN identifies), not a physical copy. The
ISBN is an externally-assigned, globally-unique business identifier, so there's no
need for a `generated` (uuid/ulid) identity. The `ubiquitousLanguage` records this
by listing `copy` under `avoid` for the term `book`.

### [DOMAIN] Command payload ⊂ event payload

The `acquire-book` command carries `isbn`, `title`, `author` — the facts the
librarian supplies. The `acquired` event additionally carries `acquired-at`, the
moment the book entered the collection, which is **stamped at acquisition** rather
than typed by the librarian. This is the idiomatic event-sourcing split: the
command is the intent, the event is the recorded fact (often enriched).

### [TOOL/SCHEMA] `ubiquitousLanguage` drives `esdm glossary`

Terms defined under `bounded-context.ubiquitousLanguage` are extracted verbatim by
`esdm glossary` as Markdown, including the `avoid` note:

```
### book
A specific edition of a work, identified by its ISBN — …
_Avoid the term "copy"._ A copy is a single physical item …
```

Worth populating even on small models — it's free documentation output.

### [TOOL/SCHEMA] Clean lint = silence

`esdm lint -d models/first-model` prints **nothing** and exits `0` on a clean model.
Warnings are printed but still exit `0` (non-blocking); there was no hard error in
this exercise.

## Commands used

```bash
esdm lint     -d models/first-model   # clean = no output, exit 0
esdm view     -d models/first-model   # hierarchical summary
esdm glossary -d models/first-model   # ubiquitous language as Markdown
```
