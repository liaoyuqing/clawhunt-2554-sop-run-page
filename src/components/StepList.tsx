import { STEP_STATUSES } from '../types';
import type { SopRun, SopStep } from '../types';
import { StatusIcon } from './StatusIcon';
import { formatDateTime, isOverdue } from '../utils/time';

export interface StepListProps {
  run: SopRun;
  currentStepId: string | null;
  readonly: boolean;
  onSelect: (stepId: string) => void;
}

function StepItem({
  step,
  active,
  readonly,
  onSelect,
}: {
  step: SopStep;
  active: boolean;
  readonly: boolean;
  onSelect: (stepId: string) => void;
}) {
  const overdue = isOverdue(step.dueAt) && !['done', 'skipped', 'cancelled'].includes(step.status);
  return (
    <li className={`step-item${active ? ' step-item--active' : ''}`} data-status={step.status}>
      <button
        type="button"
        className="step-item__button"
        data-action="select-step"
        data-step-id={step.id}
        data-testid={`step-item-${step.id}`}
        aria-current={active ? 'step' : undefined}
        disabled={readonly}
        onClick={() => onSelect(step.id)}
      >
        <StatusIcon status={step.status} />
        <span className="step-item__title">
          <span className="step-item__code">{step.code}</span>
          {step.title}
        </span>
        <span className={`step-item__due${overdue ? ' step-item__due--overdue' : ''}`} data-testid={`step-due-${step.id}`}>
          {formatDateTime(step.dueAt)}
        </span>
      </button>
    </li>
  );
}

/** 左侧：按阶段列出步骤，含六态状态图标与截止时间。 */
export function StepList({ run, currentStepId, readonly, onSelect }: StepListProps) {
  return (
    <nav className="step-list" aria-label="SOP 步骤">
      {run.stages.map((stage) => (
        <section className="stage" key={stage.id} data-testid={`stage-${stage.id}`}>
          <h2 className="stage__title">
            {stage.title}
            <span className="stage__count">
              {stage.steps.filter((step) => ['done', 'skipped'].includes(step.status)).length}/{stage.steps.length}
            </span>
          </h2>
          <ul className="stage__steps">
            {stage.steps.map((step) => (
              <StepItem
                key={step.id}
                step={step}
                active={step.id === currentStepId}
                readonly={readonly}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </section>
      ))}
      <div className="step-list__legend" aria-label="状态图例">
        {STEP_STATUSES.map((status) => (
          <StatusIcon key={status} status={status} />
        ))}
      </div>
    </nav>
  );
}
