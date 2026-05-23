// ADR-002 confirmation spike.
//
// Proves the wrapper strategy: we feed SVAR pre-computed fields via the tasks
// prop and render them via the taskTemplate slot. No fork. No PRO. Pure
// composition over SVAR's MIT free tier.
//
// If this renders correctly with the "starts weekend" pill appearing only on
// the tasks whose start falls on a Saturday/Sunday, ADR-002's shape (c) is
// confirmed and v0.1 implementation work can proceed.

import { Gantt, type ITask } from '@svar-ui/react-gantt';
import '@svar-ui/react-gantt/style.css';
import type { FC, ReactElement } from 'react';

type SpikeTask = ITask & {
  is_weekend_start?: boolean;
};

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

const baseTasks: SpikeTask[] = [
  {
    id: 1,
    text: 'Site preparation',
    start: new Date(2026, 0, 5),
    end: new Date(2026, 0, 9),
    duration: 5,
    type: 'task',
    progress: 100,
  },
  {
    id: 2,
    text: 'Foundation pour',
    start: new Date(2026, 0, 10),
    end: new Date(2026, 0, 14),
    duration: 5,
    type: 'task',
    progress: 60,
  },
  {
    id: 3,
    text: 'Framing',
    start: new Date(2026, 0, 15),
    end: new Date(2026, 0, 22),
    duration: 8,
    type: 'task',
    progress: 20,
  },
  {
    id: 4,
    text: 'Council inspection',
    start: new Date(2026, 0, 23),
    end: new Date(2026, 0, 23),
    duration: 0,
    type: 'milestone',
    progress: 0,
  },
];

const spikeTasks: SpikeTask[] = baseTasks.map((task) => ({
  ...task,
  is_weekend_start: task.start ? isWeekend(task.start) : false,
}));

const SpikeTaskBar: FC<{ data: SpikeTask }> = ({ data }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        height: '100%',
        padding: '0 6px',
        fontSize: 12,
        color: '#1f2937',
      }}
    >
      <span>{data.text}</span>
      {data.is_weekend_start && (
        <span
          style={{
            padding: '0 6px',
            background: '#fde68a',
            color: '#78350f',
            borderRadius: 4,
            fontSize: 10,
            fontWeight: 600,
            lineHeight: '16px',
          }}
        >
          starts weekend
        </span>
      )}
    </div>
  );
};

export function SpikeGantt(): ReactElement {
  return (
    <div style={{ height: 420 }}>
      <Gantt
        tasks={spikeTasks}
        taskTemplate={SpikeTaskBar}
        start={new Date(2026, 0, 1)}
        end={new Date(2026, 1, 1)}
        cellWidth={36}
        cellHeight={42}
      />
    </div>
  );
}
