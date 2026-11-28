/**
 * AC3：必填检查项未勾选时「完成」按钮不可点。
 *
 * 说明：TDesign 的 Button 在 disabled 时渲染为 div，故用 isControlDisabled 判定。
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/react';
import { renderRunPage, isControlDisabled, screen, VIEWERS } from '../test-utils';

async function waitForPage() {
  await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
}

describe('AC3 必填检查项未勾选时「完成」按钮不可点', () => {
  it('进行中步骤有两项必填未勾选时，「完成本步骤」不可点并给出提示', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();

    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
    expect(screen.getByTestId('required-hint')).toHaveTextContent('还有 2 项必填检查项未勾选');
  });

  it('必填项带星号，非必填项不带星号', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();

    expect(screen.getByTestId('required-mark-chk-202-1')).toBeInTheDocument();
    expect(screen.getByTestId('required-mark-chk-202-2')).toBeInTheDocument();
    expect(screen.queryByTestId('required-mark-chk-202-3')).toBeNull();
  });

  it('只勾选一项必填时仍然不可点，提示剩余 1 项', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();

    fireEvent.click(screen.getByTestId('checklist-box-chk-202-1'));
    await waitFor(() => expect(screen.getByTestId('required-hint')).toHaveTextContent('还有 1 项必填检查项未勾选'));
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
  });

  it('只勾选非必填项时「完成」仍不可点', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();

    fireEvent.click(screen.getByTestId('checklist-box-chk-202-3'));
    await waitFor(() => expect(screen.getByTestId('required-hint')).toHaveTextContent('还有 2 项必填检查项未勾选'));
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
  });

  it('全部必填勾选后「完成本步骤」变为可点，点击后步骤完成且进度 4 → 5', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitForPage();
    expect(screen.getByTestId('progress-completed')).toHaveTextContent('4');

    fireEvent.click(screen.getByTestId('checklist-box-chk-202-1'));
    await waitFor(() => expect(screen.getByTestId('required-hint')).toHaveTextContent('还有 1 项'));
    fireEvent.click(screen.getByTestId('checklist-box-chk-202-2'));

    await waitFor(() => expect(screen.queryByTestId('required-hint')).toBeNull());
    const complete = screen.getByTestId('complete-button');
    expect(isControlDisabled(complete)).toBe(false);

    fireEvent.click(complete);
    await waitFor(() => expect(screen.getByTestId('progress-completed')).toHaveTextContent('5'));
  });

  it('未开始的待办步骤不能直接完成，只能先「开始」', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-203' });
    await waitForPage();
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
    expect(isControlDisabled(screen.getByTestId('start-button'))).toBe(false);

    fireEvent.click(screen.getByTestId('start-button'));
    await waitFor(() => expect(screen.getByTestId('current-step-title')).toHaveTextContent('确认首期资源对接清单'));
    // 开始之后仍未勾选必填项，完成按钮依旧不可点
    expect(isControlDisabled(screen.getByTestId('complete-button'))).toBe(true);
  });
});
