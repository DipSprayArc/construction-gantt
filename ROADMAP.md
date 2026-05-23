# Roadmap

Total estimated effort to v1.0 public npm: ~2-3 months of weekends.

**Engine-first commitment (ADR-005, 2026-05-18):** the scheduling engine stays always-on. Future work prioritises features that would otherwise drive consumers to bring their own CPM — render-only filters, editing with optimistic-concurrency, multi-project consolidation — bringing them in-tree rather than abdicating them. No `schedulingMode: 'external'` mode planned.

---

## v0.1 — Scheduling engine + PRO-equivalent rendering
**~5-7 weeks of weekend work** (expanded from prior estimate as ADR-003 positioning makes scheduling-engine items load-bearing)

### Foundations (locked 2026-05-15)
- [x] **ADR-001** — stack baseline (pnpm workspaces, bunchee, Storybook 10, Vitest, Biome, Node 24, changesets)
- [x] **ADR-002** — SVAR wrapper strategy (SVAR's renderer via slots; our own scheduling engine; SVAR-agnostic public API)
- [x] **ADR-003** — positioning ("MIT React Gantt with a real scheduling engine + MS Project-compatible + construction-vertical")
- [x] **ADR-004** — license and monetization (MIT through v1.0; commercial optionality reserved)
- [x] Scaffold per ADR-001 (root `package.json`, `pnpm-workspace.yaml`, `packages/core` + `packages/playground`, bunchee config, Storybook 10, Vitest, Biome, tsconfig, CI, `.nvmrc`, changesets)
- [x] ADR-002 confirmation spike: minimal `@svar-ui/gantt-store` consumer adding a trivial computed field, rendered via `taskTemplate` — confirmed shape-c slot composition works

### Scheduling engine (load-bearing for positioning)
- [x] Pure-TS data model: tasks, links, calendars, baselines, resources (multi-baseline from day one — model supports 11, UI exposes one in v0.1)
- [x] Forward / backward pass critical-path computation
- [x] All 8 constraint types (ASAP, ALAP, MSO, MFO, SNET, SNLT, FNET, FNLT) with constraint-vs-predecessor resolution
- [x] Negative slack computation + visualisation (the contract-trouble signal — yellow "Nd late" pill on bars)
- [x] Manual-vs-auto schedule toggle per task (default auto, per MS Project 2010+)
- [x] Summary-task duration math (`max(child finish) − min(child start)`)
- [x] Working-time calendar with partial-day shift support + holiday exception records
- [x] Slack / free-float computation + visualisation (blue "Nd float" pill on non-critical bars)
- [x] Auto-scheduling (dependency cascade respecting calendar, constraints, and manual-mode tasks)
- [x] Undo / redo (command-pattern; draft-state layer independent of SVAR) — **shipped 2026-05-20 in v0.4** via `useEditableProject()` hook + `EditCommand` interface + 10 factory functions. Per ADR-006. UX patterns (inline-row vs modal vs drag-handle) remain consumer choice.
- [ ] Multi-critical-path support (separate critical chains per final task) — partially via constraint-driven negative slack; full support deferred

### Rendering (consuming SVAR via slot API)
- [x] `<Gantt>` public API: SVAR-agnostic surface (`project`, `markers`, `baselineIndex`)
- [x] Critical-path bar treatment via `taskTemplate` (red bars)
- [x] Baseline overlay rendering — shipped as in-bar variance pills ("+Nd"/"−Nd") rather than ghost bars (SVAR's `baselines={true}` is PRO-only; pills carry the same information at lower visual cost). Full ghost-bar rendering remains an enhancement.
- [x] Vertical markers (today line + arbitrary milestone markers, via SVAR's `markers` prop)
- [x] Working-day axis — weekend / holiday shading via SVAR's `highlightTime` prop. Full skip-non-working-time scale unit via `registerScaleUnit` is a follow-up.
- [x] Task hierarchy / summary tasks with collapse/expand (SVAR-native `open` field)
- [x] Custom column rendering for construction columns (WBS code, trade package) — shipped via `GanttColumn` API (commit `d463881`)
- [x] Export to PNG — html-to-image of an off-screen `<Gantt>` render, via `ref.current.exportPNG()`
- [x] Export to PDF — jsPDF embedding the captured PNG; multi-page slicing deferred
- [x] Export to Excel — SheetJS `xlsx` writing row data (formulas + bar rendering deferred)
- [x] **Render-only visibility filter (`visibleTaskIds` prop)** — lifts the filter-while-keeping-CPM-correct domain rule into the public API. CPM always runs on the full task set; the prop affects rendering only. Per ADR-005, this is the canonical pattern for how we answer "give me an escape hatch" asks (surface the pattern, never the engine bypass).

### Quality bars
- [x] Storybook 10 stories for shipped features (residential build, hierarchy with summary phases, variation-claim baseline view)
- [x] Vitest coverage on the deterministic core: 101 tests across working-time, topological sort, schedule (forward+backward+constraints+manual/auto+summary), baseline capture+variance, analysis helpers, xlsx rows, PDF dimension math, off-screen render, PNG/PDF wiring, visibility filter
- [ ] Vitest browser mode for drag/scroll/resize interaction tests (deferred — Vitest 4 changed browser-provider config to a factory; re-add when actual interaction tests land)
- [ ] Visual regression on Storybook (Chromatic free tier) — config-only step; deferred until external visibility
- [x] First npm publish at `0.1.0` on `latest` tag (per ADR-001 — shipped 2026-05-22 NZT, https://www.npmjs.com/package/construction-gantt)
- [x] `THIRD_PARTY_LICENSES.md` shipped with SVAR attribution stub (per ADR-004)

---

## v0.2 — MS Project + Primavera XML interop
**~1-2 weeks**

- [~] **MSPDI XML import** — pure TypeScript, hand-mapped (schema-driven codegen rejected as overkill for a bounded field set). **First cut shipped 2026-05-18**: Tasks + PredecessorLinks (all 4 link types, lag in tenths-of-a-minute) round-trip; `parseMspdi` returns `{ project, droppedFields }` for transparent lossy-field accumulation. Pending: Calendars, Resources, Assignments, baselines, ExtendedAttributes.
- [~] **MSPDI XML export** — pure TypeScript, ~85-90% scheduling-data fidelity ceiling (financial columns, view state, custom formatting drop). **First cut shipped 2026-05-18** with `serializeMspdi(project, options)`. Round-trip parity test passing on Tasks + Links subset.
- [~] Round-trip test suite with sample `.xml` files exported from MS Project 2016 / 365 — **clean-room realistic-shape fixture shipped 2026-05-18** (`packages/core/src/mspdi/__fixtures__/residential-build-realistic.xml`). Mimics a real MS Project export (~50 fields per Task, full Project-level metadata, Calendar with weekday + exception WeekDays). Parses with 0 droppedFields. Genuine MS Project-emitted .xml validation still pending — needs a license-compatible vendor-supplied sample or a clean export from someone who has MS Project.
- [x] Calendars round-trip (work-week + exceptions) — shipped 2026-05-18 (commit-next). `<WeekDays>` with DayType 1-7 (recurring weekdays) and DayType=0 (exceptions with TimePeriod) both supported. Split shifts (multiple `<WorkingTime>` per WeekDay) survive parity. BaseCalendarUID inheritance pending; -1 (no base) and absent both treated as top-level.
- [x] Resources + Assignments round-trip — **shipped 2026-05-18**. Resources: UID + Name + CalendarUID. Assignments: new internal model `{ id, taskId, resourceId, units? }` (added to `Project`), round-trips the resource-to-task allocation triple cleanly. Rates, types (Material/Work/Cost), work tracking, EV, cost tracking, per-day timephased data — all allowed-but-ignored on parse (no internal model yet; surface in `droppedFields` if explicit). Per-day timephased allocation will be a separate v0.4+ model concern.
- [x] Baseline snapshots in MSPDI (`<Baseline>` element with Number=0..10) — **shipped 2026-05-18**. MSPDI puts `<Baseline>` task-level (one element per baseline per task); our internal model is project-level (`Map<TaskId, snapshot>` per baseline). Reciprocal pivot during parse/serialize. Per-task snapshots round-trip start + end + duration. Baseline name and capturedAt aren't in MSPDI per-task — synthesized defaults on parse (consumers can set after).
- [ ] **Stretch: Primavera P6 XML import/export** — unclaimed in MIT React tier; standard in commercial construction

`.mpp` binary import deferred to v0.4+ if requested (requires MPXJ sidecar — LGPL Java, no Node port, read-only on `.mpp`).

---

## v0.3 — Construction-vertical extensions
**~2-3 weeks** — the real moat vs SVAR PRO or any other Gantt

- [x] **NZ public holidays** calendar with regional anniversaries (all 13 statutory regions: Auckland, Canterbury, Chatham Islands, Hawke's Bay, Marlborough, Nelson, Northland, Otago, South Canterbury, Southland, Taranaki, Wellington, Westland) pre-seeded for 2022-2052 via `nzPublicHolidays()` + `nzDefaultCalendar()`. Matariki dates per Te Kāhui o Matariki Public Holiday Act 2022 Schedule 1; Canterbury Show Day from employment.govt.nz year-by-year (bounded by published years).
- [ ] **Partial-day calendars** (7am–3pm concreting shifts; sub-trade-specific working time) — engine already supports the data model; UI surfacing pending
- [ ] **First-class weather buffer widget** — auto-decrement against historical weather data for project location + time of year (vs MS Project's manual "Adverse Weather Reserve" task hack)
- [ ] **Sub-contractor resource calendars** (plasterer on 4-day weeks, concreter no-pour-after-2pm) — engine refactor to thread calendar per task
- [x] **Multi-baseline UI surface** for variation-claim delay analysis (contractual under NZS 3910 / AS 4000) — `baselineIndices` prop ships in 0.2.0; phantom rows + per-baseline CSS palette + per-phantom variance pills
- [ ] Baseline + draft semantics (published / draft / baseline-snapshot rendered distinctly)
- [ ] Sub-assignment overlays (sub-name pill + colour swatch via `taskTemplate`)
- [ ] **Milestone-as-billing-event hooks** (`milestone.onReached(callback)` for tying programme milestones to payment-claim triggers in consumer apps)

---

## v1.0 — public npm + GitHub release

- [ ] Brand / final name confirmed (rename `construction-gantt` if a stronger name lands)
- [ ] README polish + live demo URL (Storybook 10 deployed on Vercel)
- [ ] Public GitHub repo flip (currently private)
- [ ] frappe-gantt migration guide
- [ ] First public npm publish at `1.0.0` on `latest`
- [ ] Launch post (blog / Twitter / r/reactjs / NZ-tech / construction-tech communities)
- [ ] **Decision gate (per ADR-004):** keep pure MIT or introduce commercial tier (open-core, dual-license, or source-available shift). Triggered only if adoption signal justifies it.

---

## Post-v1 — speculative

- AU-holidays calendar variant
- Resource-loading viz (sub-utilization across multiple projects within scope)
- React Native / mobile-friendly variant
- Export to MS Project native `.mpp` (requires MPXJ sidecar; server-side runtime)
- Headless mode (data + transforms only, BYO renderer — opens path to swap SVAR out entirely)
- Premium commercial plugin tier per ADR-004 commercial-optionality gate

### Explicitly out of scope (per ADR-003 — full-app features, not component features)

- Resource leveling
- Earned Value Management (EVM, SPI, CPI)
- Multi-project consolidation / resource pools
- Cost management
- Custom reports / dashboards
- VBA-style scripting

These belong to a SaaS or desktop app, not a React component. Re-evaluate only if positioning changes.
