# Event Storming — Cataloging (Session 01)

> **Reference example — bundled with the skill.** A worked storming session on a
> city-library cataloging domain, doubling as the skeleton every session document
> follows. A real session lives in the model folder (`<model-dir>/storming/`), not
> here. Sections marked *(fixed)* are structural; their order never changes.
> Sections marked *(frozen)* are written once and then treated as history.

## Session metadata *(fixed)*

| | |
|---|---|
| **Model** | `<model-dir>` (this example: a `library` domain, bounded context `cataloging`) |
| **Session** | 01 |
| **Derived from** | — (fresh wall) |
| **Level reached** | Design-level slice (one aggregate, one happy path + exceptions surfaced) |
| **Status** | Harvested to model · open hotspots parked |
| **Traversal residue** | the model's `MODEL-PROGRESS.md` (the shared process spine) |

*Lineage lives here, not in a diagram comment. A follow-on session that builds on
this wall sets `Derived from: 01` and carries forward the open hotspots below.*

## How to read this document *(fixed)*

Three things live here, each with a different job — do not confuse them:

1. **The story beats** *(frozen)* — emoji snapshots of the wall as it grew,
   phase by phase. Each is a *photo*: once written it is never edited. They show
   *how* we got here, and they read fine for a non-technical stakeholder.
2. **The living wall** *(fixed, single source of truth)* — one Mermaid diagram
   holding the *current* converged state. This is what harvest reads. If a beat
   and the living wall disagree, the living wall wins.
3. **The prose** — hotspot discussion, compromises, and the harvest ledger. This
   is the per-sticky metadata a bare diagram can't carry.

---

## Legend *(fixed, progressive)*

Almost the whole grammar is business-explainable and co-created with the
stakeholder — the axis is not "business vs technical" but *how the sticky arrives*.
The stakeholder opens with **🟧 events** and **🟥 hotspots** (spontaneous); the rest
is **elicited** by a facilitator question and phrased as a business rule, never the
DDD term. The one genuinely technical piece is **⬜ the aggregate** (derived).

| Colour | Element | Plain meaning (what the stakeholder hears) | Arrives |
|---|---|---|---|
| 🟧 Orange | Domain event | "something that happened — said as *X happened*" | **Spontaneous** |
| 🟥 Red | Hotspot | "a question, risk, conflict, or unknown" | **Spontaneous** |
| 🟦 Blue | Command | "the thing someone decides to do that makes the event true" | Elicited |
| 🟪 Lilac | Policy | "whenever X happens, then Y should follow" (a rule) | Elicited |
| 🟨 Yellow | Actor / role | "whose job is this — who decides to do it?" | Elicited |
| 🟩 Green | Read model / view | "a screen or report you'd look at to decide" | Elicited |
| 🩷 Pink | External system | "a system you rely on but don't control" | Elicited |
| ⬜ White | Aggregate | the consistency boundary; derived from a rule the stakeholder states | Derived (reveal-on-request) |

**Status overlays** (on the living wall) — status rides on the **border**, so the
fill + emoji (type) and the label stay full-contrast on any theme:

- **Thin muted-gray border** — *harvested*: already written into the ESDM model
  (the settled baseline; a seeded wall is mostly this).
- **Bold white dashed border** — *proposed* (agent-seeded, not yet confirmed). A
  guess on purpose: a wrong one earns a "no, that never happens," which is itself
  a fact.
- **Bold white solid border** — *confirmed* by the stakeholder this session, ready
  to harvest.
- ~~Struck~~ **+ red border** — *rejected*: kept on the wall, because "X never
  happens" is a recorded domain fact, not nothing.

*(Earlier walls faded harvested nodes with `opacity`; that dropped the black label
text to near-zero contrast on dark themes, so status moved to the border instead.)*

**`⚙ maintenance` chip** (gray, dashed) — a single node standing in for a reference
entity's routine create/update/delete, kept *off* the flow wall so CRUD noise does
not bury the pivotal events; its structure lives in the data-model (ER) view. See
*CRUD & structural events* in the skill for when a mutation graduates to a real
event instead.

**Edges:**

- `A ──▶ B` **solid arrow** = a flow that really happens (temporal/causal).
  *These* harvest into model wiring (command → event → read model).
- `A ┈┈ B` **dashed line** = proximity / uncertainty ("these two might be the
  same thing", "this hotspot belongs to that cluster"). Workshop scaffolding —
  harvest **ignores** these.

---

## Story beats *(frozen)*

### Step 1 — Chaotic exploration
*Stakeholder throws events at the wall in any order. Events only.*

```
🟧 Book Acquired    🟧 Book Catalogued    🟧 ISBN Verified
🟧 Duplicate Detected    🟧 Book Rejected    🟧 Book Made Searchable
```

### Step 2 — Enforce the timeline
*Order them left-to-right by when they happen. Exceptions branch off.*

```
🟧 Book Acquired ─▶ 🟧 ISBN Verified ─▶ 🟧 Book Catalogued ─▶ 🟧 Book Made Searchable
                          │
                          └─(sometimes)─▶ 🟧 Duplicate Detected ─▶ 🟧 Book Rejected
```

### Step 3 — Add commands and actors
*What causes each event, and who triggers it? (Agent proposes; stakeholder confirms in their own words.)*

```
🟨 Librarian
   └─🟦 Acquire Book ──▶ 🟧 Book Acquired

🟨 Acquisitions Clerk  (proposed — or is this just the Librarian?)
   └─🟦 Catalogue Book ──▶ 🟧 Book Catalogued
```

### Step 4 — Add external systems and policies
*Verification calls a third party; cataloging should follow acquisition automatically.*

```
🟪 whenever a book is Acquired, verify its ISBN
   └─🟦 Verify ISBN ──▶ 🩷 ISBN Registry API ──▶ 🟧 ISBN Verified

🟪 whenever an ISBN is Verified, catalogue the book
```

### Step 5 — Add read models and hotspots
*What does the Librarian look at to decide? Where are the open questions?*

```
🟩 Pending Acquisitions List   (Librarian reads this before cataloguing)
🟩 Book Catalog                (the browsable listing of what's held)

🟥 What if the ISBN Registry is down?
🟥 Who resolves a Duplicate — clerk or librarian?
🟥 Is "Catalogued" a separate step from "Acquired", or the same moment?
```

### Step 6 — Draw the aggregate boundary
*Group the commands/events that must stay transactionally consistent.*

```
┌─ ⬜ Book (cataloging aggregate) ──────────────┐
│  🟦 Acquire Book   ─▶ 🟧 Book Acquired         │
└───────────────────────────────────────────────┘
```

---

## The living wall *(fixed — single source of truth)*

Current converged state. Gray-bordered nodes are already in the model; bold white
dashed-bordered nodes are proposed and awaiting confirmation; dashed edges are
proximity, not flow.

```mermaid
flowchart LR
  %% ── palette (ES grammar) ──
  classDef event     fill:#ffb84d,stroke:#c77700,color:#000
  classDef command   fill:#4da6ff,stroke:#0059b3,color:#000
  classDef actor     fill:#ffe066,stroke:#bfa300,color:#000
  classDef policy    fill:#c9a3ff,stroke:#7a3fd1,color:#000
  classDef readmodel fill:#7dd56f,stroke:#2e8b2e,color:#000
  classDef external  fill:#ff9ec7,stroke:#c74f8b,color:#000
  classDef hotspot   fill:#ff6b6b,stroke:#b30000,color:#fff
  classDef aggregate fill:#ffffff,stroke:#333,color:#000
  classDef maintenance fill:#cfcfcf,stroke:#8a8a8a,color:#000,stroke-dasharray:3 3
  %% ── status overlays (border = status; fill + emoji = type, always full-contrast) ──
  classDef harvested stroke:#9a9a9a,stroke-width:1px
  classDef proposed  stroke:#ffffff,stroke-width:3.5px,stroke-dasharray:7 4
  classDef confirmed stroke:#ffffff,stroke-width:3.5px
  classDef rejected  stroke:#b30000,stroke-width:2px

  ACT_LIB["🟨 Librarian"]:::actor
  RM_CAT["🟩 Book Catalog"]:::readmodel

  subgraph AGG["⬜ Book — cataloging aggregate"]
    CMD_ACQ["🟦 Acquire Book"]:::command
    EV_ACQ["🟧 Book Acquired"]:::event
  end

  ACT_LIB --> CMD_ACQ --> EV_ACQ --> RM_CAT
  ACT_LIB --> RM_CAT

  %% ── proposed extension (agent-seeded, unconfirmed) ──
  ACT_CLERK["🟨 Acquisitions Clerk"]:::actor
  POL_VER["🟪 whenever a book is acquired, verify its ISBN"]:::policy
  CMD_VER["🟦 Verify ISBN"]:::command
  EXT_ISBN["🩷 ISBN Registry API"]:::external
  EV_VER["🟧 ISBN Verified"]:::event
  EV_DUP["🟧 Duplicate Detected"]:::event
  CMD_REJ["🟦 Reject Book"]:::command
  EV_REJ["🟧 Book Rejected"]:::event
  EV_CAT["🟧 Book Catalogued"]:::event
  RM_PEND["🟩 Pending Acquisitions List"]:::readmodel

  EV_ACQ --> POL_VER --> CMD_VER --> EXT_ISBN --> EV_VER
  EV_VER -->|sometimes| EV_DUP --> CMD_REJ --> EV_REJ
  EV_VER --> EV_CAT --> RM_CAT
  RM_PEND --> ACT_LIB

  %% ── proximity / uncertainty (no claimed flow) ──
  ACT_CLERK -.- ACT_LIB
  EV_CAT -.- EV_ACQ
  HS_DOWN -.- EXT_ISBN
  HS_DUP -.- EV_DUP
  HS_SPLIT -.- EV_CAT

  %% ── hotspots ──
  HS_DOWN["🟥 ISBN Registry down?"]:::hotspot
  HS_DUP["🟥 who resolves a duplicate?"]:::hotspot
  HS_SPLIT["🟥 Catalogued ≠ Acquired?"]:::hotspot

  %% ── status ──
  class CMD_ACQ,EV_ACQ,ACT_LIB,RM_CAT harvested
  class ACT_CLERK,POL_VER,CMD_VER,EXT_ISBN,EV_VER,EV_DUP,CMD_REJ,EV_REJ,EV_CAT,RM_PEND proposed
```

---

## Hotspots & open questions *(prose)*

- **🟥 Catalogued ≠ Acquired?** The wall proposed a separate *Book Catalogued*
  event after *Book Acquired*. For the first model we **collapsed them**: one
  event `acquired` means "taken in and listed." The `EV_CAT ┈┈ EV_ACQ` proximity
  line records that these two might be the same moment. → *Compromise: collapse
  for now; re-open if verification/searchability get modelled.*
- **🟥 Clerk vs. Librarian.** The wall floated an *Acquisitions Clerk* distinct
  from the *Librarian*. The stakeholder confirmed it's **one role today**, so we
  folded it into `librarian`. Kept as a proximity line, not deleted.
- **🟥 ISBN Registry down?** A real failure mode, but the first model is
  happy-path only. → *Parked: accept the limitation; revisit when verification
  is modelled (it introduces failure/rejection events + a compensating command).*
- **🟥 Who resolves a duplicate?** Ownership unclear (clerk or librarian). →
  *Parked with the duplicate/rejection branch.*

---

## Harvest ledger *(fixed)*

Every sticky, and what became of it. `✅ harvested` = written to the model YAML;
`🔶 proposed` = on the wall, not yet in the model; `🅿️ parked` = consciously
deferred with a reason; `🚫 rejected` = a recorded "never happens."

| Sticky | ESDM construct | State |
|---|---|---|
| 🟨 Librarian | actor `librarian` | ✅ harvested |
| 🟦 Acquire Book | command `acquire-book` | ✅ harvested |
| 🟧 Book Acquired | event `acquired` | ✅ harvested |
| ⬜ Book | aggregate `book` | ✅ harvested |
| 🟩 Book Catalog | read-model `book-catalog` + query `list-books` | ✅ harvested |
| 🟧 Book Catalogued | *(collapsed into `acquired`)* | 🅿️ parked |
| 🟨 Acquisitions Clerk | *(folded into `librarian`)* | 🅿️ parked |
| 🟪 verify-ISBN policy | policy | 🔶 proposed |
| 🟦 Verify ISBN | command | 🔶 proposed |
| 🩷 ISBN Registry API | external-system | 🔶 proposed |
| 🟧 ISBN Verified | event | 🔶 proposed |
| 🟧 Duplicate Detected | event | 🔶 proposed |
| 🟦 Reject Book | command | 🔶 proposed |
| 🟧 Book Rejected | event | 🔶 proposed |
| 🟩 Pending Acquisitions List | read-model | 🔶 proposed |
| 🟥 (3 hotspots) | *(no construct — tracked above)* | open |

**Coverage note:** the wall deliberately explored wider than the model keeps.
The tiny first model harvested only the happy-path acquire→list slice; everything
the storming surfaced beyond it (verification, duplicates, rejection, the
external registry) is honestly recorded as *proposed/parked*, not silently
dropped — that residue is the backlog for Session 02.
