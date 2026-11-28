import type { ComponentType } from 'react';
import {
  CheckCircleIcon,
  CloseCircleIcon,
  ErrorCircleIcon,
  MinusCircleIcon,
  PlayCircleIcon,
  TimeIcon,
} from 'tdesign-icons-react';
import type { StepStatus } from '../types';
import { STATUS_META } from '../utils/status';

const ICONS: Record<StepStatus, ComponentType<{ className?: string }>> = {
  todo: TimeIcon,
  in_progress: PlayCircleIcon,
  done: CheckCircleIcon,
  skipped: MinusCircleIcon,
  blocked: ErrorCircleIcon,
  cancelled: CloseCircleIcon,
};

export interface StatusIconProps {
  status: StepStatus;
  /** 是否显示文字标签，默认显示。 */
  withLabel?: boolean;
  size?: 'small' | 'medium';
}

/** 六种步骤状态图标：形状 + 颜色 + 文字三重区分，不只依赖颜色。 */
export function StatusIcon({ status, withLabel = true, size = 'small' }: StatusIconProps) {
  const meta = STATUS_META[status];
  const Icon = ICONS[status];
  return (
    <span
      className={`status-icon status-icon--${size}`}
      data-status={status}
      data-testid={`status-icon-${status}`}
      style={{ color: meta.color }}
      title={meta.label}
    >
      <Icon className="status-icon__glyph" />
      {withLabel ? <span className="status-icon__label">{meta.label}</span> : null}
    </span>
  );
}
