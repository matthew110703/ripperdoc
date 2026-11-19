import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Select } from './Select';
import type { SelectOption } from './Select.types';

const SEASON_OPTIONS: SelectOption[] = [
  { value: '1', label: 'Season 1', description: '23 episodes' },
  { value: '2', label: 'Season 2', description: '23 episodes' },
  { value: '3', label: 'Season 3', description: '24 episodes' },
  { value: '4', label: 'Season 4', description: '24 episodes' },
  { value: '5', label: 'Season 5', description: '22 episodes' },
];

const meta = {
  title: 'Inputs/Select',
  component: Select,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    value: '1',
    options: SEASON_OPTIONS,
    onChange: () => {},
    ariaLabel: 'Season selection',
  },
  render: function RenderPlayground(args) {
    const [val, setVal] = useState(args.value || '1');
    return (
      <div style={{ minHeight: '260px', padding: '1rem' }}>
        <Select {...args} value={val} onChange={setVal} />
      </div>
    );
  },
};

export const Sizes: Story = {
  args: {
    value: '1',
    options: SEASON_OPTIONS,
    onChange: () => {},
  },
  render: function RenderSizes() {
    const [val, setVal] = useState('1');
    return (
      <div style={{ minHeight: '260px', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Select size="sm" value={val} options={SEASON_OPTIONS} onChange={setVal} ariaLabel="Small select" />
        <Select size="md" value={val} options={SEASON_OPTIONS} onChange={setVal} ariaLabel="Medium select" />
        <Select size="lg" value={val} options={SEASON_OPTIONS} onChange={setVal} ariaLabel="Large select" />
      </div>
    );
  },
};

export const Disabled: Story = {
  args: {
    value: '1',
    options: SEASON_OPTIONS,
    disabled: true,
    onChange: () => {},
    ariaLabel: 'Disabled select',
  },
};
