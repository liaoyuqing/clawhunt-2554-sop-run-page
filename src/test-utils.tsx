import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SopRunPage } from './pages/SopRunPage';
import type { Viewer } from './types';
import { VIEWERS } from './mock/data';
import { mockSignIn } from './mock/service';

export interface RenderOptions {
  runId: string;
  taskId?: string;
  viewer: Viewer;
}

/**
 * 渲染页面。身份通过 mock 服务的登录接口注入（等价于后端会话），
 * 不通过组件属性传入 —— 页面本身没有接收身份的参数。
 */
export function renderRunPage(options: RenderOptions): ReturnType<typeof render> {
  const { runId, taskId, viewer } = options;
  mockSignIn(viewer.id);
  const path = taskId ? `/sop/runs/${runId}?task=${taskId}` : `/sop/runs/${runId}`;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/sop/runs/:runId" element={<SopRunPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

export interface ActionControl {
  label: string;
  action: string;
  element: HTMLElement;
  disabled: boolean;
}

/**
 * 判定一个控件是否不可用。
 * TDesign 的 Button 在 disabled 时会渲染成 div + disabled 属性 + t-is-disabled 类，
 * 因此不能只用 HTMLButtonElement.disabled（对 div 恒为 undefined）。
 */
export function isControlDisabled(element: Element): boolean {
  if (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) {
    if (element.disabled) return true;
  }
  if (element.hasAttribute('disabled')) return true;
  return element.classList.contains('t-is-disabled');
}

/**
 * 收集页面上全部「操作控件」：带 data-action 的按钮/可点节点，以及检查项复选框。
 * 通过 data-action 收集而不是只查 <button>，是因为 TDesign 按钮 disabled 后会换成 div，
 * 只查 <button> 会漏掉恰好被禁用的那批控件。
 */
export function collectActionControls(container: HTMLElement): ActionControl[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-action]'));
  const boxes = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
  return [
    ...nodes.map((element) => ({
      label: (element.textContent ?? '').trim().slice(0, 24) || element.getAttribute('data-testid') || 'control',
      action: element.getAttribute('data-action') ?? '',
      element,
      disabled: isControlDisabled(element),
    })),
    ...boxes.map((element) => ({
      label: element.closest('label')?.textContent?.trim().slice(0, 24) ?? 'checkbox',
      action: 'toggle-check',
      element,
      disabled: isControlDisabled(element),
    })),
  ];
}

export { screen, within, VIEWERS };