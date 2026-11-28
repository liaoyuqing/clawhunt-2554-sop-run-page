/**
 * 真实后端的接口对接点示意（不参与构建，仅供集成方对照）。
 * 页面当前通过 src/mock/service.ts 取数；接入后端时把该文件的函数体替换成下面的 fetch 调用即可。
 * 鉴权一律走浏览器已有会话（Cookie 或网关下发的用户头），前端不保存任何 token，也不从 URL 读取角色。
 */

export interface HttpResult<T> {
  data: T;
}

const BASE = '/api/v1';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`HTTP ${response.status}: ${body.slice(0, 200)}`);
  }
  return (await response.json()) as T;
}

/** 对接点 1：GET /api/v1/auth/session -> 服务端认定的当前登录人 */
export function getSession() {
  return request<HttpResult<unknown>>('/auth/session');
}

/** 对接点 2：GET /api/v1/sop/runs/{runId} -> { run, viewer, serverTime } */
export function getRunDetail(runId: string) {
  return request<HttpResult<unknown>>(`/sop/runs/${encodeURIComponent(runId)}`);
}

/** 对接点 3：POST /api/v1/sop/runs/{runId}/steps/{stepId}/start */
export function startStep(runId: string, stepId: string) {
  return request<HttpResult<unknown>>(
    `/sop/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}/start`,
    { method: 'POST' },
  );
}

/** 对接点 4：POST /api/v1/sop/runs/{runId}/steps/{stepId}/complete（必填未勾齐返回 422） */
export function completeStep(runId: string, stepId: string) {
  return request<HttpResult<unknown>>(
    `/sop/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}/complete`,
    { method: 'POST' },
  );
}

/** 对接点 5：PATCH /api/v1/sop/runs/{runId}/steps/{stepId}/checklist/{itemId} */
export function toggleChecklistItem(runId: string, stepId: string, itemId: string, checked: boolean) {
  return request<HttpResult<unknown>>(
    `/sop/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}/checklist/${encodeURIComponent(itemId)}`,
    { method: 'PATCH', body: JSON.stringify({ checked }) },
  );
}

/** 对接点 6：POST /api/v1/sop/runs/{runId}/steps/{stepId}/block（页面「标记受阻」按钮待接） */
export function blockStep(runId: string, stepId: string, reason: string) {
  return request<HttpResult<unknown>>(
    `/sop/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}/block`,
    { method: 'POST', body: JSON.stringify({ reason }) },
  );
}

/**
 * 写接口统一的错误语义，后端照此返回即可与前端提示对齐：
 * 401 未登录 / 403 非执行人且非被委托人 / 404 实例或步骤不存在 /
 * 409 实例已终态或步骤状态不允许 / 422 必填检查项未勾齐。
 */
