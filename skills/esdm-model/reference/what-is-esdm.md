> Source: adapted from the ESDM documentation at <https://www.esdm.io/>. © the native web GmbH, MIT License; see [LICENSE-esdm.md](LICENSE-esdm.md).

# What ESDM Is & How It's Meant to Be Used

Findings on ESDM's purpose and intended usage, gathered from esdm.io
([What is ESDM](https://www.esdm.io/introduction/what-is-esdm/),
[Use Cases](https://www.esdm.io/introduction/use-cases/),
[Design Principles](https://www.esdm.io/introduction/design-principles/)).

## What ESDM is

- A **YAML modeling language plus a built-in toolchain** for describing
  event-sourced, Domain-Driven Design domains: Domains, Bounded Contexts,
  Aggregates, Events, Commands, Read Models, Process Managers, Context Mappings,
  and the relationships between them.
- A **static, descriptive layer** that lives next to your code as
  `.esdm.yaml` files, reviewed in pull requests like any other source.
- **Offline and file-based**: the linter reads your files, validates them
  against the schema embedded in the binary, and reports findings. No server,
  registry, or network call. Works air-gapped / in CI.

## What ESDM is NOT (per the site)

> "ESDM is not an event store, not a runtime, not a code generator, not a
> framework. It does not execute your domain. It does not know about your
> database, your message bus, or your deployment pipeline."

It is a modeling/communication tool, not part of your running system.

## Intended use cases

| Use case | What it means |
| --- | --- |
| Capturing a model during discovery | Persist Event Storming / Domain Storytelling output beyond sticky notes. |
| Documenting an existing system | Turn implicit, in-the-head knowledge into a first-class artifact. |
| Keeping model and code in sync | Version-controlled YAML next to code; linter in CI catches drift. |
| Communicating with stakeholders | YAML uses the domain experts' own vocabulary; `esdm view` renders a summary. |
| Governing a multi-team system | Context Mappings make cross-team contracts explicit and checkable. |
| Modeling with AI assistance | LLMs read/write the YAML directly; the fixed schema constrains them. |
| Building tools on top of ESDM | A fixed, open format other tools (validators, generators) can target. |

## Key takeaways from our discussion

- **It's a logical model, not an implementation.** The goal is to understand,
  communicate, and keep the domain model honest — not to run it.
- **It captures dynamic dependencies a static DB schema cannot**: which command
  produces which event, who may issue it, how events project into read models,
  how policies / process managers react over time, and how bounded contexts
  relate. The linter validates that web for internal consistency (e.g. it flags
  an Aggregate that owns no Events, a Command nobody publishes, a Process
  Manager with no start condition).
- **The tool imposes nothing on your runtime.** Because it never executes
  anything, you *can* read an ESDM model as a spec and implement it with plain
  CRUD or any non-event-sourced stack.
- **But the vocabulary is inherently event-sourced.** ESDM is "built for teams
  serious about Event Sourcing and DDD." It maps ~1:1 onto an ES/CQRS/DDD
  implementation; on a non-ES runtime you keep the model as a thinking/communication
  artifact, but the linter can only check the YAML's internal consistency, not
  its agreement with your code, so drift is easier.

## Relevant design principles

- **The model is files, not a service** — fully offline, reproducible.
- **The schema is the contract** — every document pins an `apiVersion`; schema
  is embedded in the binary; Kubernetes-style versioning (stability by default).
- **Extensions sit alongside the core, not inside it** — core documents validate
  only against the core; extensions (Domain Storytelling, Given-When-Then)
  validate against their own schemas.
- **Rules are fixed, not configurable** — one fixed catalog of linter rules, no
  per-project overrides or severity changes. Opinionated by design.
- **Diagnostics are locations, not stack traces** — every finding points at a
  file/line/column and reads as a sentence in the user's vocabulary.
