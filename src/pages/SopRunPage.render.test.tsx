/**
 * 页面渲染：顶部信息、左侧六态步骤、进度条、富文本指引。
 */
import { describe, expect, it } from 'vitest';
import { waitFor } from '@testing-library/react';
import { isControlDisabled, renderRunPage, screen, VIEWERS } from '../test-utils';
import { STEP_STATUSES } from '../types';

describe('执行页渲染', () => {
  it('顶部显示模板名、版本号、业务对象名称与负责人', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());

    expect(screen.getByTestId('template-name')).toHaveTextContent('会员企业入驻服务 SOP');
    expect(screen.getByTestId('template-version')).toHaveTextContent('v2.3.0');
    expect(screen.getByTestId('object-name')).toHaveTextContent('岚屿智能装备（虚构）');
    expect(screen.getByTestId('object-owner')).toHaveTextContent('闻笙');
    expect(screen.getByTestId('progress-text')).toHaveTextContent('已完成 4 / 总数 10');
    expect(screen.getByTestId('progress-percent')).toHaveTextContent('40%');
  });

  it('左侧步骤按阶段分组，共 4 个阶段 10 个步骤', async () => {
    const { container } = renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());

    expect(container.querySelectorAll('.stage').length).toBe(4);
    expect(container.querySelectorAll('.step-item').length).toBe(10);
  });

  it('左侧步骤覆盖六种状态，每种状态都有对应图标', async () => {
    const { container } = renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());

    const rendered = new Set(
      Array.from(container.querySelectorAll('.step-item')).map((node) => node.getAttribute('data-status')),
    );
    for (const status of STEP_STATUSES) {
      expect(rendered.has(status)).toBe(true);
      // 图例里也会出现同名图标，这里断言「至少渲染了一个」而不是唯一
      expect(screen.getAllByTestId(`status-icon-${status}`).length).toBeGreaterThan(0);
    }
  });

  it('每个步骤显示截止时间', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
    expect(screen.getByTestId('step-due-step-202')).toHaveTextContent('2026-11-29 18:00');
  });

  it('中间渲染富文本指引与检查项', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-202' });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
    const guide = screen.getByTestId('step-guide');
    expect(guide.querySelector('h3')?.textContent).toBe('填写服务范围确认单');
    expect(guide.querySelectorAll('li').length).toBe(3);
    expect(screen.getByTestId('checklist-item-chk-202-1')).toBeInTheDocument();
  });

  it('?task= 参数定位到指定步骤', async () => {
    renderRunPage({ runId: 'run-1001', viewer: VIEWERS.operator, taskId: 'step-301' });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
    expect(screen.getByTestId('current-step-title')).toHaveTextContent('排期首场资源对接活动');
    expect(screen.getByTestId('current-step-code')).toHaveTextContent('S3-1');
  });

  it('全部完成的实例：进度 6/6 100%，按钮全禁用', async () => {
    renderRunPage({ runId: 'run-1002', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('sop-run-page')).toBeInTheDocument());
    expect(screen.getByTestId('progress-text')).toHaveTextContent('已完成 6 / 总数 6');
    expect(screen.getByTestId('progress-percent')).toHaveTextContent('100%');
    expect(isControlDisabled(screen.getByTestId('start-button'))).toBe(true);
  });

  it('不存在的实例给出错误页而不是白屏', async () => {
    renderRunPage({ runId: 'run-9999', viewer: VIEWERS.operator });
    await waitFor(() => expect(screen.getByTestId('page-error')).toBeInTheDocument());
    expect(screen.getByTestId('page-error')).toHaveTextContent('run-9999');
  });
});
