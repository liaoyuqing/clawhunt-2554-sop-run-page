import type { SopRun, Viewer } from '../types';

/**
 * 当前用户是否为该实例的执行人或被委托人。
 * 判定只依赖服务端下发的实例成员关系，不读取 URL / 本地存储里的任何角色信息，
 * 因此前端无法通过改参数提权。
 */
export function isOperator(run: SopRun, viewer: Viewer | null): boolean {
  if (!viewer) return false;
  if (viewer.id === run.executor.id) return true;
  return run.delegatees.some((person) => person.id === viewer.id);
}

/** 页面是否只读：非执行人/被委托人，或实例已结束。 */
export function isReadOnly(run: SopRun, viewer: Viewer | null): boolean {
  if (!isOperator(run, viewer)) return true;
  return run.status !== 'in_progress';
}

/** 只读原因，用于页面顶部的提示条。 */
export function readOnlyReason(run: SopRun, viewer: Viewer | null): string {
  if (!viewer) return '当前未识别到登录身份，页面以只读方式展示。';
  if (!isOperator(run, viewer)) {
    return `当前用户「${viewer.name}」不是该 SOP 实例的执行人或被委托人，页面为只读状态，不可执行任何操作。`;
  }
  if (run.status === 'completed') return '该 SOP 实例已全部完成，页面为只读状态。';
  if (run.status === 'cancelled') return '该 SOP 实例已取消，页面为只读状态。';
  return '';
}
