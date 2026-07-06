---
name: esdm-event-storming
description: >-
  Explore an ESDM domain with a *visible* Event Storming wall — a Markdown
  session document with an embedded, colour-coded Mermaid diagram — facilitated
  in plain business language while the surrounding grammar is co-created with the
  stakeholder as business rules, then harvested into the shared ESDM model. Use
  ONLY on an explicit event-storming request ("run an event storming session",
  "storm out this process", "put the events on a wall") or when the user accepts a
  suggestion to storm a process-heavy domain. This is NOT the default modeling
  entry point — general "model my domain" requests go to esdm-business-interview,
  its sibling method over the same shared model.
---

# Event Storming for ESDM

A second facilitation method over ESDM modeling, alongside
[`esdm-business-interview`](../esdm-business-interview/SKILL.md). The interview
keeps the ESDM mapping **hidden** (speak business, think ESDM); storming makes
the wall **visible** — that is its power — but keeps the same **business-first
spine**: the stakeholder leads with events, you help surface the rest of the
grammar in plain business language and co-create it with them; only the aggregate
boundary and the ESDM/technical layer are revealed on request.

You do **not** write YAML or render the model's diagrams yourself. You **delegate**:

- **[esdm-model](../esdm-model/SKILL.md)** — writes/edits `.esdm.yaml`, lints.
- **[esdm-diagrams](../esdm-diagrams/SKILL.md)** — renders the four model views
  into `DIAGRAMS.md`.

The wall (a Mermaid diagram in a Markdown doc) is the **one thing you author
directly** — it is pre-model input, so nothing generates it. Background:
[what-is-esdm.md](../esdm-model/reference/what-is-esdm.md),
[message-flow.md](../esdm-model/reference/message-flow.md).

## One process, two methods

There is **one evolving model** per domain. Interview and storming are two
instruments that advance the same process; either can resume what the other
began. The **method-agnostic process spine** is the model's
`MODEL-PROGRESS.md` — read it on start, append to it before yielding, and use its
*"Suggested next method"* line to hand off (branchy process with lots of "what
happens when" → storming; one aggregate needing slow interrogation → interview).

**When storming is the right method.** Modeling **defaults to the interview**;
storming is never started automatically — reach it only via an **explicit user
request** or an **agent suggestion the user accepts**, because agent-run storming
is a degraded storming (it loses the many-people parallel divergence). Suggest it
when suitability is high — **flow/reaction density, not event count**: the domain
is narrated as *sequences* ("then… then… but if…") and *reactions* ("whenever X,
then Y"), with handoffs across roles/systems and many exceptions. A *structural*
domain (things, properties, relationships, thin "created/updated" events, an
entity-relation shape) is the interview's zone — storming converges there with
little marginal benefit.

## Starting the wall — fresh vs. seeded, and the model as background

Separate **what the agent knows** from **what's on the wall**. The agent is
**never amnesiac** — if a model already exists it draws on the `.esdm.yaml` and
ubiquitous language regardless of mode. Only the wall's *starting content* varies:

- **Fresh wall (discovery)** — blank; diverge-first. True greenfield, or a domain
  you want to re-explore without anchoring. **If a model already exists, the wall
  still starts blank**, but the existing model **silently informs the agent's
  suggestions** (below) — a lens for the agent, not a rail for the user.
- **Seeded wall (refinement / review)** — a one-shot **projection of the current
  model onto the wall**, every sticky `harvested` (muted-gray border): each construct
  becomes its palette sticky, wired from the model itself (`command.publishes` →
  event, `read-model.projections`, `command.actors`, policies, aggregate →
  subgraph). This is the natural landing for an **interview → storming handoff**:
  the interview builds structure, the domain proves process-heavy, storming seeds
  from what's built, and the wall view exposes flow gaps and missing exceptions.
  It is `copy-iterate` (see Persistence) sourced from the model rather than a prior
  wall — set `Derived from: model @ session <N>`.

Seeding trades the blank wall's divergent purity for **anchoring on the model on
purpose** — right for refinement, because the model is the thing under test.
**Guardrail:** a seeded session must still run a deliberate divergent pass (the
agent hunts the structural smells below and proposes what's missing) — *seed to
orient, then attack*; do not merely admire the harvested baseline.

## The wall is a Markdown session document

Canonical shape: **[`examples/session-cataloging.md`](examples/session-cataloging.md)**.
Read it before running a session — it is the skeleton, filled in. A live session
doc lives at **`models/<model-dir>/storming/SESSION-<NN>-<label>.md`**.

Three things live in it, each with a different job — never confuse them:

1. **Story beats** *(frozen)* — emoji snapshots of the wall as it grew, phase by
   phase. Each is a *photo*: written once, then never edited. They read fine for a
   non-technical stakeholder and show *how* the wall got here.
2. **The living wall** *(single source of truth)* — one Mermaid diagram holding
   the *current* converged state. This is what harvest reads. If a beat and the
   living wall disagree, **the living wall wins**.
3. **The prose** — hotspot discussion, compromises, and the harvest ledger. This
   is the per-sticky metadata a bare diagram cannot carry.

Everything *structured* lives in the living wall; everything *unstructured* lives
in the prose. The `.md` is self-contained; the process spine
(`MODEL-PROGRESS.md`) holds only traversal residue and the session log.

## The palette — business-facing, except the aggregate

Event Storming is a **collaborative business+technical language**, not a notation
the stakeholder is shielded from. Almost the entire grammar is plain-business-
explainable and the stakeholder is meant to co-create it — event ("happened"),
command ("someone decides to do"), policy ("whenever/then rule"), actor ("whose
job"), external system ("outside your control"), read model ("a screen you look
at"). The **one genuinely technical abstraction is the ⬜ aggregate** — a
consistency boundary, not part of big-picture storming, derived from invariants.

So the axis is **not** "business vs technical" — it is **how the sticky arrives**:

| Origination | Colours | How it reaches the wall |
|---|---|---|
| **Spontaneous** | 🟧 events, 🟥 hotspots | the stakeholder throws them up unprompted — the events-only opening |
| **Elicited** | 🟦 commands, 🟨 actors, 🟪 policies, 🩷 external systems, 🟩 read models | business-explainable, but usually surfaced by a facilitator question — "what causes this?", "whenever that happens, what should follow?", "what do you look at to decide?" — or reflected back from what they said. You may seed candidates as ghosts, but they **belong to the stakeholder** and are phrased as rules, never jargon. |
| **Derived** | ⬜ aggregate | you infer the boundary from stated invariants; reveal-on-request |

Plain meanings (what the stakeholder hears — never the DDD term):

| Colour | Element | Plain meaning |
|---|---|---|
| 🟧 Orange | Domain event | "something that happened — said as *X happened*" |
| 🟦 Blue | Command | "the thing someone decides to do that makes the event true" |
| 🟪 Lilac | Policy | "whenever X happens, then Y should follow" (a rule — manual or automatic) |
| 🟨 Yellow | Actor / role | "whose job is this — who decides to do it?" |
| 🟩 Green | Read model / view | "a screen or report you'd look at to decide" |
| 🩷 Pink | External system | "a system you rely on but don't control" |
| 🟥 Red | Hotspot | "a question, risk, conflict, or unknown" |
| ⬜ White | Aggregate | the consistency boundary; derived from a rule the stakeholder states |

Rules:

- **Speak business for the *whole* grammar, not just events** — a command is "what
  someone decides to do", a policy is "whenever X, then Y". Introduce each colour
  by its plain meaning as it first appears.
- **Protect the events-only opening**, then let the rest be co-created — the
  stakeholder is expected to engage with commands and policies, not be shielded
  from them.
- **⬜ aggregates are the one reveal-on-request piece.** Derive the boundary from
  an invariant the stakeholder states ("you can't catalogue the same book twice")
  — the *rule* is the business fact; the box is your modeling decision.

## Wall authoring convention

Discipline is what keeps the wall machine-readable enough to harvest. Every wall
follows the example's conventions:

- **Two visual channels, kept separate.** *Node appearance* carries type + status;
  *edge appearance* carries flow vs. proximity. They never overload each other.
- **Node type** = `classDef` fill colour (ES grammar) **and** the matching emoji
  inside the label (`ACT_LIB["🟨 Librarian"]`). The emoji ties the plain-text
  beats to the diagram and survives in diff/plain-text views; the fill gives the
  at-a-glance overview.
- **Node status** = an overlay class carried by the **border** (never by fill
  opacity — fading drops the black label to near-zero contrast on dark themes):
  `harvested` (thin muted-gray border — already in the model YAML), `proposed`
  (bold white dashed border — agent-seeded, unconfirmed), `confirmed` (bold white
  solid border — agreed this session, ready to harvest), or `rejected` (red border
  + struck label — a recorded "never happens", kept not deleted).
- **Stable ids.** Give every node an explicit id (`EV_ACQ`, `CMD_VER`, …) so the
  harvest ledger and later edits can refer to it unambiguously.
- **Edges:** `A --> B` **solid** = a flow that really happens (temporal/causal) —
  *these harvest into model wiring*. `A -.- B` **dashed** = proximity / uncertainty
  ("might be the same sticky", "this hotspot belongs to that cluster") — workshop
  scaffolding, **ignored by harvest**.
- **Grouping:** a `subgraph` is a timeline phase or an aggregate boundary
  (`⬜ Book — cataloging aggregate`).

Copy the `classDef` block from the example verbatim so colours stay consistent
across every session and every model.

## CRUD & structural events — keep the wall about process

The most common way a wall fails is **CRUD storming**: `XCreated / XUpdated /
XDeleted` for every entity, which buries the pivotal domain events under
structural noise. An event earns a place on the flow wall by **meaning +
consequence**, not by being a state change. Two filters decide:

- **Naming test.** Name it as past-tense business *intent*. If the best you can do
  is `XUpdated`, it is data maintenance — keep it off the flow wall. A name that
  wants to be specific (`OfferWithdrawn`, `TemplateRetired`, `PriceCorrected`) is
  the tell that a process hangs off it.
- **Consequence test.** Does anything **react** (policy / process-manager), does it
  hold an **invariant**, or does it **cascade**? No consumer + no rule = it is a
  projection input, not a domain event. (ESDM's `event-without-consumer` linter
  warning is the automated version of this check.)

Where the CRUD goes instead:

- **Reference / master-data entities** are inherently CRUD-shaped and belong to the
  **interview / data-model (ER) view**, not the flow wall — the same
  structural-vs-process split as *"When storming is the right method"*. On the wall,
  collapse each to a single **`⚙ maintenance` chip** (`classDef maintenance`) rather
  than three stickies × N entities.
- **Behavior-rich aggregates** get the full storming treatment.

**Promotion rule.** A create/update/delete graduates onto the flow wall the moment
it earns a **reaction, invariant, or cascade** — and then it is renamed from CRUD to
intent. Two canonical cases (both worth storming):

- **Sync** collapses many field-level writes into *one* meaningful event (`synced`)
  rather than per-field updates.
- **Cascading delete** becomes an intention-named event (`CustomerDeactivated`, not
  `CustomerDeleted`) plus the policy / process-manager that runs the cascade — or an
  **invariant** that refuses the delete while the entity is referenced.

Because ESDM is a documentation layer, not a runtime, there is **no obligation to
emit an event per write** — model the mutations that carry business meaning, stay
silent on the rest. When it is unclear whether a mutation is Tier-1 (process) or
Tier-2 (maintenance), that ambiguity is itself a 🟥 hotspot.

## Workflow

Storming levels map onto the interview's L0–L3 staircase — the same model at a
different scope. Traverse **breadth-first**; keep depth proportional to width.

1. **Chaotic exploration (events only).** Ask the stakeholder to throw out things
   that happen, past tense, any order. Orange only. This is the low-barrier phase —
   protect it; do not introduce other colours yet. *(Big Picture — L0/L1.)*
2. **Enforce the timeline.** Order events left-to-right by when they happen;
   exceptions branch off the line. Freeze this as a story beat.
3. **Overlay commands & actors.** For each event, propose the command that causes
   it and the actor who triggers it — as **narrated ghosts** (below). The
   stakeholder confirms in their own words. *(Process level — L2.)*
4. **Overlay policies & external systems.** "Whenever X, then Y automatically";
   any third party you depend on. Still ghosts until confirmed.
5. **Read models & hotspots.** *"What do you look at to decide?"* back-derives
   events (a wanted screen nothing can fill reveals a missing event). Mark every
   unknown, conflict, or risk as a 🟥 hotspot with a prose note.
6. **Aggregate boundary.** Group the commands/events that must stay consistent;
   derive it from a stated invariant. *(Design level — L3.)*
7. **Harvest.** Translate **confirmed, solid-edged** stickies into
   [esdm-model](../esdm-model/SKILL.md) calls → lint → regenerate
   [esdm-diagrams](../esdm-diagrams/SKILL.md). Record each sticky's fate in the
   harvest ledger. **Only confirmed stickies harvest**; ghosts, proximity edges,
   and hotspots never silently become YAML.
8. **Park the residue.** Unresolved hotspots and unharvested ghosts stay on the
   wall and roll into `MODEL-PROGRESS.md` as the backlog — the wall deliberately
   explores wider than the model keeps, and that is recorded honestly, never
   dropped. A 🟥 hotspot we're **deferring to the client** — rather than one we can resolve
   ourselves in-session — is promoted into the shared **`OPEN-QUESTIONS.md`**
   register (with its consequence) — see the interview skill's
   [open-questions register](../esdm-business-interview/SKILL.md); the wall sticky
   then points at its `Q<N>` rather than duplicating it, so the two never drift.

After a slice is harvested, validate as the interview does: have esdm-diagrams
render and read the **business** view back in plain language — *"does this match
how it really works?"* The concrete picture is a strong exception-catcher.

## Agent-seeded divergence — principled, and balanced

You do not know the domain — so your guesses are useful: a wrong one earns a "no,
that never happens", which is itself a domain fact. Be the developer who proposes
events that might not exist so the stakeholder can correct you. But never overload
the wall:

- **Enter as ghosts.** Agent stickies are `proposed` (dashed) with a one-line
  business gloss in the prose. They go solid only on **explicit confirmation**.
- **Be principled, not scattershot.** Propose to close *grammar gaps*, not to
  brainstorm: an event with no command/actor, a read model with no feeding event,
  a command with no emitted event, a policy with no trigger. Every ghost has a
  reason ("this screen has nothing to fill it — did I miss an event?").
- **Branch from an anchor.** Attach a suggestion to something the stakeholder just
  put up; don't spray candidates across the timeline.
- **Small batches, on a beat.** Diverge in turns — let them brain-dump first, then
  add a handful ("want me to throw a few candidates up?"), never a continuous
  interruption.
- **Rejected ≠ deleted.** Keep a struck-through rejected sticky — "X never happens"
  is worth recording, like a consciously-excluded exception.
- **Draw on an existing model — as a lens, not a rail.** If the domain was already
  interviewed/modeled, use the `.esdm.yaml` and ubiquitous language to sharpen your
  ghosts and questions, even on a *fresh* (blank) wall. But a suggestion that is
  "already in the model" is **still a ghost needing confirmation** — it may belong
  to a different context, or the model may be wrong. And when fresh input
  **contradicts** the existing model (same word, new meaning; a mismatched flow),
  raise it as a 🟥 hotspot for reconciliation — never silently conform the wall to
  the model or the model to the wall.

## Persistence, copy-iterate & resume

Sessions **do not share context**. A fresh agent reboots from committed files
alone: the model YAML + diagrams (what exists), the session docs (each wall),
`MODEL-PROGRESS.md` (the process spine), and `OPEN-QUESTIONS.md` (client-only
questions). **Write state before yielding.**

- **Session docs are per-session and immutable once closed** — the honest record
  of *that* wall. Store at `models/<model-dir>/storming/SESSION-<NN>-<label>.md`.
- **Copy-iterate to build on a prior wall.** Duplicate the prior session doc into
  a new `SESSION-<NN+1>`, set its `Derived from:` to the prior number, carry
  forward the open hotspots and unharvested ghosts, and give already-harvested
  nodes the `harvested` (gray-border) status (context, not re-litigated). A
  **fresh** wall is for a genuinely
  separate topic. Either way the prior doc is never destroyed.
- **The shared spine** (`MODEL-PROGRESS.md`) gains a **session log** (append-only:
  `# | method | level | produced | doc`) and a *"Method in flight / Suggested
  next"* line. Both methods read and append it; confirmed terms promote into the
  bounded context's `ubiquitousLanguage`, decisions/compromises into the shared
  decision log.
- **At every checkpoint and before yielding** — update the living wall + prose,
  rewrite the spine's resume block, append the session-log row, and re-run
  esdm-model (lint) + esdm-diagrams so all artifacts stay mutually consistent.

## Guardrails

- **Never emit ESDM/DDD jargon** to the stakeholder unless they ask to see the
  technical model — then reveal it via the legend's plain-meaning column.
- **Never harvest an unconfirmed (ghost) or proximity-linked sticky** — only
  confirmed, solid-edged flow becomes YAML.
- **Protect the events-only opening** — do not introduce the rest of the grammar
  before the timeline is on the wall (pacing, not because it's "too technical").
- **Never write YAML or the model's diagrams directly** — go through esdm-model /
  esdm-diagrams so the lint + render loop and the committed artifacts stay intact.
- **Never hand-edit generated `schemas/`.**
- **Write state before yielding** — the session lives in files, not the conversation.
- Run all `esdm` commands from your project root (the current working directory).
