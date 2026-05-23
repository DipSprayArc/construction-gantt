# construction-gantt

> The only MIT-licensed React Gantt with a real scheduling engine. MS Project-compatible. Built for construction.

## Install

```bash
pnpm add construction-gantt
# or: npm install construction-gantt
# or: yarn add construction-gantt
```

Peer deps: `react` `^18 || ^19`, `react-dom` `^18 || ^19`.

## Quick start

```tsx
import { Gantt, useEditableProject, renameTask, type Project } from 'construction-gantt';

function MyGantt({ initial }: { initial: Project }) {
  const editable = useEditableProject(initial);
  return (
    <>
      <button onClick={editable.undo} disabled={!editable.canUndo}>Undo</button>
      <button onClick={editable.redo} disabled={!editable.canRedo}>Redo</button>
      <Gantt project={editable.project} />
    </>
  );
}
```

That's the editing-model entry. For read-only use, drop `useEditableProject` and pass a `Project` straight to `<Gantt>` — the engine still runs internally, the renderer is SVAR's free React Gantt under the hood.

## What's in the box

- **Scheduling engine** — forward + backward pass, all 8 MS Project constraint types, first-class negative slack, manual-vs-auto schedule mode per task, summary-task aggregation, multi-path critical-path detection.
- **Working-time calendars** — partial-day shifts (7am–3pm concreting), holiday exceptions, per-resource overrides.
- **NZ public holidays pre-seed** — 13 statutory regions, years 2022–2052 (Matariki + Canterbury Show Day from primary sources).
- **Editing model** — `useEditableProject` hook with command-pattern edits, draft-state overlay, single-stack undo/redo with compound commits. Engine recomputes on every effective state change.
- **Exports** — PNG / PDF / XLSX via an imperative ref handle; full-project render regardless of on-screen scroll position.
- **MSPDI XML interop** — pure-TS round-trip of Tasks + PredecessorLinks (all 4 dependency types + lag) + Calendars + Resources + Assignments + Baselines (per-task `<Baseline>` Number=0..10).
- **Multi-baseline data model** — up to 11 baselines, MS Project–compatible.
- **Visual signals** — red critical-path bars, yellow `Nd late` (negative slack), orange/green `±Nd` vs captured baseline, blue `Nd float` on non-critical tasks.
- **Today line + milestone markers + weekend/holiday shading + hierarchy collapse/expand.**
- **Custom columns** for WBS / trade package / any project field via `GanttColumn[]`.
- **Render-only visibility filter** (`visibleTaskIds`) — CPM stays correct when consumers hide tasks.

See [`ROADMAP.md`](./ROADMAP.md) for what's pending (partial-day calendars UI surface, weather buffer widget, MSPDI Primavera P6 stretch, v0.4 editing-model UX patterns, chronograph substrate evaluation).

### Exports

```tsx
import { Gantt, type GanttHandle } from 'construction-gantt';
import { useRef } from 'react';

function MyView() {
  const ref = useRef<GanttHandle>(null);

  async function downloadPNG() {
    const blob = await ref.current!.exportPNG();
    // your download/upload logic — library returns the Blob; you decide
  }

  return <Gantt ref={ref} project={myProject} />;
}
```

Three methods on the ref handle: `exportPNG`, `exportPDF`, `exportXLSX`. Each returns `Promise<Blob>`. The export deps (`html-to-image` + `jsPDF` + `xlsx`) live behind a `construction-gantt/export` subpath and are lazy-imported by the methods — consumers who never call them don't pay the bundle cost. See [`docs/exports-contract.md`](./docs/exports-contract.md) for the field-by-field input contract (useful if you're calling the exports against a custom task shape) and [`docs/superpowers/specs/2026-05-18-exports-design.md`](./docs/superpowers/specs/2026-05-18-exports-design.md) for the full design.

### NZ public holidays

```ts
import { nzPublicHolidays, nzDefaultCalendar } from 'construction-gantt';

// Low-level: drop holidays into a calendar you already own.
const myCalendar = {
  id: 'site',
  name: 'Auckland Site',
  workWeek: /* … */,
  exceptions: nzPublicHolidays([2026, 2027], 'auckland'),
};

// High-level: get a working calendar in one call.
const calendar = nzDefaultCalendar({
  years: [2026, 2027],
  region: 'auckland',
});
```

All 13 statutory NZ regions, years 2022–2052. Matariki dates from Te Kāhui o Matariki Public Holiday Act 2022; Canterbury Show Day from employment.govt.nz (range bounded by what's published). See [docs/superpowers/specs/2026-05-18-nz-holidays-design.md](docs/superpowers/specs/2026-05-18-nz-holidays-design.md) for the full design.

### Editing model (v0.4)

```tsx
import { Gantt, useEditableProject, renameTask, setTaskStart } from 'construction-gantt';

function MyGantt({ initial }) {
  const editable = useEditableProject(initial);

  return (
    <div>
      <button onClick={() => editable.undo()} disabled={!editable.canUndo}>Undo</button>
      <button onClick={() => editable.redo()} disabled={!editable.canRedo}>Redo</button>

      <input
        onChange={(e) => editable.enqueue(renameTask('a', e.target.value))}
        onBlur={() => editable.commit()}
      />

      <Gantt project={editable.project} />
    </div>
  );
}
```

`useEditableProject` returns a hook with `project` (always scheduled + effective), `enqueue / commit / cancel`, `undo / redo`, and `canUndo / canRedo` / `isDirty`. Edits are typed `EditCommand` values; ten factory helpers ship for ergonomic construction. The CPM engine re-runs on every effective state change — per [ADR-005](./DECISIONS.md) engine-first. Compound commits land as one undo entry. See [ADR-006](./DECISIONS.md) and [docs/superpowers/specs/2026-05-19-v0.4-editing-model-design.md](docs/superpowers/specs/2026-05-19-v0.4-editing-model-design.md) for the foundation design; UX patterns (inline-row vs modal vs drag-handle) are consumer choice.

### Multi-baseline view (v0.2)

```tsx
import { Gantt, captureBaseline, type Project } from 'construction-gantt';

// Capture each agreed programme as a baseline; up to 11 baselines per project.
const withB0 = captureBaseline(scheduledContract, 0, { name: 'Original contract' });
const withB1 = captureBaseline(scheduledReprogramme, 1, { name: 'Variation 1' });
const live = scheduleWithFurtherDrift(withB1);

// Overlay both baselines beneath every live task. Each phantom row carries
// its own variance pill (working-minutes ahead of / behind plan), per the
// NZS 3910 / AS 4000 variation-claim delay-analysis workflow.
<Gantt project={live} baselineIndices={[0, 1]} />
```

Single-baseline mode (the existing `baselineIndex={0}` shape or `baselineIndices={[0]}`) keeps the pill on the live bar. Multi-baseline mode (`baselineIndices.length > 1`) emits one phantom row per (task × baseline) pair, each phantom carrying its own variance pill against the live task. The label on each phantom shows the baseline's `name` (or `Baseline N` fallback) + formatted `capturedAt`. Per-baseline CSS class `.bode-baseline-${N}` ships with a default palette for indices 0–10; consumers override via higher specificity. The deprecated `baselineIndex` prop continues to work and is removed at v1.0.

## What this is

A drop-in React Gantt component aimed at construction project managers and the people building tooling for them. Three layers:

### Scheduling engine — the differentiator

Where every existing tool (SaaS, desktop, and library — open-source or commercial) silently clips edge cases, we get them right:

- All 8 MS Project constraint types: ASAP, ALAP, MSO, MFO, SNET, SNLT, FNET, FNLT
- **Negative slack** surfaced as a first-class signal, not clipped to zero (the contract-trouble indicator every existing alternative hides)
- Manual-vs-auto schedule toggle per task (matches MS Project 2010+ default behaviour)
- Summary-task duration computed correctly: `max(child finish) − min(child start)`, never sum
- Working-time calendar with **partial-day shifts** and **per-resource exceptions**
- Multi-baseline data model — up to 11 baselines, matching MS Project's `Baseline 0–10`
- Forward / backward pass critical-path computation with multiple-path support

### MS Project compatibility — the bridge

- MSPDI XML import + export (pure TypeScript, ~85-90% scheduling-data fidelity ceiling)
- Optionally **Primavera P6 XML** — unclaimed in the MIT React tier; standard in commercial NZ/AU construction (used by Procore and major GCs)
- `.mpp` binary import deferred to v0.4+ if requested (requires MPXJ sidecar — LGPL Java, no Node port)

### Construction-vertical — the moat

What MS Project users work around manually today:

- **NZ public holidays** with regional anniversaries (Auckland, Canterbury, Wellington, etc.) — per-region calendar sets
- **Partial-day calendars** (7am–3pm concreting shifts; sub-trade-specific working time)
- **First-class weather buffer widget** — auto-decrement against historical weather data for location + time of year (vs MS Project's manual "Adverse Weather Reserve" task hack)
- **Sub-contractor resource calendars** (plasterer on 4-day weeks, concreter no-pour-after-2pm)
- **Multi-baseline UI for variation-claim delay analysis** — overlay multiple captured baselines simultaneously (NZS 3910 / AS 4000); see [Multi-baseline view](#multi-baseline-view-v02) below
- **Milestone-as-billing-event hooks** for tying programme milestones to payment claims

## Why

The MIT React Gantt slot in 2026 is empty between *"renders a bar chart"* (frappe-gantt, ~39k weekly downloads, no PM-grade features) and *"schedules a real construction programme"* (Bryntum / DHTMLX / Syncfusion / SVAR PRO, $700–$40k commercial). Construction PM software teams who want a serious component either pay enterprise pricing or accept a tool that can't schedule a real project.

This component fills that gap. Built on top of free [SVAR React Gantt](https://svar.dev/) (MIT) for rendering — drag, hierarchy, time-scale, themes — with our own pure-TypeScript scheduling engine, MS Project file-format compatibility, and construction-vertical extensions on top.

## Architecture

See [`DECISIONS.md`](./DECISIONS.md). Foundational ADRs accepted 2026-05-15:

- **ADR-001** — stack baseline (pnpm 11 workspaces, bunchee, Storybook 10, Vitest, Biome, Node 24, changesets)
- **ADR-002** — SVAR wrapper strategy (use SVAR's renderer via slots; build our own scheduling engine; SVAR-agnostic public API)
- **ADR-003** — positioning ("MIT React Gantt with a real scheduling engine + MS Project-compatible + construction-vertical")
- **ADR-004** — license and monetization (MIT through v1.0; commercial optionality reserved post-v1)

## Roadmap

See [`ROADMAP.md`](./ROADMAP.md) for the v0.1 → v1.0 path (~2-3 months of weekend work to v1.0 public npm).

## Migrating from frappe-gantt

If you're using `frappe-gantt` in a construction PM product and need real scheduling-engine behaviour, this is built for you. v1.0 will include a direct migration guide. Bode CM (NZ residential construction-management SaaS) is the prototypical consumer.

## License

MIT — see [`LICENSE.md`](./LICENSE.md).

Consumers must also accept free SVAR React Gantt's MIT license. Full third-party attributions ship in [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) alongside this package.

Per ADR-004, the project is MIT through v1.0. A commercial tier (open-core, dual-license, or source-available shift for future versions) is reserved as a post-v1 option but not committed.

## Author

Rips Cassels ([DipSprayArc](https://github.com/DipSprayArc) on GitHub).

## Relationship to Bode

Personal IP — separate from Rips's work at Bode (NZ residential builder + construction-management SaaS). Bode may consume the component as a future replacement for `frappe-gantt` in its CM app, but that is an independent and downstream decision.
