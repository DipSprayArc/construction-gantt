import type { Meta, StoryObj } from '@storybook/react-vite';
import { Gantt, type GanttHandle, type Project } from 'construction-gantt';
import { useRef } from 'react';

const STD_INTERVAL = { startMinutes: 8 * 60, endMinutes: 17 * 60 };
const DAY = 540;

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

const demoProject: Project = {
  start: new Date(2026, 0, 5, 8, 0),
  defaultCalendarId: 'std',
  calendars: [standardCalendar],
  resources: [],
  baselines: [],
  assignments: [],
  links: [
    { id: 'l1', source: 'site', target: 'foundation', type: 'FS', lag: 0 },
    { id: 'l2', source: 'foundation', target: 'framing', type: 'FS', lag: 0 },
    { id: 'l3', source: 'framing', target: 'roof', type: 'FS', lag: 0 },
  ],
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
      text: 'Roof',
      type: 'task',
      scheduleMode: 'auto',
      duration: 3 * DAY,
      start: new Date(2026, 0, 5),
      end: new Date(2026, 0, 5),
      progress: 0,
    },
  ],
};

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ExportDemo() {
  const ref = useRef<GanttHandle>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={async () => {
            if (!ref.current) return;
            const blob = await ref.current.exportPNG();
            triggerDownload(blob, 'programme.png');
          }}
        >
          Export PNG
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!ref.current) return;
            const blob = await ref.current.exportPDF({ format: 'a3', orientation: 'landscape' });
            triggerDownload(blob, 'programme.pdf');
          }}
        >
          Export PDF (A3 landscape)
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!ref.current) return;
            const blob = await ref.current.exportXLSX();
            triggerDownload(blob, 'programme.xlsx');
          }}
        >
          Export XLSX
        </button>
      </div>
      <Gantt ref={ref} project={demoProject} height={400} />
    </div>
  );
}

const meta: Meta<typeof ExportDemo> = {
  title: 'Gantt/Exports',
  component: ExportDemo,
};
export default meta;

export const AllThreeFormats: StoryObj<typeof ExportDemo> = {};
