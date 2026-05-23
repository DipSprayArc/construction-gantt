import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  captureBaseline,
  Gantt,
  type GanttColumn,
  type Project,
  schedule,
} from 'construction-gantt';

const STD_INTERVAL = { startMinutes: 8 * 60, endMinutes: 17 * 60 };
const DAY = 540; // working minutes per standard working day

const standardCalendar = {
  id: 'std',
  name: 'Standard M-F 8-5',
  workWeek: [
    [],
    [STD_INTERVAL],
    [STD_INTERVAL],
    [STD_INTERVAL],
    [STD_INTERVAL],
    [STD_INTERVAL],
    [],
  ],
  exceptions: [],
};

// A small residential build with a deliberately tight finish constraint that
// produces negative slack on the critical path. Drives the "construction-grade
// scheduling engine" claim from ADR-003: bars on the critical path go red,
// late tasks show a "Nd late" pill.
const residentialProject: Project = {
  start: new Date(2026, 0, 5, 8, 0), // Mon Jan 5
  end: new Date(2026, 0, 23, 17, 0), // Fri Jan 23 — tight; some tasks go red
  defaultCalendarId: 'std',
  calendars: [standardCalendar],
  resources: [],
  baselines: [],
  assignments: [],
  tasks: [
    {
      id: 'site',
      text: 'Site preparation',
      type: 'task',
      scheduleMode: 'auto',
      duration: 3 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 100,
    },
    {
      id: 'foundation',
      text: 'Foundation pour',
      type: 'task',
      scheduleMode: 'auto',
      duration: 4 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 60,
    },
    {
      id: 'cure',
      text: 'Concrete cure',
      type: 'task',
      scheduleMode: 'auto',
      duration: 3 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
    {
      id: 'framing',
      text: 'Framing',
      type: 'task',
      scheduleMode: 'auto',
      duration: 5 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
    {
      id: 'roof',
      text: 'Roof on',
      type: 'task',
      scheduleMode: 'auto',
      duration: 2 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
    {
      id: 'inspection',
      text: 'Council inspection',
      type: 'milestone',
      scheduleMode: 'auto',
      duration: 0,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
  ],
  links: [
    { id: 'site-foundation', source: 'site', target: 'foundation', type: 'FS', lag: 0 },
    { id: 'foundation-cure', source: 'foundation', target: 'cure', type: 'FS', lag: 0 },
    { id: 'cure-framing', source: 'cure', target: 'framing', type: 'FS', lag: 0 },
    { id: 'framing-roof', source: 'framing', target: 'roof', type: 'FS', lag: 0 },
    { id: 'roof-inspection', source: 'roof', target: 'inspection', type: 'FS', lag: 0 },
  ],
};

// Same data but wrapped in a "Foundation phase" + "Frame phase" hierarchy
// to demonstrate summary-task collapse/expand.
const hierarchicalProject: Project = {
  ...residentialProject,
  tasks: [
    {
      id: 'foundation-phase',
      text: 'Foundation phase',
      type: 'summary',
      scheduleMode: 'auto',
      duration: 0,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
    {
      id: 'frame-phase',
      text: 'Frame & roof phase',
      type: 'summary',
      scheduleMode: 'auto',
      duration: 0,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
    ...residentialProject.tasks.map((t, i) => ({
      ...t,
      parent: i < 3 ? ('foundation-phase' as const) : ('frame-phase' as const),
    })),
  ],
};

const meta: Meta<typeof Gantt> = {
  title: 'Gantt/Construction project',
  component: Gantt,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof Gantt>;

export const ResidentialBuild: Story = {
  name: 'NZ residential build with tight finish',
  args: {
    project: residentialProject,
    height: 500,
    // Force a marker in-window since today (May 2026) is past the project.
    markers: [
      {
        start: new Date(2026, 0, 14, 12, 0),
        text: 'Today (demo)',
        variant: 'today',
      },
      {
        start: new Date(2026, 0, 23, 17, 0),
        text: 'Handover',
        variant: 'milestone',
      },
    ],
  },
};

export const WithHierarchy: Story = {
  name: 'Hierarchy with summary phases (collapse/expand)',
  args: {
    project: hierarchicalProject,
    height: 500,
    markers: [
      {
        start: new Date(2026, 0, 14, 12, 0),
        text: 'Today (demo)',
        variant: 'today',
      },
    ],
  },
};

// Variation-claim scenario: capture the contract programme as baseline 0,
// then drift the schedule (foundation takes longer than planned + concrete
// cure adds a weather day). Re-running schedule() bubbles the slip through
// the downstream chain. Variance pills surface on the slipped tasks.
function buildProjectWithBaselineVariance(): Project {
  // Step 1: schedule the original contract programme
  const contractScheduled = schedule(residentialProject);
  // Step 2: capture baseline 0 = "Original contract programme"
  const withBaseline = captureBaseline(contractScheduled, 0, {
    name: 'Original contract programme',
  });
  // Step 3: drift — foundation grows by 2 days (rain), cure adds a day
  const drifted: Project = {
    ...withBaseline,
    tasks: withBaseline.tasks.map((t) => {
      if (t.id === 'foundation') {
        return { ...t, duration: 6 * DAY };
      }
      if (t.id === 'cure') {
        return { ...t, duration: 4 * DAY };
      }
      return t;
    }),
  };
  // Step 4: re-schedule so downstream tasks reflect the drift
  return schedule(drifted);
}

const variationProject = buildProjectWithBaselineVariance();

export const WithBaselineVariance: Story = {
  name: 'Variation-claim view (baseline 0 + drifted tasks)',
  args: {
    project: variationProject,
    height: 500,
    baselineIndex: 0,
    markers: [
      {
        start: new Date(2026, 0, 14, 12, 0),
        text: 'Today (demo)',
        variant: 'today',
      },
    ],
  },
};

// Multi-baseline variation-claim scenario: capture two baselines (original
// contract + first agreed reprogramme), then drift the schedule further.
// Phantom rows appear beneath each live task, one per captured baseline,
// each carrying its own variance pill against the live position.
function buildProjectWithMultiBaseline(): Project {
  const contractScheduled = schedule(residentialProject);
  const withB0 = captureBaseline(contractScheduled, 0, {
    name: 'Original contract programme',
    capturedAt: new Date(2026, 0, 5, 8, 0),
  });
  // First drift: foundation needs an extra day for rain.
  const firstDrift: Project = {
    ...withB0,
    tasks: withB0.tasks.map((t) => (t.id === 'foundation' ? { ...t, duration: 5 * DAY } : t)),
  };
  const firstDriftScheduled = schedule(firstDrift);
  const withB1 = captureBaseline(firstDriftScheduled, 1, {
    name: 'Variation 1 reprogramme',
    capturedAt: new Date(2026, 0, 12, 8, 0),
  });
  // Second drift on top of the agreed reprogramme: cure adds a weather day.
  const secondDrift: Project = {
    ...withB1,
    tasks: withB1.tasks.map((t) => (t.id === 'cure' ? { ...t, duration: 4 * DAY } : t)),
  };
  return schedule(secondDrift);
}

const multiBaselineProject = buildProjectWithMultiBaseline();

export const MultiBaselineVariation: Story = {
  name: 'Multi-baseline view (B0 + B1 overlay)',
  args: {
    project: multiBaselineProject,
    height: 600,
    baselineIndices: [0, 1],
    markers: [
      {
        start: new Date(2026, 0, 14, 12, 0),
        text: 'Today (demo)',
        variant: 'today',
      },
    ],
  },
};

// Map task ids to trade package labels (construction-PM-facing metadata).
const TRADE_PACKAGES: Record<string, string> = {
  site: 'Earthworks',
  foundation: 'Concrete',
  cure: 'Concrete',
  framing: 'Carpentry',
  roof: 'Roofing',
  inspection: 'Council',
};

// Synthetic WBS code: use ordinal position in the task list (1.1, 1.2, ...).
// In a real project this would come from hierarchical task numbering.
const WBS_CODES: Record<string, string> = Object.fromEntries(
  residentialProject.tasks.map((t, i) => [t.id, `1.${i + 1}`]),
);

const customColumns: GanttColumn[] = [
  {
    id: 'wbs',
    header: 'WBS',
    width: 60,
    align: 'center',
    render: ({ task }) => (
      <span style={{ fontFamily: 'monospace', fontSize: 11 }}>
        {WBS_CODES[String(task.id)] ?? '—'}
      </span>
    ),
  },
  {
    id: 'trade',
    header: 'Trade',
    width: 100,
    align: 'left',
    render: ({ task }) => (
      <span style={{ fontSize: 12 }}>{TRADE_PACKAGES[String(task.id)] ?? '—'}</span>
    ),
  },
  {
    id: 'progress',
    header: '% Done',
    width: 70,
    align: 'center',
    render: ({ task }) => <span style={{ fontSize: 12, fontWeight: 600 }}>{task.progress}%</span>,
  },
];

export const WithCustomColumns: Story = {
  name: 'Custom columns (WBS + trade package + % complete)',
  args: {
    project: residentialProject,
    height: 500,
    cellWidth: 48,
    columns: customColumns,
    markers: [
      {
        start: new Date(2026, 0, 14, 12, 0),
        text: 'Today (demo)',
        variant: 'today',
      },
      {
        start: new Date(2026, 0, 23, 17, 0),
        text: 'Handover',
        variant: 'milestone',
      },
    ],
  },
};
