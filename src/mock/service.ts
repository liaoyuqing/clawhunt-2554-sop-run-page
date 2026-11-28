import type { SopRun, Viewer } from '../types';
import { VIEWERS, builtinRuns, cloneRun } from './data';

/**
 * Mock 服务层。
 *
 * 这一层是真实后端接口的唯一对接点：页面只通过本模块的四个函数取数与操作，
 * 后续接入 FastAPI 后端时，把这里的实现换成 fetch 即可，页面组件与测试无需改动。
 * 对接点清单见 README「Mock 对接点」一节。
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

/** 模拟网络延迟；测试中设为 0。 */
let latencyMs = 0;
export function setLatency(ms: number): void {
  latencyMs = Math.max(0, ms);
}

let store: Record<string, SopRun> | null = null;

function ensureStore(): Record<string, SopRun> {
  if (!store) store = builtinRuns();
  return store;
}

/** 重置 Mock 内存状态，供测试用例与演示切换状态使用。 */
export function resetMockState(): void {
  store = null;
}

function delay(): Promise<void> {
  if (latencyMs <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, latencyMs));
}

/**
 * 当前登录身份。
 *
 * 真实环境由后端会话（Cookie / 网关下发的用户头）决定，前端不可指定，也不读任何 URL 参数；
 * 这里的 VITE_MOCK_VIEWER 只是「mock 后端选哪个虚构账号已登录」的开关，用于本地演示与截图，
 * 不参与权限判定 —— 权限判定永远发生在服务端，前端只消费服务端下发的 viewer 与实例成员关系。
 */
export async function fetchViewer(): Promise<Viewer> {
  await delay();
  const preset = import.meta.env.VITE_MOCK_VIEWER;
  const chosen = preset ? VIEWERS[preset as keyof typeof VIEWERS] : undefined;
  return { ...(chosen ?? VIEWERS.operator) };
}

/** GET /api/v1/sop/runs/{runId} */
export async function fetchRunDetail(runId: string, viewer = VIEWERS.operator): Promise<RunDetailResponse> {
  await delay();
  const runs = ensureStore();
  const run = runs[runId];
  if (!run) {
    throw new Error(`SOP 实例 ${runId} 不存在`);
  }
  return { run: cloneRun(run), viewer: { ...viewer }, serverTime: new Date().toISOString() };
}

function patchRun(runId: string, mutate: (run: SopRun) => void): SopRun {
  const runs = ensureStore();
  const run = runs[runId];
  if (!run) throw new Error(`SOP 实例 ${runId} 不存在`);
  mutate(run);
  return cloneRun(run);
}

function locateStep(run: SopRun, stepId: string) {
  for (const stage of run.stages) {
    const step = stage.steps.find((item) => item.id === stepId);
    if (step) return step;
  }
  return null;
}

/** POST /api/v1/sop/runs/{runId}/steps/{stepId}/start */
export async function startStep(runId: string, stepId: string): Promise<StepActionResult> {
  await delay();
  const run = patchRun(runId, (draft) => {
    const step = locateStep(draft, stepId);
    if (!step) throw new Error(`步骤 ${stepId} 不存在`);
    if (step.status !== 'todo' && step.status !== 'blocked') {
      throw new Error('当前步骤状态不允许开始');
    }
    step.status = 'in_progress';
  });
  return { run, message: '步骤已开始' };
}

/** POST /api/v1/sop/runs/{runId}/steps/{stepId}/complete */
export async function completeStep(runId: string, stepId: string): Promise<StepActionResult> {
  await delay();
  const run = patchRun(runId, (draft) => {
    const step = locateStep(draft, stepId);
    if (!step) throw new Error(`步骤 ${stepId} 不存在`);
    const missing = step.checklist.filter((item) => item.required && !item.checked);
    if (missing.length > 0) {
      throw new Error(`存在 ${missing.length} 项必填检查项未完成`);
    }
    step.status = 'done';
    if (draft.stages.every((stage) => stage.steps.every((item) => item.status === 'done' || item.status === 'skipped'))) {
      draft.status = 'completed';
    }
  });
  return { run, message: '步骤已完成' };
}

/** PATCH /api/v1/sop/runs/{runId}/steps/{stepId}/checklist/{itemId} */
export async function toggleChecklistItem(
  runId: string,
  stepId: string,
  itemId: string,
  checked: boolean,
): Promise<StepActionResult> {
  await delay();
  const run = patchRun(runId, (draft) => {
    const step = locateStep(draft, stepId);
    if (!step) throw new Error(`步骤 ${stepId} 不存在`);
    const item = step.checklist.find((entry) => entry.id === itemId);
    if (!item) throw new Error(`检查项 ${itemId} 不存在`);
    item.checked = checked;
  });
  return { run, message: '检查项已更新' };
}

/** 供演示与截图脚本切换身份视图。 */
export { VIEWERS };
