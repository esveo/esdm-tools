> Source: adapted from the ESDM documentation at <https://www.esdm.io/>. © the native web GmbH, MIT License; see [LICENSE-esdm.md](LICENSE-esdm.md).

# Message Flow — Events & Commands

How the ESDM building blocks pass messages to each other. Two message kinds
drive everything: **events** (facts, broadcast) and **commands** (intent,
directed to one recipient). Each diagram puts the message in the center, its
emitters on the left, and its consumers on the right.

See also: [what-is-esdm.md](what-is-esdm.md) and the concept pages linked from
[esdm-concepts.md](esdm-concepts.md).

## Events (facts — broadcast)

An event is a past-tense fact. Its emitter is indifferent to who listens;
zero-to-many consumers may react.

```mermaid
flowchart LR
    subgraph Emitters["Emit events"]
        A1[Aggregate]
        A2[Dynamic Consistency Boundary]
        A3[External System<br/>inbound, translated at edge]
    end

    E((EVENT<br/>a fact, past tense))

    subgraph Consumers["React to events"]
        C1[Policy<br/>→ emits a Command]
        C2[Process Manager<br/>→ updates state, maybe emits Command]
        C3[Read Model<br/>→ updates projection]
        C4[Event Handler<br/>→ side effect outside model]
    end

    A1 --> E
    A2 --> E
    A3 --> E
    E --> C1
    E --> C2
    E --> C3
    E --> C4
```

## Commands (intent — directed to one recipient)

A command is an imperative request aimed at exactly one handler. It can be
rejected. When issued by an actor it is typically synchronous (the caller waits
for success/rejection); when issued by a policy or process manager it is
effectively fire-and-forget (the outcome is observed later, via the resulting
event).

```mermaid
flowchart LR
    subgraph Emitters["Issue commands"]
        A1[Actor<br/>human / UI, synchronous]
        A2[Policy<br/>fire-and-forget]
        A3[Process Manager<br/>next step in flow]
    end

    K((COMMAND<br/>an intent, imperative))

    subgraph Consumers["Handle commands"]
        C1[Aggregate<br/>own state via reconstitution]
        C2[Dynamic Consistency Boundary<br/>consults declared events/aggregates]
        C3[External System<br/>outbound, via Event Handler call]
    end

    A1 --> K
    A2 --> K
    A3 --> K
    K --> C1
    K --> C2
    K -.outbound.-> C3
```

## The core loop

The engine of the whole model, read as a simple cycle. Components (boxes) and
messages (labels on the arrows) alternate: an **actor** issues a **command**, an
**aggregate** handles it and emits an **event**, a **policy** turns that event
into the next **command** — and round it goes.

```mermaid
flowchart LR
    Actor([Actor]) -->|command| Agg[Aggregate]
    Agg -->|event| Pol[Policy]
    Pol -->|command| Agg
    Agg -->|event| RM[Read Model]
    RM -->|read| Actor
```

### Process Manager — a policy that remembers

A Policy reacts to *one* event in isolation. A **Process Manager** holds state
across *several* events and only issues its command once the flow has reached the
right point. Same loop position as the Policy, but it waits and coordinates.

```mermaid
flowchart LR
    AggA[Aggregate A] -->|event| PM[Process Manager<br/>holds state across events]
    AggB[Aggregate B] -->|event| PM
    PM -->|command| AggC[Aggregate C]
```

### DCB — an aggregate whose boundary is computed per command

An Aggregate is a *fixed* consistency boundary. A **Dynamic Consistency
Boundary** takes the Aggregate's spot on the loop when a decision must hold over
a set of entities that varies by command — it consults the relevant past events
to decide, then emits its event.

```mermaid
flowchart LR
    Actor([Actor]) -->|command| DCB[Dynamic Consistency Boundary<br/>boundary varies by command]
    PastEvents[(past events<br/>it consults)] -.->|consults| DCB
    DCB -->|event| Pol[Policy]
```

The remaining building blocks plug into the same loop:

- **Event Handler** taps the same events as the Policy, but causes a side effect
  *outside* the model (email, API call) instead of a command.
- **External System** feeds events *in* at the edge, and receives outbound calls
  *from* an Event Handler.
- **Domain Service** is a pure helper called *inside* the Aggregate (or DCB)
  while it handles a command; it never sits on the loop itself.

## Notes on the modeling

- **Aggregates flip sides between the two diagrams**: they *consume* commands
  and *emit* events. That is the core loop — `command → aggregate → event`.
- **Policies and Process Managers also flip sides**: they *consume* events
  (right side of the event diagram) and *emit* commands (left side of the
  command diagram). They are the bridges that turn facts back into intent.
- **External System** appears in both. Inbound, it is an event *emitter* — its
  message is translated into a domain event at the edge (anti-corruption /
  context mapping). Outbound, it is a command/effect *target*, reached via an
  Event Handler (dashed line).
- **Domain Service** appears in neither diagram. It is a pure function
  (`in → compute → out`) called *inside* a command handler; it neither emits
  nor consumes messages.
- **Aggregates never listen to events**, and **DCBs never include external
  systems** in their boundary — a DCB is a synchronous consistency unit over
  your own streams, while external input always arrives asynchronously as a
  translated event.
