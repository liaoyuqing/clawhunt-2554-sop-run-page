import { describe, expect, it } from 'vitest';
import { builtinRuns } from '../mock/data';
import { computeProgress, resolveCurrentStep, stepOrdinal } from './progress';

const runInProgress = builtinRuns()['run-1001'];
const runCompleted = builtinRuns()['run-1002'];

describe('computeProgress 进度条计算', () => {
  it('进行中实例：总数 10，已完成 = 完成 3 + 跳过 1 = 4，百分比四舍五入为 40%', () => {
    const progress = computeProgress(runInProgress);
    expect(progress.total).toBe(10);
    expect(progress.done).toBe(3);
    expect(progress.skipped).toBe(1);
    expect(progress.completed).toBe(4);
    expect(progress.percent).toBe(40);
  });

  it('六种状态各自计数且合计等于总数', () => {
    const progress = computeProgress(runInProgress);
    expect(progress.byStatus).toEqual({
      todo: 3,
      in_progress: 1,
      done: 3,
      skipped: 1,
      blocked: 1,
      cancelled: 1,
    });
    const sum =
      progress.todo +
      progress.inProgress +
      progress.done +
      progress.skipped +
      progress.blocked +
      progress.cancelled;
    expect(sum).toBe(progress.total);
  });

  it('全部完成实例：已完成 6 / 总数 6，百分比 100%', () => {
    const progress = computeProgress(runCompleted);
    expect(progress.total).toBe(6);
    expect(progress.completed).toBe(6);
    expect(progress.percent).toBe(100);
    expect(progress.todo).toBe(0);
    expect(progress.inProgress).toBe(0);
  });

  it('跳过计入已完成，受阻与取消不计入', () => {
    const progress = computeProgress(runInProgress);
    expect(progress.completed).toBe(progress.done + progress.skipped);
    const withoutSkip = computeProgress({
      ...runInProgress,
      stages: runInProgress.stages.map((stage) => ({
        ...stage,
        steps: stage.steps.map((step) => (step.status === 'skipped' ? { ...step, status: 'todo' as const } : step)),
      })),
    });
    expect(withoutSkip.completed).toBe(progress.completed - 1);
    expect(withoutSkip.percent).toBe(30);
  });

  it('空实例不除零，百分比为 0', () => {
    const empty = { ...runInProgress, stages: [] };
    const progress = computeProgress(empty);
    expect(progress.total).toBe(0);
    expect(progress.percent).toBe(0);
  });
});

describe('resolveCurrentStep 当前步骤定位', () => {
  it('未指定 task 时定位到第一个进行中步骤', () => {
    expect(resolveCurrentStep(runInProgress, null)?.id).toBe('step-202');
  });

  it('指定 task 参数时精确定位该步骤', () => {
    expect(resolveCurrentStep(runInProgress, 'step-302')?.id).toBe('step-302');
  });

  it('task 指向不存在的步骤时回退到第一个进行中步骤', () => {
    expect(resolveCurrentStep(runInProgress, 'step-不存在')?.id).toBe('step-202');
  });

  it('全部完成实例没有进行中步骤，回退到最后一个步骤', () => {
    expect(resolveCurrentStep(runCompleted, null)?.id).toBe('step-1032');
  });

  it('步骤顺序号从 1 开始', () => {
    expect(stepOrdinal(runInProgress, 'step-101')).toBe(1);
    expect(stepOrdinal(runInProgress, 'step-401')).toBe(10);
  });
});
