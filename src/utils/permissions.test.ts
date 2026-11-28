import { describe, expect, it } from 'vitest';
import { builtinRuns } from '../mock/data';
import { VIEWERS } from '../mock/data';
import { isOperator, isReadOnly, readOnlyReason } from './permissions';

const run = builtinRuns()['run-1001'];
const completedRun = builtinRuns()['run-1002'];

describe('执行人判定', () => {
  it('执行人本人可操作', () => {
    expect(isOperator(run, VIEWERS.operator)).toBe(true);
    expect(isReadOnly(run, VIEWERS.operator)).toBe(false);
  });

  it('被委托人可操作', () => {
    expect(isOperator(run, VIEWERS.delegatee)).toBe(true);
    expect(isReadOnly(run, VIEWERS.delegatee)).toBe(false);
  });

  it('业务对象负责人不是执行人，页面只读', () => {
    expect(run.businessObject.owner.id).toBe(VIEWERS.owner.id);
    expect(isOperator(run, VIEWERS.owner)).toBe(false);
    expect(isReadOnly(run, VIEWERS.owner)).toBe(true);
  });

  it('无关人员只读，且给出只读原因', () => {
    expect(isReadOnly(run, VIEWERS.outsider)).toBe(true);
    expect(readOnlyReason(run, VIEWERS.outsider)).toContain('不是该 SOP 实例的执行人或被委托人');
  });

  it('未登录身份一律只读', () => {
    expect(isReadOnly(run, null)).toBe(true);
    expect(readOnlyReason(run, null)).toContain('只读');
  });

  it('执行人打开已完成的实例仍然只读', () => {
    expect(isOperator(completedRun, VIEWERS.operator)).toBe(true);
    expect(isReadOnly(completedRun, VIEWERS.operator)).toBe(true);
    expect(readOnlyReason(completedRun, VIEWERS.operator)).toContain('已全部完成');
  });

  it('移除被委托人后该用户即只读', () => {
    const cloned = { ...run, delegatees: [] };
    expect(isOperator(cloned, VIEWERS.delegatee)).toBe(false);
    expect(isReadOnly(cloned, VIEWERS.delegatee)).toBe(true);
  });
});
