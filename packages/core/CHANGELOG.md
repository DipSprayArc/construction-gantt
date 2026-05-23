# construction-gantt

## 0.2.0

### Minor Changes

- b59d1fe: Multi-baseline UI: render multiple captured baselines simultaneously for variation-claim delay analysis under NZS 3910 / AS 4000.

  - New `baselineIndices: ReadonlyArray<BaselineIndex>` prop on `<Gantt>` overlays one phantom ghost row per selected baseline.
  - Existing `baselineIndex` prop continues to work; deprecated, removed at v1.0.
  - Each phantom row in multi-baseline mode carries its own variance pill; single-baseline mode keeps the pill on the live bar (existing behaviour).
  - Per-baseline CSS class `bode-baseline-${N}` for indices 0–10 ships with a default palette; consumers override via higher-specificity rules.
  - Phantom row label includes `baseline.name` (or `Baseline N` fallback) and formatted `capturedAt`.

  No engine changes (ADR-005 preserved). Render-layer only. Test infrastructure additions: canvas 2D context stub at `vitest.setup.ts` so SVAR mounts under happy-dom.

## 0.1.0

### Minor Changes

- First public release. Ships the v0.1 scheduling engine, v0.2 MSPDI XML interop, v0.3 NZ public holidays pre-seed, and v0.4 editing-model foundation under one MIT-licensed package on npm.

  ## What's in 0.1.0

  ### Scheduling engine (v0.1)

  - Forward + backward CPM pass with multi-path critical-path detection.
  - All 8 MS Project constraint types (ASAP, ALAP, MSO, MFO, SNET, SNLT, FNET, FNLT).
  - First-class negative slack (the contract-trouble signal every existing alternative clips to zero).
  - Manual-vs-auto schedule mode per task; summary-task aggregation as `max(child finish) − min(child start)`.
  - Working-time calendars with partial-day shifts and per-date exceptions.
  - Multi-baseline data model — up to 11 baselines matching MS Project's `Baseline 0–10`.
  - Public `<Gantt>` component rendering via free SVAR React Gantt; engine runs internally.
  - Custom columns (`GanttColumn[]`) for project-specific fields.
  - Today line + milestone markers; weekend/holiday shading; hierarchy collapse/expand.
  - Render-only visibility filter (`visibleTaskIds`) — CPM stays correct when consumers hide tasks (ADR-005).

  ### Exports (v0.1)

  - `exportPNG / exportPDF / exportXLSX` via imperative ref handle.
  - Full-project render regardless of on-screen scroll position.
  - Behind `construction-gantt/export` subpath with lazy-imported deps (consumers who never call exports pay zero bundle cost).

  ### MSPDI XML interop (v0.2)

  - Pure-TS round-trip of `parseMspdi` / `serializeMspdi`.
  - Covers Tasks + PredecessorLinks (all 4 dependency types, lag in tenths-of-a-minute), Calendars (workWeek with split shifts + exceptions), Resources (UID/Name/CalendarUID), Assignments (taskId/resourceId/units), and Baselines (per-task `<Baseline>` Number=0..10).
  - `parseMspdi` returns `{ project, droppedFields }` — unknown elements never silently drop.

  ### NZ public holidays (v0.3)

  - `nzPublicHolidays(years, region)` returns `CalendarException[]` for all 13 statutory NZ regions, years 2022–2052.
  - `nzDefaultCalendar({ years, region })` for a one-call working calendar.
  - Matariki dates from Te Kāhui o Matariki Public Holiday Act 2022; Canterbury Show Day from employment.govt.nz year-by-year (range bounded by published years).

  ### Editing model (v0.4 foundation — ADR-006)

  - `useEditableProject(initial)` React hook with `enqueue / commit / cancel / undo / redo / canUndo / canRedo / isDirty`.
  - Typed `EditCommand` interface + 6 concrete commands (Create/Update/Delete × Task/Link) + `CompositeCommand` wrapper.
  - Ten ergonomic factories: `renameTask`, `setTaskStart`, `setTaskDuration`, `setTaskProgress`, `updateTask`, `createTask`, `deleteTask`, `linkTasks`, `updateLink`, `deleteLink`.
  - Project-level draft overlay; single-stack undo with compound commits on draft commit.
  - Engine recomputes (`schedule()`) on every effective state change — ADR-005 engine-first invariant preserved.
  - UX patterns (inline-row vs modal vs drag-handle) are consumer choice — the hook is UI-agnostic.

  ## License

  MIT through v1.0 per ADR-004. Past releases stay MIT forever; future commercial-tier optionality reserved for v1.0+.

  ## Status

  292 Vitest tests, all passing. Foundational ADRs locked (ADR-001 through ADR-006). See `ROADMAP.md` for what's still pending (partial-day calendars UI, weather buffer widget, MSPDI Primavera P6 stretch, v0.4 editing-model UX patterns).
