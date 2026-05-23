import type { Meta, StoryObj } from '@storybook/react-vite';
import { SpikeGantt } from 'construction-gantt';

const meta: Meta<typeof SpikeGantt> = {
  title: 'ADR-002 Spike/SpikeGantt',
  component: SpikeGantt,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof SpikeGantt>;

export const WeekendStartHighlight: Story = {
  name: 'Pre-computed field via taskTemplate',
};
