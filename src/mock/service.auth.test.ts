import { describe, expect, it } from 'vitest';
import { VIEWERS } from '../mock/data';
import {
  ApiError,
  completeStep,
  fetchRunDetail,
  mockSignIn,
  mockSignOut,
  startStep,
  toggleChecklistItem,
} from '../mock/service';

/**
 * 鉴权发生在服务层，不依赖界面。
 * 这些用例绕过页面直接调用写接口，验证「非执行人即使绕过界面也无法改数据」。
 */
describe('AC2 服务层鉴权：非执行人任何写操作都被拒绝', () => {
  it('执行人可以正常开始、勾选与完成步骤', async () => {
    mockSignIn(VIEWERS.operator.id);
    await expect(startStep('run-1001', 'step-203')).resolves.toBeTruthy();
    await expect(toggleChecklistItem('run-1001', 'step-203', 'chk-203-1', true)).resolves.toBeTruthy();
  });

  it('非执行人调用 startStep 被拒绝并返回 403', async () => {
    mockSignIn(VIEWERS.outsider.id);
    await expect(startStep('run-1001', 'step-203')).rejects.toBeInstanceOf(ApiError);
    await expect(startStep('run-1001', 'step-203')).rejects.toMatchObject({ status: 403 });
  });

  it('非执行人调用 toggleChecklistItem 被拒绝并返回 403', async () => {
    mockSignIn(VIEWERS.outsider.id);
    await expect(toggleChecklistItem('run-1001', 'step-202', 'chk-202-1', true)).rejects.toMatchObject({ status: 403 });
  });

  it('非执行人调用 completeStep 被拒绝且步骤状态未被改动', async () => {
    mockSignIn(VIEWERS.outsider.id);
    await expect(completeStep('run-1001', 'step-202')).rejects.toMatchObject({ status: 403 });
    const detail = await fetchRunDetail('run-1001');
    const step = detail.run.stages.flatMap((stage) => stage.steps).find((item) => item.id === 'step-202');
    expect(step?.status).toBe('in_progress');
  });

  it('业务对象负责人同样无权写操作', async () => {
    mockSignIn(VIEWERS.owner.id);
    await expect(startStep('run-1001', 'step-203')).rejects.toMatchObject({ status: 403 });
  });

  it('被委托人可以写操作', async () => {
    mockSignIn(VIEWERS.delegatee.id);
    await expect(toggleChecklistItem('run-1001', 'step-202', 'chk-202-1', true)).resolves.toBeTruthy();
  });

  it('未登录时读接口与写接口都返回 401', async () => {
    mockSignOut();
    await expect(fetchRunDetail('run-1001')).rejects.toMatchObject({ status: 401 });
    await expect(startStep('run-1001', 'step-203')).rejects.toMatchObject({ status: 401 });
  });

  it('已完成的实例对执行人也不允许写操作（409）', async () => {
    mockSignIn(VIEWERS.operator.id);
    await expect(startStep('run-1002', 'step-301')).rejects.toMatchObject({ status: 409 });
  });
});

describe('AC3 服务层校验：必填项未勾选时拒绝完成', () => {
  it('必填未勾选时 completeStep 返回 422', async () => {
    mockSignIn(VIEWERS.operator.id);
    await expect(completeStep('run-1001', 'step-202')).rejects.toMatchObject({ status: 422 });
  });

  it('勾齐必填后可以完成，且进度推进', async () => {
    mockSignIn(VIEWERS.operator.id);
    await toggleChecklistItem('run-1001', 'step-202', 'chk-202-1', true);
    await toggleChecklistItem('run-1001', 'step-202', 'chk-202-2', true);
    const result = await completeStep('run-1001', 'step-202');
    const step = result.run.stages.flatMap((stage) => stage.steps).find((item) => item.id === 'step-202');
    expect(step?.status).toBe('done');
    const done = result.run.stages.flatMap((stage) => stage.steps).filter((item) => item.status === 'done').length;
    expect(done).toBe(4);
  });
});