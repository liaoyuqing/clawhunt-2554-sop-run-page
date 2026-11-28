import { Progress, Tag } from 'tdesign-react';
import type { SopRun } from '../types';
import type { ProgressSummary } from '../utils/progress';
import { formatDateTime } from '../utils/time';
import { STATUS_META } from '../utils/status';

export interface RunHeaderProps {
  run: SopRun;
  progress: ProgressSummary;
}

const RUN_STATUS_META: Record<SopRun['status'], { label: string; theme: 'primary' | 'success' | 'default' }> = {
  in_progress: { label: '执行中', theme: 'primary' },
  completed: { label: '已完成', theme: 'success' },
  cancelled: { label: '已取消', theme: 'default' },
};

/** 顶部：模板名与版本号、业务对象卡片、实例进度条。 */
export function RunHeader({ run, progress }: RunHeaderProps) {
  const statusMeta = RUN_STATUS_META[run.status];
  return (
    <header className="run-header">
      <div className="run-header__title-row">
        <div className="run-header__title-block">
          <h1 className="run-header__title" data-testid="template-name">
            {run.template.name}
          </h1>
          <Tag variant="light" theme="primary" className="run-header__version" data-testid="template-version">
            {run.template.version}
          </Tag>
          <Tag variant="light" theme={statusMeta.theme} data-testid="run-status">
            {statusMeta.label}
          </Tag>
        </div>
        <div className="run-header__meta">
          <span>实例编号 {run.id}</span>
          <span>开始于 {formatDateTime(run.startedAt)}</span>
          <span>计划完成 {formatDateTime(run.dueAt)}</span>
        </div>
      </div>

      <div className="run-header__body">
        <section className="object-card" data-testid="business-object-card" aria-label="业务对象">
          <div className="object-card__label">业务对象</div>
          <div className="object-card__name" data-testid="object-name">
            {run.businessObject.name}
          </div>
          <div className="object-card__rows">
            <span className="object-card__row">
              <span className="object-card__key">负责人</span>
              <span className="object-card__value" data-testid="object-owner">
                {run.businessObject.owner.name}
              </span>
            </span>
            <span className="object-card__row">
              <span className="object-card__key">对象类型</span>
              <span className="object-card__value">{run.businessObject.category}</span>
            </span>
          </div>
        </section>

        <section className="progress-card" aria-label="实例进度">
          <div className="progress-card__head">
            <span className="progress-card__label">实例进度</span>
            <span className="progress-card__value" data-testid="progress-text">
              已完成 <strong data-testid="progress-completed">{progress.completed}</strong> / 总数{' '}
              <strong data-testid="progress-total">{progress.total}</strong>
            </span>
          </div>
          <Progress
            theme="line"
            percentage={progress.percent}
            label={false}
            strokeWidth="10px"
            color="#1d5cf0"
            data-testid="progress-bar"
          />
          <div className="progress-card__legend" data-testid="progress-legend">
            <span className="legend-item" data-status="done">
              {STATUS_META.done.label} {progress.done}
            </span>
            <span className="legend-item" data-status="skipped">
              {STATUS_META.skipped.label} {progress.skipped}
            </span>
            <span className="legend-item" data-status="in_progress">
              {STATUS_META.in_progress.label} {progress.inProgress}
            </span>
            <span className="legend-item" data-status="blocked">
              {STATUS_META.blocked.label} {progress.blocked}
            </span>
            <span className="legend-item" data-status="cancelled">
              {STATUS_META.cancelled.label} {progress.cancelled}
            </span>
            <span className="legend-item" data-status="todo">
              {STATUS_META.todo.label} {progress.todo}
            </span>
            <span className="legend-item legend-item--percent" data-testid="progress-percent">
              {progress.percent}%
            </span>
          </div>
        </section>
      </div>
    </header>
  );
}
