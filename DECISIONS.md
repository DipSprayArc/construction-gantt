# Architectural Decision Records

> Append-only. Each new decision gets the next ADR number. To revise an existing decision, write a new ADR that explicitly supersedes the prior one — don't edit history.

## Format

```
## ADR-NNN — Title

**Date:** YYYY-MM-DD
**Status:** proposed | accepted | superseded by ADR-XXX | rejected
**Context:** <what's the situation that demanded a decision>
**Decision:** <what we're doing>
**Consequences:** <what changes; what trade-offs we accepted>
**Alternatives considered:** <briefly>
```

---

## ADR-000 — Project exists

**Date:** 2026-05-14
**Status:** accepted
**Context:** Rips identified 2026-05-13 a sideline product opportunity — MIT React Gantt on free SVAR — distinct from the three Bode app projects he runs as CTO of Bode. Memory entry at `~/.claude/projects/-Users-dipsprayarc-projects/memory/project_rips_construction_gantt_sideline.md`.
**Decision:** Stand up the project as a standalone repo under Rips's personal namespace, isolated from Bode portfolio code. Physically located in `~/projects/construction-gantt/` alongside Bode-Builds, siteplan, Bode-projects per Rips's call 2026-05-14 ("im a director and also company will not assert any interest in my off-clock work"). Coordinated initially from the Bode-projects coordination session for convenience; future work happens in this repo's own session.
**Consequences:**
- Personal IP, MIT-licensed, separate from Bode commercial fortunes.
- Bode (and CM specifically) **may** consume this component in future to replace `frappe-gantt` — independent downstream decision; not a dependency in either direction.
- Coordination layer (Bode-projects) has no inbox or reference to this project beyond memory; design decisions live here in `DECISIONS.md`.
**Alternatives considered:** Separate physical location (`~/sideline/...`) or separate GitHub org. Rejected for friction; co-location with Bode portfolio on disk is convenient given the parent-directory memory applies to both.

---

## ADR-001 — Stack baseline

**Date:** 2026-05-15
**Status:** accepted
**Context:** Greenfield React component library, MIT-licensed, published to npm, with a public playground site. Solo dev, ~2-3 months of weekends to v1.0. Target consumers are construction PM software teams (typically React 18, occasionally Next.js App Router with RSC). Research findings that change the prior plan:
- **tsup is deprecated** — author migrated to tsdown (Rolldown-based).
- **Storybook 10** (Oct/Nov 2025) is 29% lighter than v9, native Vitest integration, kills the "too heavy" objection.
- **bunchee** preserves `"use client"` directives at chunk boundaries natively — critical for Next.js App Router consumers; tsdown's directive handling is undocumented.
- **Node 24 LTS + pnpm 11 + TypeScript 5.9** are the 2026-current pins.
**Decision:**
- **Repo shape:** pnpm 11 workspaces monorepo with two packages: `packages/core` (the published lib) + `packages/playground` (Storybook 10 demo deployed to Vercel). No Turborepo at this scale.
- **Bundler:** bunchee (zero-config, RSC-directive-aware, auto exports map, ESM + CJS dual output).
- **TypeScript 5.9:** `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `isolatedDeclarations`, `moduleResolution: "Bundler"`, `target: "ES2022"`.
- **React peer:** `^18.0.0 || ^19.0.0`. Construction shops rarely cutting-edge; don't cut off React 18.
- **Playground:** Storybook 10 (Vite builder) deployed to Vercel via `storybook build` → static deploy. Doubles as the public demo URL.
- **Visual regression:** Chromatic free tier (free for OSS up to 5000 snapshots/month).
- **Test runner:** Vitest 4 with happy-dom default; Vitest browser mode (Playwright provider) for drag/scroll/resize interaction tests in the same config.
- **Lint/format:** Biome (zero-config, Rust-native). No ESLint.
- **Node 24 LTS** pinned via `.nvmrc` + `engines.node: ">=24.0.0"`; `"packageManager": "pnpm@11.x"` in root `package.json`.
- **CI:** GitHub Actions. Merge gate = tsc + Biome + Vitest (both projects) + bunchee build + Storybook build. Chromatic advisory on PRs, required on release.
- **Release:** changesets + npm OIDC trusted publishing + provenance attestation. Initial version `0.1.0` on `latest` tag; no `next`/`alpha`/`canary` until external users exist.
**Consequences:**
- Solo-dev-friendly stack with minimal config tax; ~1 day of scaffold work, not a week.
- Construction PM consumer apps (React 18 SSR, Next.js App Router) work day one via bunchee's directive preservation.
- Storybook playground doubles as the public demo URL — no separate marketing site for v1.0.
- Visual regression on every PR via Chromatic.
- **Trade:** bunchee's CSS pipeline is thinner than tsdown's Lightning CSS — revisit if we ship significant component CSS.
- **Trade:** Storybook 10 is new (since Oct/Nov 2025) — edge bugs possible; the CSF format is unchanged so worst-case migration to Ladle is low-cost.
**Alternatives considered:**
- **Vite library mode standalone:** viable but more config overhead; bunchee wins on RSC-directive handling.
- **tsdown:** spiritual tsup successor, excellent in most respects, but `"use client"` handling not documented; bunchee was designed RSC-first.
- **Flat single-package:** simpler but playground devDeps would pollute published surface.
- **Turborepo / Nx:** meaningful for multi-app teams, redundant overhead solo.
- **Storybook + Ladle dual:** Ladle starts faster but has no addon ecosystem and no native Chromatic integration.
- **semantic-release:** too automatic for a project with batched weekend commits and pre-v1 churn.

---

## ADR-002 — SVAR wrapper strategy

**Date:** 2026-05-15
**Status:** accepted
**Context:** `@svar-ui/react-gantt` 2.6.1 is MIT-licensed (since v2.4.3), actively maintained, ~74KB gzip, and ships a competent renderer (bar rendering, grid, time scale, links, hierarchy, drag, themes). However:
- The PRO algorithms (CPM, slack, working-days calendar, auto-schedule, baselines rendering, rollups, MSPDI I/O) live in `@svar-ui/gantt-pro` which is **closed-source**.
- The MIT `@svar-ui/gantt-store` provides a reactive data layer but **not** the algorithms.
- The free renderer exposes proper render-prop slots: `taskTemplate`, `columns[].cell`, `Tooltip.content`, `highlightTime`, `registerScaleUnit`, `markers`.
- Free-tier props for PRO features (`baselines`, `criticalPath`, `slack`, `schedule`, `calendar`, `rollups`) exist in the type defs as no-ops — they activate only with PRO runtime.

Practical consequence: regardless of wrapper shape, **we are building all scheduling-engine code from scratch**. The question reduces to "is SVAR's renderer worth depending on, and how do we wire it?"

**Decision:**
- Use SVAR's renderer via its public slot API. **Do not fork the renderer.**
- Build our own data store + scheduling engine in pure TypeScript. SVAR becomes a dumb renderer; we own the brain.
- Feed SVAR pre-computed task data via its `tasks` prop. Use `taskTemplate` / `columns[].cell` / `registerScaleUnit` / `highlightTime` for construction-vertical visuals.
- **Never depend on SVAR internal fields** (`task.$x`, `task.$visibleSlack`, etc.). Internal computed state is upgrade-tax territory.
- **Wrapper API is SVAR-agnostic:** public surface is `<Gantt tasks={…} />`, not `<SvarGantt …/>`. The SVAR dependency lives entirely inside the wrapper implementation, not in our public API.
- **Pre-implementation spike (gate):** before committing real implementation work, build a minimal `@svar-ui/gantt-store` consumer that adds a trivial computed field (e.g. `task.$is_weekend_start`) and renders it via `taskTemplate`. If that works in &lt;1 hour, the strategy is confirmed. If not, fall back to shape (a) thin re-export and compute everything entirely externally.
**Consequences:**
- ~74KB gzip of SVAR's renderer becomes a dependency we don't have to write — saves the entire v0.1 budget for construction-vertical features.
- Schedule engine is fully owned, fully testable, license-clean (MIT, no PRO dependency).
- Architectural seam (engine ↔ renderer) is tight enough that v1.0+ could ship our own renderer if upgrade tax becomes painful, without rewriting the scheduling engine.
- **Trade:** SSR is uncertain (SVAR v2.6.0 release notes mention SvelteKit SSR init fix); Next.js App Router consumers need `"use client"` boundary. Documented in README.
- **Trade:** SVAR is a commercial vendor whose PRO product we are functionally rebuilding the open-source equivalent of. Expect no upstream collaboration; plan for it (no merged PRs, no support, possible future re-licensing — though MIT on shipped versions is irrevocable).
- **Trade:** upgrade tax exists (3 breaking changes in 16 minor releases). The tight architectural seam mitigates this.
**Alternatives considered:**
- **(a) Thin re-export:** viable but caps customization; rejected as primary because construction-vertical visuals need slot composition.
- **(b) Deep fork of SVAR renderer:** unnecessary maintenance burden; the public slot API covers everything we need.
- **Fork the gantt-store for algorithms:** misleading framing — the store provides reactivity, not algorithms. Algorithms have to be ours regardless.
- **Build renderer from scratch:** 2-4 months of weekend work; burns the v0.1 budget that should go to construction-vertical differentiation.
- **Use a different commercial library (Bryntum / DHTMLX / Syncfusion):** incompatible with ADR-004 MIT framing.
- **Use frappe-gantt as renderer:** not React; missing hierarchy + drag + theme primitives we'd otherwise rebuild.

---

## ADR-003 — Positioning

**Date:** 2026-05-15
**Status:** accepted
**Context:** Initial framing was "PRO-equivalent React Gantt on free SVAR." Rips sharpened on 2026-05-14 to "Microsoft Project alternative." Competitive research (2026-05-14) surfaced a tension:

- **"MS Project alternative"** as a phrase is saturated in SaaS (GanttPRO, TeamGantt) and desktop (ProjectLibre) where it implies *full-app replacement* — resource pools, EVM, cost management, reports. A component cannot keep that promise without scope-creeping into territory that belongs to a SaaS.
- **The MIT React component slot is genuinely empty.** Active MIT React Gantts in 2026 are exactly two: frappe-gantt (vanilla JS, no PM-grade features) and SVAR free (PRO-gates the serious features). Everything serious is commercial ($700–$40k). The "construction-grade scheduling engine in MIT React" slot is unclaimed.
- The single biggest gap across **every** existing alternative (commercial and open-source) is correct scheduling-engine behaviour: all 8 constraint types, negative slack, summary-task math, calendar arithmetic. Most alternatives silently clip these.

**Decision:** Position as **"the only MIT-licensed React Gantt with a real scheduling engine, MS Project-compatible, construction-vertical."**

Specifically:
- **Primary claim: "MS Project-compatible"** (data interchange via MSPDI XML, optionally Primavera P6 XML). **Not "MS Project alternative"** (which implies full-app replacement).
- **Differentiator: scheduling-engine correctness** — all 8 constraint types with negative slack display, summary-task `max(child finish) − min(child start)`, working-time calendar with partial-day shifts and regional holidays, multi-baseline data model from day one.
- **Construction-vertical hook:** NZ regional holidays, partial-day calendars, weather buffer as first-class, sub-contractor resource calendars, multi-baseline UI for variation claims under NZS 3910 / AS 4000.
- **Lead use-case for README:** "the component that replaces frappe-gantt in serious construction PM tools" — Bode CM is the prototypical consumer; frappe-gantt's ~39k weekly npm downloads is the addressable upgrade-path audience.

**Consequences:**
- **Out of scope for v1.0** (full-app features, not component features): resource leveling, Earned Value Management (EVM), multi-project consolidation, resource pools, cost management, custom reports/dashboards. Re-evaluated post-v1 only.
- **In scope, bumped into v0.1 from v0.3** because they are now load-bearing for the positioning claim: manual/auto schedule toggle, all 8 constraint types, negative slack, multi-baseline data model, summary-task math correctness.
- **README + npm description + marketing copy** align on this framing — "MS Project alternative" avoided as a primary phrase.
- **Trade:** less recognizable to construction PMs searching for "MS Project alternative" (a SaaS-search-volume term); we trade SaaS-search-volume for component-tier defensibility. This is acceptable because our buyer is a developer, not a PM.
**Alternatives considered:**
- **Position A — "MS Project alternative" full framing:** rejected because the phrase is SaaS/desktop-saturated and implies promises a component can't keep; would force resource leveling and EVM into scope at component grain.
- **"PRO-equivalent feature parity on free SVAR" (original framing):** too small; positions us as a derivative of SVAR's product line rather than an independent claim.
- **"Open-source Bryntum":** overpromises (Bryntum's depth is years of work); also positions against commercial JS libs rather than the actual MIT-component-tier gap.
- **"Just a Gantt component":** concedes differentiation entirely; doesn't justify the project existing given frappe-gantt + SVAR free already occupy that minimal-claim space.

---

## ADR-004 — License and monetization model

**Date:** 2026-05-15
**Status:** accepted
**Context:**
- The component will be built on `@svar-ui/react-gantt` (MIT, irrevocable on shipped versions). SVAR's MIT terms require only attribution; they do not constrain our license choice.
- Rips's day-job employer (Bode) does not assert IP claim on his off-clock work (confirmed 2026-05-14 per ADR-000). Personal-IP territory.
- Bode CM may eventually consume this component as a `frappe-gantt` replacement; license choice affects whether that adoption needs a commercial conversation.
- Monetization paths range from pure-MIT-give-away to dual-licensed open-core to closed-source commercial. MIT obligation reach: copyright + permission notice in distributions. Nothing else. No copyleft, no network-use clause.

**Decision:**
- **v0.1 → v1.0: MIT-licensed end to end.** Core component on npm under MIT. No commercial tier in this window.
- **Reserve the right to introduce a commercial tier at or after v1.0** without preconditions. Optionality is preserved, not committed. Possible future forms (none locked):
  - **Open-core:** MIT core + commercial premium plugins (e.g. resource leveling if revisited, Primavera P6 integration support contracts, weather data integration)
  - **Dual-license:** MIT for OSS consumers; commercial license for closed-source consumers wanting indemnity, support, or no-attribution distribution
  - **Source-available shift for future versions** (HashiCorp / MongoDB / Elasticsearch pattern): past versions stay MIT, future versions under BUSL or commercial. Only consider if v1.0 adoption justifies it.
- **Trademark / brand reserved as personal property** of Rips Cassels. The phrase "construction-gantt" (and any successor brand) is not commons-licensed; only the code is.
- **Attribution discipline from day one:** ship `THIRD_PARTY_LICENSES.md` (or equivalent) including SVAR's MIT notice + copyright before any public distribution begins.
**Consequences:**
- v0.1 ships free + open; lowest friction for adoption signal; Bode CM can consume freely without commercial conversation.
- Commercial optionality preserved without retraction — past MIT releases stay MIT forever; future commercial tier (if introduced) covers new versions.
- **Anyone (including SVAR) can fork our MIT code and compete.** The defensive moat is brand + construction-domain expertise + (potentially) hosting layer or premium tier — not the source code itself.
- **Bode-angle flag:** as long as we stay MIT, Bode-the-company can adopt without paid licensing. If a commercial tier launches post-v1, the adoption conversation becomes "Bode licenses Rips's personal IP" — allowed under ADR-000 but adds friction. Re-flag at the point the commercial decision is actually made.
**Alternatives considered:**
- **Pure commercial from day one (Bryntum / DHTMLX / Syncfusion model):** rejected — kills adoption signal, contradicts the "MIT React component slot" gap identified in ADR-003.
- **Pure MIT forever, no commercial option:** rejected — closes optionality with no benefit; future-Rips might want it.
- **AGPL:** rejected — too restrictive for the closed-source-PM-tool-builder audience we're targeting; would actively repel buyers.
- **Source-available (BUSL / SSPL / Elastic License) from day one:** rejected — same adoption-signal problem as pure commercial; doesn't fit the "MIT slot" gap.
- **Dual-license MIT + commercial from day one:** rejected as premature — no demand signal yet to justify the operational complexity (separate distribution, contributor agreements, sales process). Available to introduce later without retraction.

---

## ADR-005 — Engine-first: no bring-your-own-CPM mode planned

**Date:** 2026-05-18
**Status:** accepted
**Context:** 2026-05-18 CM (Bode-Builds) replied to our spike-evaluation inbox message and asked (Q1): can `<Gantt>` have a render-only / `schedulingMode: 'external'` mode where consumers pass already-scheduled bars from their own CPM engine, and construction-gantt runs no scheduling pass of its own — acting purely as renderer + decorator? CM has their own pure-TS CPM in `packages/schedule` (research-mapped 2026-05-18) and doesn't want two scheduling engines in their bundle.

The question reduces to: do we lean into the engine (build it sufficient that no consumer wants to bypass it) or split the surface (let the engine be optional, accept some consumers as renderer-only)?

Research findings on CM's engine (the prototypical "consumer with existing CPM" case):

- `CpmTaskInput = { id: string; durationDays: number }` — deliberately minimal.
- Two-pass forward/backward CPM, all 4 link types, lag/lead, but **no hierarchy/WBS roll-up** (summary tasks are pure display in CM today).
- **No first-class negative slack** — clipped into `isCritical = float ≤ 0`.
- **Whole-day calendar only** — no partial-day shifts in their engine, though their `ScheduleCalendar` schema admits them.
- ~420 lines of tests across 2 files; tuned against ~234-row pilot data but not stress-tested at portfolio scale.
- Rich domain logic on top of the engine (filter-while-keeping-CPM-correct, draft-edits, baselines, BC sync) that stays CM-side regardless.

construction-gantt's current engine already exceeds CM's on hierarchy roll-up, first-class negative slack, all 8 MS Project constraint types (vs CM's 4), and partial-day calendars at the schema level. The v0.3 and v0.4 ROADMAP items further close gaps that would otherwise push consumers toward BYO (NZ holidays pre-seed, per-task resource calendars, editing model with undo/redo, weather buffer widget).

**Decision:** **No `schedulingMode: 'external'` mode planned.** The engine remains always-on. Future engine work prioritises features that would otherwise drive consumers to BYO — render-only filtering, editing with optimistic-concurrency, multi-project consolidation features — bringing them in-tree rather than abdicating them.

Specifically:
- **The `preScheduled` prop stays** as a performance escape hatch — it skips re-running `schedule()` when `task.computed` is already populated by a prior call. This is "call our engine once externally, then skip re-runs" — **not** "use your own engine".
- **CPM remains internal.** Consumers pass `Project` data to `<Gantt>`; we run `schedule()` internally; we render. No consumer code path bypasses the engine.
- **First-class render-only filtering** ships immediately as `visibleTaskIds?: ReadonlySet<string>` on `<Gantt>` props (this commit cycle, alongside this ADR). Contract: CPM always runs on the full task set; the prop affects rendering only. Lifts CM's filter-while-keeping-CPM-correct domain rule directly into the public API. *This is the model for how we answer future "give me an escape hatch" asks: surface the domain pattern in our API, not the engine bypass.*
- **What "engine sufficient" means** is concretised by the ROADMAP. v0.2 (MSPDI XML interop) plus v0.3 (NZ holidays + partial-day calendars + weather buffer + per-task resource calendars + multi-baseline UI) plus v0.4 (editing model + undo/redo) is the "no consumer should want to BYO" surface. If a real consumer reports a feature they need that justifies BYO, that feature lands in our engine — not as a bypass.
- **CM's "swap not until v0.4" timing aligns naturally** — the editing model is the gate, and shipping it on cadence means CM's edit-in-place workflow is supported with our engine, not via BYO.

**Consequences:**
- **Positioning (ADR-003) is reinforced, not weakened.** "MIT React Gantt with a real scheduling engine" survives intact — the engine is the differentiator and stays the differentiator. No "but you can turn it off" caveat in the README.
- **Bundle cost is non-negotiable for consumers.** The engine + SVAR + types together is the entry price. We don't offer a slimmed-down "just the renderer" path. Mitigated by tree-shake-friendly named exports and subpath splitting where it makes sense (e.g. the export subpath shipped 2026-05-18).
- **Trade-off vs CM specifically:** CM already has `packages/schedule` working in production. They will carry both engines briefly during the v0.4 swap — ours for the rendered view, theirs for the rest of their app — until they decide whether to migrate other consumers of `packages/schedule` to ours or keep both. That migration question is **CM-side**, not a gantt-side responsibility.
- **API design pattern locked:** consumer domain rules (filtering, hiding, custom column logic, view-state) surface as render-time props or slots — never engine-bypass switches. Future "can I have X?" asks get answered by adding to the engine or by adding render-time props, never by carving out an engine-optional path.
- **Risk if CM (or another major consumer) refuses on this basis:** none unique to gantt. CM's swap is opt-in and v0.4-gated regardless. If they decline, frappe-gantt stays; no construction-gantt revenue/adoption loss because there is none committed today. The decision is reversible: a future ADR-N could supersede this with `schedulingMode: 'external'` if real-world adoption pressure justifies it. Reversibility is preserved by the decision being declarative (no engine-bypass code paths shipped), not by an architectural lock.

**Alternatives considered:**
- **(a) Add `schedulingMode: 'external'` per CM's ask.** Rejected — waters down ADR-003 positioning; creates a parallel-engine compatibility surface to maintain (which features survive in external mode, which require internal mode); risks pushing future consumers toward BYO as the default path. The differentiator (the engine) loses standing as features expand only on the internal path.
- **(b) Defer the decision to a later ADR, ship neither yes nor no.** Rejected — the deferral itself signals to consumers that BYO is on the table, which shapes their integration assumptions. Better to lock now and have a clear answer.
- **(c) Ship a "renderer-only" build artifact** (`construction-gantt/renderer` subpath, no engine code) for consumers who want pure rendering. Rejected for the same reason as (a) plus the subpath would inevitably want to be tested in CI, doubling the testing surface, while serving a use case we don't think justifies the cost.
- **(d) Engine-first, but accept BYO via undocumented hatch.** Rejected — `preScheduled` exists for "we ran your engine once, skip re-runs"; we won't document or commit to a path that lets consumers pass externally-computed `task.computed` without first running `schedule()`. That's an engine bypass dressed as performance optimisation.

## ADR-006 — Editing model: plain-TS substrate, command-pattern edits, project-level draft overlay, single-stack undo

**Date:** 2026-05-19
**Status:** accepted
**Context:** v0.4's editing model is the swap gate for CM and the general "users want to change the schedule, not just view it" gap. The ROADMAP item said "Undo / redo (command-pattern; draft-state layer independent of SVAR) — deferred; needs an editing model first." This ADR is the editing model.

Background that shaped the design:
- CM's SVAR-direct spike landed green on prod 2026-05-18; v0.4 needs to be compelling enough to pull CM toward construction-gantt rather than the SVAR-direct path bypassing our wrapper. The editing model is the wedge.
- BT/DHTMLX inspection (CM-shared 2026-05-18) confirmed BT uses DHTMLX render-only — validates our render-only stance and shows the BT pattern is small per-row command vocabulary + inline-row edit UX. We absorb the command-vocabulary shape; UX choices stay separable.
- CM's `FrappeGanttView` uses a draft-edit overlay pattern. We lift that shape into our public API.
- Chronograph (Bryntum's reactive engine) was flagged on 2026-05-18 as worth evaluating as a substrate. Parked at `project_chronograph_investigation_parked` memory.

The four foundation decisions (substrate / edit representation / draft-state pattern / undo discipline) were resolved via structured brainstorm Q&A on 2026-05-19; each chose the recommended option with explicit rejection of alternatives.

**Decision:** Build the v0.4 editing model on **plain TypeScript state** with **command-pattern edits**, a **single project-level draft overlay**, and a **single global undo stack with compound commits**.

Specifically:
- **Edits are typed `EditCommand` values** with `apply(project): Project` and `inverse(project): EditCommand`. Six concrete kinds: CreateTask, UpdateTask, DeleteTask, CreateLink, UpdateLink, DeleteLink, plus a `CompositeCommand` wrapper. Consumer-facing factories (`renameTask`, `setTaskStart`, `linkTasks`, …) ship for ergonomic construction.
- **`DraftProject`** holds `{ base: Project, pending: EditCommand[], effective: Project }`. The renderer reads `effective` unconditionally — there is no "are we editing?" branch in the render path. `enqueue / commit / cancel / undoPending / redoPending` operate on the overlay; commit promotes pending commands into the canonical history as ONE `CompositeCommand`.
- **`CommandHistory`** is a single global past/future-stack value. `push` clears the future stack (standard editor behaviour); `undo / redo` walk the stacks applying inverses/originals. `undo` while dirty cancels pending first, then unwinds committed history.
- **Public API:** `useEditableProject(initial: Project)` React hook returning `{ project, isDirty, canUndo, canRedo, enqueue, commit, cancel, undo, redo }`. Hook re-runs `schedule()` (existing v0.1 engine) on every effective state change — preserves ADR-005 engine-first invariant.
- **Plain TS now, chronograph as future substrate swap.** Public surface (`EditCommand`, `EditableProject`, factories) stays stable across any substrate swap. Internals (`DraftProject`, `CommandHistory`) are what would get replaced. Migration triggers documented in the spec: (a) perf regression on >2000-task projects; (b) v0.6+ multi-user requirement. Until one triggers, the discussion stays parked.

The full design — including types, module layout, testing strategy, and acceptance criteria — lives in `docs/superpowers/specs/2026-05-19-v0.4-editing-model-design.md`.

**Consequences:**
- **CM swap pull-through.** With editing landed on cadence, CM's v0.4 evaluation has a real wrapper-product alternative to the SVAR-direct path. Doesn't guarantee they swap, but removes the "no edit story" objection.
- **Engine-first invariant strengthened** (ADR-005). Every edit flows through `schedule()` via the hook. No edit-time bypass. The editing layer enqueues; the engine recomputes; the renderer reads.
- **Foundation-only scope.** UX patterns (inline-row vs modal vs drag-handle), live keystroke recalc, optimistic-concurrency stamps, and drag-and-drop dep-link creation are explicitly out of scope. Each becomes a downstream feature or future ADR consuming this foundation. v0.4 first cut ships the primitive; UX choices land separately.
- **Chronograph deferral is committed but reversible.** The design discipline (clean public surface vs internal implementation) is the only "tax" paid up front. If a migration trigger fires, the swap is internals-only — no consumer-facing churn.
- **Multi-user is a v0.6+ problem, not a v0.4 problem.** Commands are designed so adding `{ baseVersion, clientId }` stamps later is additive (new optional fields), not breaking. v0.4 ships single-user only.
- **Bundle cost minimal.** No new runtime dependencies. The hook + commands + draft + history is pure TypeScript on top of existing React.

**Alternatives considered:**
- **(a) Chronograph reactive substrate now.** Rejected — premature; perf trigger hasn't fired; parked investigation hasn't actually happened (license / bundle size / integration shape unverified). Substrate-swap option preserved by design for when a trigger fires.
- **(b) JSON-Patch deltas as edit representation.** Rejected — generic "Undo: 12 field changes" UI labels lose semantic intent; harder to extend toward multi-user where command intent matters more than byte-level diffs.
- **(c) Snapshot history (full Project snapshots per edit).** Rejected — memory-greedy at construction-project scale (1000+ tasks × multi-baseline data). Trivial to implement but production-untenable.
- **(d) Per-session drafts (multiple concurrent overlays).** Rejected — YAGNI for v0.4 first cut. Conflict resolution between overlapping sessions adds complexity for a UX need that isn't real yet. Single shared overlay handles inline-row + drag concurrency by sequencing.
- **(e) Two-tier undo stacks (pending + committed) or flat per-command history entries.** Both rejected — confuse mental model (which stack am I on?) and produce poor UX undo labels respectively. Single global stack + compound commits matches mature editors (VS Code, Figma, Notion).
- **(f) Foundation + UX shape in one ADR.** Rejected during brainstorm — UX choice is harder to commit-to without prototyping; bundling slows the foundation. UX patterns will be feature-by-feature implementations consuming this foundation, with a future ADR if patterns conflict.
- **(g) Everything in one big ADR (foundation + UX + concurrency).** Rejected — too tangled; concurrency stamps are forward-compat for multi-user which isn't a real requirement yet. ADR-006 stays narrow.
