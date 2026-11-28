/**
 * AC2：非执行人打开时页面只读，所有操作按钮不可用。
 *
 * 说明：TDesign 的 Button 在 disabled 时渲染为 div（带 disabled 属性与 t-is-disabled 类），
 * 因此断言统一走 collectActionControls / isControlDisabled，而不是 HTMLButtonElement.disabled。
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/react';
import { renderRunPage, collectActionControls, isControlDisabled, screen, VIEWERS } from '../test-utils';

async function waitForPage() {
  await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
}

describe('AC2 非执行人打开时页面只读', () => {
  it('无关用户打开进行中实例：页面标记 readonly，所有操作控件均不可用', async () => {
    const { container } = renderRunPage({ runId: 'run-1001', viewer: VIEWERS.outsider });
    await waitForPage();

    expect(screen.getByTestId('sop-run-page')).toHaveAttribute('data-readonly', 'true');

    const controls = collectActionControls(container);
    // 先确认页面确实渲染了操作控件，避免「零控件全部 disabled」的空转断言
    expect(controls.length).toBeGreaterThanOrEqual(10);
    // 三类操作控件都在：按钮（开始/完成/受阻）与左侧步骤选择、检查项复选框
    const actions = new Set(controls.map((item) => item.action));
    expect(actions.has('start-step')).toBe(true);
    expect(actions.has('complete-step')).toBe(true);
    expect(actions.has('block-step')).toBe(true);
    expect(actions.has('select-step')).toBe(true);
    expect(actions.has('toggle-check')).toBe(true);

    const enabled = controls.filter((item) => !item.disabled).map((item) => `${item.action}:${item.label}`);
    expect(enabled).toEqual([]);
  });

  it('三个主操作按钮与全部检查项复选框逐一不可用', async () => {
    const { container } = renderRunPage({ runId: 'run-1001', viewer: VIEWERS.outsider });
    await waitForPage();

    for (const testId of ['start-button', 'complete-button', 'block-button']) {
      expect(isControlDisabled(screen.getByTestId(testId))).toBe(true);
    }
    const boxes = Array.from(container.querySelectorAll('input[type="checkbox"]'));
    expect(boxes.length).toBe(3);
    boxes.forEach((box) => expect(box).toBeDisabled());
  });

  it('只读态点击「完成」不会改动进度（服务端与前端都不响应）', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.outsider });
    await waitForPage();
    expect(screen.getByTestId('progress-completed')).toHaveTextContent('4');
    fireEvent.click(screen.getByTestId('complete-button'));
    fireEvent.click(screen.getByTestId('start-button'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByTestId('progress-completed')).toHaveTextContent('4');
    expect(screen.getByTestId('readonly-banner')).toBeInTheDocument();
  });

  it('只读态渲染只读提示条，文案说明当前用户不是执行人', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.outsider });
    await waitForPage();
    const banner = screen.getByTestId('readonly-banner');
    expect(banner).toBeInTheDocument();
    expect(banner).toHaveTextContent('只读视图');
    expect(banner).toHaveTextContent(VIEWERS.outsider.name);
  });

  it('业务对象负责人（非执行人）同样只读', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.owner });
    await waitForPage();
    expect(screen.getByTestId('sop-run-page')).toHaveAttribute('data-readonly', 'true');
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
  });

  it('执行人打开同一实例时控件可用（反向对照，证明只读判定不是恒真）', async () => {
    const { container } = renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();

    expect(screen.getByTestId('sop-run-page')).toHaveAttribute('data-readonly', 'false');
    expect(screen.queryByTestId('readonly-banner')).toBeNull();
    // 「完成」此时不可点是 AC3 的检查项规则所致，而不是只读所致：提示条存在、勾选可用即可区分
    expect(screen.getByTestId('required-hint')).toBeInTheDocument();
    expect(isControlDisabled(screen.getByTestId('block-button'))).toBe(false);
    expect(screen.getByTestId('checklist-box-chk-202-1')).not.toBeDisabled();

    const enabledActions = collectActionControls(container)
      .filter((item) => !item.disabled)
      .map((item) => item.action);
    expect(enabledActions).toContain('block-step');
    expect(enabledActions).toContain('select-step');
    expect(enabledActions).toContain('toggle-check');

    // 勾齐必填项后「完成」恢复可点，证明它先前被禁用是检查项规则而非只读
    fireEvent.click(screen.getByTestId('checklist-box-chk-202-1'));
    fireEvent.click(screen.getByTestId('checklist-box-chk-202-2'));
    await waitFor(() => expect(screen.queryByTestId('required-hint')).toBeNull());
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(false);
  });

  it('被委托人打开时控件可用（反向对照）', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.delegatee, taskId: 'step-202' });
    await waitForPage();
    expect(screen.getByTestId('sop-run-page')).toHaveAttribute('data-readonly', 'false');
    expect(screen.getByTestId('checklist-box-chk-202-1')).not.toBeDisabled();
  });

  it('已全部完成的实例对执行人也是只读（实例终态）', async () => {
    const { container } = renderRunPage({ runId: 'run-1002', viewer: VIEWERS.operator });
    await waitForPage();
    expect(screen.getByTestId('sop-run-page')).toHaveAttribute('data-readonly', 'true');
    expect(isControlDisabled(screen.getByTestId('start-button'))).toBe(true);
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
    expect(collectActionControls(container).filter((item) => !item.disabled)).toEqual([]);
  });
});
