import type { SopRun, StepStatus } from '../types';
import { STEP_STATUSES } from '../types';

export interface ProgressSummary {
  /** 步骤总数。 */
  total: number;
  /** 状态为 done 的数量。 */
  done: number;
  /** 状态为 skipped 的数量（跳过视为已完成，计入进度）。 */
  skipped: number;
  /** 计入进度条的已完成数 = done + skipped。 */
  completed: number;
  /** 进行中数量。 */
  inProgress: number;
  blocked: number;
  cancelled: number;
  todo: number;
  /** 百分比，四舍五入到整数。 */
  percent: number;
  byStatus: Record<StepStatus, number>;
}

export function computeProgress(run: SopRun): ProgressSummary {
  const byStatus = STEP_STATUSES.reduce(
    (acc, status) => ({ ...acc, [status]: 0 }),
    {} as Record<StepStatus, number>,
  );

  let total = 0;
  for (const stage of run.stages) {
    for (const step of stage.steps) {
      total += 1;
      byStatus[step.status] += 1;
    }
  }

  const completed = byStatus.done + byStatus.skipped;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    done: byStatus.done,
    skipped: byStatus.skipped,
    completed,
    inProgress: byStatus.in_progress,
    blocked: byStatus.blocked,
    cancelled: byStatus.cancelled,
    todo: byStatus.todo,
    percent,
    byStatus,
  };
}

/** 当前步骤：优先 URL 的 ?task=，其次第一个进行中，再次第一个待办，最后回退到最后一个步骤。 */
export function resolveCurrentStep(run: SopRun, taskId: string | null) {
  const steps = run.stages.flatMap((stage) => stage.steps);
  if (steps.length === 0) return null;
  if (taskId) {
    const hit = steps.find((step) => step.id === taskId);
    if (hit) return hit;
  }
  return (
    steps.find((step) => step.status === 'in_progress') ??
    steps.find((step) => step.status === 'todo') ??
    steps[steps.length - 1]
  );
}

/** 已完成（done 或 skipped）的步骤顺序号，用于「已完成 x / 总数 y」。 */
export function stepOrdinal(run: SopRun, stepId: string): number {
  const steps = run.stages.flatMap((stage) => stage.steps);
  return steps.findIndex((step) => step.id === stepId) + 1;
}
