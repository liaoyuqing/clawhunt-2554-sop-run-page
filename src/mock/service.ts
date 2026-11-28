import type { SopRun, Viewer } from '../types';
import { VIEWERS, builtinRuns, cloneRun } from './data';
import { isOperator } from '../utils/permissions';

/**
 * Mock 服务层：模拟后端。
 *
 * 这一层承担两件事：
 * 1) 真实后端接口的唯一对接点 —— 页面只通过本模块取数与操作，接真实后端时替换本文件即可；
 * 2) 鉴权 —— 会话身份、成员关系校验、写操作授权全部在这里完成，页面拿到的只是结果。
 * 页面上的按钮禁用只是体验层，不作为安全边界：即使绕过界面直接调用本模块的写接口，
 * 非执行人同样会被拒绝（见 src/mock/service.auth.test.ts）。
 */

export interface RunDetailResponse {
  run: SopRun;
  viewer: Viewer;
  serverTime: string;
}

export interface StepActionResult {
  run: SopRun;
  message: string;
}

/** 带 HTTP 状态码的接口错误，模拟后端返回 403/404/409。 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** 模拟网络延迟；测试中设为 0。 */
let latencyMs = 0;
export function setLatency(ms: number): void {
  latencyMs = Math.max(0, ms);
}

let store: Record<string, SopRun> | null = null;
/** 会话身份，等价于后端会话（Cookie / 网关下发的用户头）。前端不可指定，只能通过登录接口改变。 */
let sessionUserId: string | null = VIEWERS.operator.id;

function ensureStore(): Record<string, SopRun> {
  if (!store) store = builtinRuns();
  return store;
}

/** 重置 Mock 内存状态（含会话），供测试用例使用。 */
export function resetMockState(): void {
  store = null;
  sessionUserId = VIEWERS.operator.id;
}

function delay(): Promise<void> {
  if (latencyMs <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, latencyMs));
}

/** 当前会话用户；未登录返回 null。 */
function currentViewer(): Viewer | null {
  if (!sessionUserId) return null;
  const found = Object.values(VIEWERS).find((person) => person.id === sessionUserId);
  return found ? { ...found } : null;
}

/**
 * 模拟登录：等价于后端设置会话 Cookie。
 * 仅存在于 mock 层，用于本地演示与截图时切换虚构账号；真实环境由后端会话决定。
 */
export function mockSignIn(userId: string): void {
  sessionUserId = userId;
}

export function mockSignOut(): void {
  sessionUserId = null;
}

/** 可选登录账号（虚构），供 mock 登录页渲染。 */
export function listMockAccounts(): Viewer[] {
  return Object.values(VIEWERS).map((person) => ({ ...person }));
}

/** GET /api/v1/auth/session */
export async function fetchViewer(): Promise<Viewer> {
  await delay();
  const viewer = currentViewer();
  if (!viewer) throw new ApiError(401, '未登录或会话已过期');
  return viewer;
}

/** GET /api/v1/sop/runs/{runId} */
export async function fetchRunDetail(runId: string): Promise<RunDetailResponse> {
  await delay();
  const viewer = currentViewer();
  if (!viewer) throw new ApiError(401, '未登录或会话已过期');
  const run = ensureStore()[runId];
  if (!run) throw new ApiError(404, `SOP 实例 ${runId} 不存在`);
  return { run: cloneRun(run), viewer, serverTime: new Date().toISOString() };
}

function locateStep(run: SopRun, stepId: string) {
  for (const stage of run.stages) {
    const step = stage.steps.find((item) => item.id === stepId);
    if (step) return step;
  }
  return null;
}

/** 写操作统一入口：先判会话，再判成员关系，最后判实例是否可编辑。 */
function authorizeWrite(runId: string, stepId: string): SopRun {
  const viewer = currentViewer();
  if (!viewer) throw new ApiError(401, '未登录或会话已过期');
  const run = ensureStore()[runId];
  if (!run) throw new ApiError(404, `SOP 实例 ${runId} 不存在`);
  if (!isOperator(run, viewer)) {
    throw new ApiError(403, `当前用户「${viewer.name}」不是该 SOP 实例的执行人或被委托人，无权操作`);
  }
  if (run.status !== 'in_progress') {
    throw new ApiError(409, '该 SOP 实例已结束，不可再操作');
  }
  if (!locateStep(run, stepId)) throw new ApiError(404, `步骤 ${stepId} 不存在`);
  return run;
}

/** POST /api/v1/sop/runs/{runId}/steps/{stepId}/start */
export async function startStep(runId: string, stepId: string): Promise<StepActionResult> {
  await delay();
  const run = authorizeWrite(runId, stepId);
  const step = locateStep(run, stepId);
  if (!step) throw new ApiError(404, `步骤 ${stepId} 不存在`);
  if (step.status !== 'todo' && step.status !== 'blocked') {
    throw new ApiError(409, '当前步骤状态不允许开始');
  }
  step.status = 'in_progress';
  return { run: cloneRun(run), message: '步骤已开始' };
}

/** POST /api/v1/sop/runs/{runId}/steps/{stepId}/complete */
export async function completeStep(runId: string, stepId: string): Promise<StepActionResult> {
  await delay();
  const run = authorizeWrite(runId, stepId);
  const step = locateStep(run, stepId);
  if (!step) throw new ApiError(404, `步骤 ${stepId} 不存在`);
  const missing = step.checklist.filter((item) => item.required && !item.checked);
  if (missing.length > 0) {
    throw new ApiError(422, `存在 ${missing.length} 项必填检查项未完成`);
  }
  step.status = 'done';
  if (run.stages.every((stage) => stage.steps.every((item) => item.status === 'done' || item.status === 'skipped'))) {
    run.status = 'completed';
  }
  return { run: cloneRun(run), message: '步骤已完成' };
}

/** PATCH /api/v1/sop/runs/{runId}/steps/{stepId}/checklist/{itemId} */
export async function toggleChecklistItem(
  runId: string,
  stepId: string,
  itemId: string,
  checked: boolean,
): Promise<StepActionResult> {
  await delay();
  const run = authorizeWrite(runId, stepId);
  const step = locateStep(run, stepId);
  if (!step) throw new ApiError(404, `步骤 ${stepId} 不存在`);
  const item = step.checklist.find((entry) => entry.id === itemId);
  if (!item) throw new ApiError(404, `检查项 ${itemId} 不存在`);
  item.checked = checked;
  return { run: cloneRun(run), message: '检查项已更新' };
}

export { VIEWERS };