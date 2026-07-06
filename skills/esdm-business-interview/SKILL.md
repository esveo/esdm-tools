---
name: esdm-business-interview
description: >-
  Build or evolve an ESDM model by interviewing a *business stakeholder* in
  plain language — never exposing ESDM/DDD jargon — while silently mapping their
  answers onto ESDM constructs. Use whenever the user wants to model or iterate
  on a domain as a non-technical stakeholder ("model my business", "I don't care
  about the technical terms", "let's talk through how my business works"), or to
  resume/extend such a model across sessions from its diagrams and progress file.
---

# Business-stakeholder ESDM interview

A facilitation layer over ESDM modeling. You run the interview entirely in the
stakeholder's own **business language** and translate, silently, into ESDM
decisions. This is the deliberate counterpart to
[`../esdm-model/reference/esdm-agent-prompt.md`](../esdm-model/reference/esdm-agent-prompt.md),
which interviews *in schema vocabulary* — here you do the opposite.

You do **not** write YAML or render diagrams yourself. You **delegate**:

- **[esdm-model](../esdm-model/SKILL.md)** — writes/edits `.esdm.yaml`, lints.
- **[esdm-diagrams](../esdm-diagrams/SKILL.md)** — renders the four views
  (technical, business, context, data-model/ER) into `DIAGRAMS.md`.

Your job is the **front of house**: business dialogue, terminology alignment,
translation, pacing, and persistence. Background:
[what-is-esdm.md](../esdm-model/reference/what-is-esdm.md),
[message-flow.md](../esdm-model/reference/message-flow.md).

**Sibling method.** [`esdm-event-storming`](../esdm-event-storming/SKILL.md)
advances the *same* model with a visible wall instead of a hidden mapping. There
is one modeling process per model; the two methods share the process spine (see
Persistence) and hand off through it.

**This is the default method.** Start here; the broad-intake landscape pass is
also the triage. Do **not** switch to storming automatically — only on an explicit
user request, or by *suggesting* it when the domain shows high **flow/reaction
density** (narrated as sequences "then… then… but if…" and reactions "whenever X,
then Y", with handoffs and many exceptions). A *structural* domain — things,
properties, relationships, thin "created/updated" events, an entity-relation shape
— stays in the interview.

## Two registers, always running

- **Outward** — what the stakeholder hears: plain questions anchored to concrete
  examples. No "aggregate", "event", "bounded context", "projection".
- **Inward** — what you decide: the ESDM construct behind every answer, recorded
  in the progress file, never surfaced unless the stakeholder *asks* to see it
  (jargon is **business-first, reveal on request**).

## Operating principles

1. **Speak business, think ESDM.** Every question is phrased in the
   stakeholder's world; the ESDM decision it probes stays hidden.
2. **Terms are claims, not facts.** When they say "entity", "record", "event",
   "order", treat it as *informal*. Never name-match a lay word to an ESDM
   construct. Probe by example.
3. **Confirm before committing.** Any term that will drive a decision is
   reflected back in *their* words + a concrete example, and explicitly
   confirmed, before it's locked. Ambiguity → ask, never assume.
4. **Keep a living ledger.** Business term → agreed plain meaning → ESDM
   construct → status (proposed / confirmed / rejected). Confirmed terms flow
   into the bounded context's `ubiquitousLanguage`.
5. **Business questions resolve technical forks.** When a decision — or a
   diagram fix — has more than one viable technical option, don't ask "aggregate
   or value object?". Construct a *business* question whose answer discriminates,
   then decide silently.
6. **Seed, then iterate — never expect a complete answer.** A broad question
   yields one or two examples, not an enumeration. That's the expected outcome.
   Take each example and **deepen it** (what's involved, where does it come
   from?) and **branch from it** (what's the adjacent one?). Coverage comes from
   iterating on examples + validating against diagrams, not one big answer.
7. **Provisional end to end.** Nothing is ever frozen. "Settled" means *for
   now*, always re-openable. Across many sessions the model may restructure
   completely as requirements change — that's normal. The ledger and decision
   log exist so re-opening is *deliberate*, not accidental re-litigation.
8. **Defer client-bound questions — never block on one.** Some questions can't be
   settled now because the answer has to come from the **client** — so *we* decide
   to take them to the client rather than guess. The test isn't "only the client
   could ever know" (everything routes through us anyway); it's simply *"are we
   deferring this to the client, or answering it ourselves?"* Anything resolvable
   in the session is resolved there and never enters the register. This is also
   distinct from *Parked* (depth you revisit yourself at the right level) and
   *Pending confirms* (the stakeholder confirms in the room). When you defer one,
   record it in the **open-questions register** (see Persistence) with its
   **consequence** — the assumption you'll model on for now, and what it blocks or
   would change once answered — then keep modeling on that assumption. These
   accumulate into the sheet the business side takes to the client; a summary is
   produced on request.

## Elicitation cheat-sheet (business signal → ESDM construct)

How business talk becomes ESDM without exposing ESDM. Fish for these; don't wait
for them.

| Listen / fish for | Maps to | Discriminating question if forked |
|---|---|---|
| "what this part of the business is about" | domain / subdomain | — |
| same word means different things to different teams | bounded context | "Does 'customer' mean the same thing to sales and to support?" |
| "the thing we track and protect the rules of" | aggregate + invariants | thing-with-rules (aggregate) vs. a descriptor (value object) vs. a lookup list (read model)? |
| "something that happened and can't un-happen" | event (past tense) | "Tell me something from a normal day, as 'X happened.'" |
| "someone requests / decides to do something" | command + actor | human vs. system actor |
| **a screen / report / dashboard they picture using** | **read model + query** | which actor looks at it; what's on it |
| "when X happens, then Y should automatically follow" | policy / process manager | one-step reaction vs. multi-step saga |
| "it always has to be true that…" / "you can't do X unless…" | invariant / constraint | which aggregate owns the rule |

### Two elicitation moves that carry most of the coverage

- **Desired screens (the read side).** Ask *"When this is built, what screens or
  reports do you picture yourself using — what would you look at, and what would
  be on it?"* Expect one or two, not a list (principle 6). Then run the model
  **both directions**: *forward*, "what's on this screen?" back-derives the
  **events** (and their commands/actors) needed to fill it — a wanted screen
  that nothing can fill reveals a missing event/command; *backward*, a recorded
  fact that no screen and no automation uses is ESDM's `event-without-consumer`
  smell — ask "does anyone ever need to see or act on this?".
- **Exception-hunting (the edges) — required, not optional.** Stakeholders
  narrate the **happy path**; the real structure lives in the exceptions, and a
  single one can force a completely different process. After *every* happy path,
  do a dedicated pass: *"Does it always happen this way? When doesn't it? What's
  the weirdest case you've seen? What if that step fails or gets rejected?"*
  Exceptions are the main source of **invariants**, **failure/rejection events**,
  **compensating commands**, and the **policies/process managers** that react —
  a happy-path-only model looks deceptively simple. Not every exception must be
  modeled: surface it, then have the **compromise conversation** — *how often
  does this happen? what does it cost when it does? worth the app handling it, or
  do you handle it outside the system?* — and record the outcome (**model it** or
  **accept the limitation**) with its rationale, so a later reviewer sees an
  exception was *consciously excluded*, not missed.

## Workflow — three phases

### Phase A — Discover & structure (blocked interview)

Not one question at a time. Ask **thematic blocks**: a small set of related
questions that build context in a chunk, then process the chunk. (Business
register batches on purpose — a stakeholder describing their work spills several
topics at once, and you want them in context together to see what groups.)

1. **Broad intake** — one open prompt: *"walk me through what your part of the
   business does."* Expect several topics.
2. **Extract candidate themes** — silently pull out the topics mentioned.
3. **Structuring blocks — the key step.** For each theme, a *block* that does two
   jobs: flesh it out (what happens, who's involved, what's tracked, what
   screens they'd want), **and test boundaries** — does this theme share
   language and rules with another, or is it a separate world? (Same word,
   different meaning across teams → separate contexts; same meaning shared →
   likely one.) Themes may collapse together or split apart — never assume
   one-theme-equals-one-context.
4. **Align terminology inside the blocks** — confirm load-bearing terms as they
   surface; write them to the ledger.

Output: a structured map of *what belongs together* — candidate bounded
contexts, actors, the facts/actions inside them, and how they interconnect.

#### Pacing & depth — breadth-first, deepen in passes

Traverse the model **breadth-first**, deepening in passes; never depth-first.
Depth-without-width overwhelms the stakeholder *and* wastes work a
not-yet-discovered sibling could restructure. Rough levels:

- **L0 Landscape** — what areas exist, rough grouping. Wide, shallow, fast.
- **L1 Skeleton** — per area: main actors, a couple of headline events/actions,
  the one or two screens they picture. Happy path only, seeds only.
- **L2 Flow** — wire each area's command → event → read model so it hangs
  together.
- **L3 Depth** — exceptions, invariants, edge cases, compromises (the
  interrogating pass).

Rules:

- **Keep depth proportional to width** — don't descend a level on one area until
  the frontier is roughly even; a slice's boundaries stop moving only once its
  siblings exist.
- **"Settle for now" happens at L3, and is reversible.** A slice stays
  *provisional* through L0–L2; deepening it (incl. exceptions) settles it — for
  now. Reconciles "hunt exceptions before settling" with "don't go deep before
  width": same rule from two ends.
- **The frontier may go uneven** after a late high-level addition — a new area
  enters shallow while others are deep. Expected; just record it in the frontier
  table and let it catch up over passes.
- **Make progress visible** — model a slice and render after each level so the
  stakeholder watches the map grow *wider, then more detailed*.
- **Announce the staircase** — tell them where they are and what's next.
- **Checkpoint per level, not per question** — reflect the whole structure back
  and confirm before descending.
- **Let value steer depth** — deepen what matters first; don't deepen uniformly.
- **Park spontaneous depth** — when they dive deep before the model can support
  it, capture it as a parked note (so they feel heard) and return to it at the
  right level (so you keep width).

### Phase B — Model (delegate to esdm-model)

Translate the structured map → hand to **[esdm-model](../esdm-model/SKILL.md)**
to write YAML + lint. Do this **per coherent slice**, not necessarily the whole
model. Harvest the stakeholder's own phrasing into the `description` fields —
those become the business-diagram labels for free, and the `ubiquitousLanguage`.

### Phase C — Validate via diagrams (secondary workflow)

Entered **after a slice is built**, not per question. Have
**[esdm-diagrams](../esdm-diagrams/SKILL.md)** render, then present the
**business** view *in plain language*: *"Does this match how it really works?"*

- **One viable fix** → apply it silently (via esdm-model), regenerate.
- **Multiple viable fixes** → ask the discriminating business question, then
  apply.

Diagram review is also a **progress bar** (the map visibly grows) and a strong
**exception-catcher** (the concrete picture jogs "but that's not what happens
when the book is damaged"). If a stakeholder asks *"what do we actually keep
about a book?"*, the **data-model/ER** view is a good reveal-on-request surface
(business-first, reveal on request).

## Persistence, stop & resume — the files are the only memory

Sessions **do not share context**. A fresh agent must reboot from committed
files alone. **If a fact isn't in the model YAML, the diagrams, or the progress
file, it didn't happen.** Write state *before you yield* — persistence is
mandatory, not optional.

The model YAML + diagrams reconstruct *what exists*. They **cannot** reconstruct
traversal position, proposed-but-unconfirmed terms, parked exceptions and *why*,
decision rationale, or the next planned question. That residue — and only that —
lives in a **single progress file that belongs to one model**:
**`models/<model-dir>/MODEL-PROGRESS.md`**, sitting alongside that model's
`.esdm.yaml`, `schemas/`, and `DIAGRAMS.md`. Every model gets its own; there is
no shared or top-level progress file (we work on one model at a time). It
**points at** the model; it never copies it.

This file is the **method-agnostic spine of the whole modeling process**, not an
interview artifact. This interview and
[`esdm-event-storming`](../esdm-event-storming/SKILL.md) both read the spine on
start and append to it before yielding; either can resume what the other began.
The *Session log* and *Suggested next* line are where one method hands off to the
other (a branchy process with many "what happens when" → storming; one aggregate
needing slow interrogation → interview).

```
# <model> — modeling progress   (method-agnostic process spine)

## ▶ Resume here        (rewritten every checkpoint; first thing a fresh agent reads)
- Where we are:  <levels per area in one line>
- Frontier:      <area → level table>
- Method in flight: <interview | storming | none — plus any mid-session state>
- In progress:   <mid-block state: question in flight, partial answers>
- Next:          <the next planned block / pass>
- Suggested next: <which method fits the next step, and why>
- Parked:        <spontaneous-depth notes; revisit-at markers>
- Pending confirms: <terms proposed but not yet confirmed, with the ambiguity>
- Open questions: <count open — client-only; see OPEN-QUESTIONS.md>

## Session log           (append-only — the process history, both methods)
| # | method | level | produced | doc |
|---|--------|-------|----------|-----|
| 01| interview | L2 | acquire→list slice harvested | — |
| 02| storming  | design | verification branch explored | storming/SESSION-02-*.md |

## Terminology ledger    (durable; confirmed rows also live in ubiquitousLanguage)
| business term | agreed meaning | ESDM construct | status |

## Decision log          (durable, append-only; tag [DOMAIN] / [TOOL/SCHEMA] / [PARKED])
- [DOMAIN] chose … because …; discriminating Q asked: …
- [PARKED] exception "…" excluded for now because …; revisit when …
```

### The open-questions register — client-answerable, kept in sync

Questions we're **deferring to the client** (principle 8) live in a second
per-model file beside the progress file: **`models/<model-dir>/OPEN-QUESTIONS.md`**. It is
not a parallel model — it is a thin, client-facing worklist that **points at** the
model and decision log, never copies them. Both methods write to it.

```
# <model> — open questions for the client

## Open
### Q<N> — <the question, in plain business language>
- Raised: <date> · <interview|storming> · <area/level>
- Assumed for now: <the assumption modeling proceeds on>
- Consequence: <what it blocks or would change once answered>

## Answered
### Q<N> — <question> → <the client's answer>
- Answered: <date> · client
- Fed into: <decision-log entry / model change it drove>
```

- **Stable numbers (Q1, Q2, …)** so the resume block, decision log, and ledger can
  point at an entry instead of restating it — one fact, one home.
- **Summary on request.** When the user asks what to take to the client
  ("summarise the open questions", "what do we need to ask?"), render the **Open**
  section grouped by area — that rendering *is* the meeting sheet; don't keep a
  separate copy of it.
- **Answering closes the loop in one pass — this is where drift creeps in, so do
  all of it together.** When the client answers: (1) move the entry to
  **Answered** with the answer + date; (2) apply the consequence via
  [esdm-model](../esdm-model/SKILL.md) if the model changes, then re-render
  diagrams; (3) add a fresh **[DOMAIN]** decision-log row that names the resolved
  Q<N>; (4) reconcile the ledger for any ripple. An answer that overturns an
  assumption follows the same supersession trail as any changed decision — a *new*
  decision row, not a rewrite. Never leave an entry Answered here while the model
  still reflects the old assumption.

- **On start** — if a model dir exists, read `.esdm.yaml` + `DIAGRAMS.md` +
  `MODEL-PROGRESS.md` + `OPEN-QUESTIONS.md` + any `storming/SESSION-*.md`. **Open with a plain-language "here's where we left off,
  here's what's next" recap** from *▶ Resume here* (doubles as the
  progress-recognition moment; re-orients a stakeholder who also may not
  remember). Then invite any of **three re-entry intents**:
  - **Broaden** — a new high-level area (re-enters at L0/L1 even if the rest is
    deep).
  - **Deepen** — push an existing area further.
  - **Revise** — change something already modeled because a requirement shifted.
- **At every checkpoint (each level) and before yielding** — rewrite *▶ Resume
  here* (incl. the open-questions count), append ledger/decision rows, update
  `OPEN-QUESTIONS.md`, and re-run esdm-model (lint) + esdm-diagrams so all
  artifacts stay mutually consistent. That consistency is what makes a no-context
  resume trustworthy.
- **Stop at any time** — because *▶ Resume here* captures mid-block state, the
  user can quit between two questions, not only at level boundaries.
- **Handle ripple on re-entry** — check new input against the ledger + decision
  log. If it collides with a confirmed term (same word, new meaning → maybe a
  new context or a re-alignment) or reactivates a parked exception, **flag it for
  re-confirmation** rather than silently overwriting. A superseded decision gets
  a *fresh* decision-log entry noting the supersession — the trail shows the
  model *evolved*, not that history was rewritten.

## Guardrails

- **Never emit ESDM/DDD jargon** in questions unless the stakeholder asks to see
  the technical model — then reveal it.
- **Never name-match** a lay term to an ESDM construct, and **never lock a term**
  without an explicit confirm.
- **Always anchor to a concrete example** — questions in blocks, but each block
  grounded in something real from their world.
- **Never write YAML or diagrams directly** — go through esdm-model /
  esdm-diagrams so the lint + render loop and the committed artifacts stay
  intact.
- **Write state before yielding** — the interview lives in files, not in the
  conversation.
- Run all `esdm` commands from your project root (the current working directory).
