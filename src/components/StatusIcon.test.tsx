import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusIcon } from './StatusIcon';
import { STEP_STATUSES } from '../types';
import { STATUS_META } from '../utils/status';

describe('StatusIcon 六态渲染', () => {
  it.each(STEP_STATUSES.map((status) => [status, STATUS_META[status].label] as const))(
    '状态 %s 渲染图标与文字「%s」',
    (status, label) => {
      render(<StatusIcon status={status} />);
      const node = screen.getByTestId(`status-icon-${status}`);
      expect(node).toBeInTheDocument();
      expect(node).toHaveAttribute('data-status', status);
      expect(node).toHaveTextContent(label);
      expect(node.querySelector('svg')).not.toBeNull();
    },
  );

  it('六种状态图标与标签两两不同', () => {
    const labels = STEP_STATUSES.map((status) => STATUS_META[status].label);
    expect(new Set(labels).size).toBe(6);
    const colors = STEP_STATUSES.map((status) => STATUS_META[status].color);
    expect(new Set(colors).size).toBe(6);
  });

  it('关闭文字标签时只渲染图标', () => {
    render(<StatusIcon status="blocked" withLabel={false} />);
    const node = screen.getByTestId('status-icon-blocked');
    expect(node).not.toHaveTextContent('受阻');
    expect(node.querySelector('svg')).not.toBeNull();
  });
});
